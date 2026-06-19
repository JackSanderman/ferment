'use client';

import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { HowItWorks } from '@/components/HowItWorks';
import { ShelfCard } from '@/components/ShelfCard';
import { Footer } from '@/components/Footer';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { ShelfSkeleton } from '@/components/Skeleton';
import { PitchModal } from '@/components/PitchModal';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { ConsensusStage } from '@/components/ConsensusStage';
import { ToastProvider, useToasts } from '@/components/Toasts';
import { useWallet } from '@/hooks/useWallet';
import { useContractData } from '@/hooks/useContractData';
import { useTransaction } from '@/hooks/useTransaction';
import {
  pitchCulture,
  tendCulture,
  fetchCulture,
  type Culture,
  type Kind,
  IS_DEPLOYED,
} from '@/lib/contract';

const STAGES_FALLBACK: Record<Kind, string[]> = {
  SOURDOUGH: ['PITCHED', 'RISING', 'ACTIVE', 'PEAKED', 'RIPE'],
  WINE: ['PITCHED', 'FERMENTING', 'RACKING', 'AGING', 'BOTTLED'],
  KOMBUCHA: ['PITCHED', 'ACIDIFYING', 'ACTIVE', 'TART', 'FINISHED'],
  KEFIR: ['PITCHED', 'CULTURING', 'THICKENING', 'SOUR', 'SET'],
  COMPOST: ['MIXED', 'HEATING', 'THERMOPHILIC', 'CURING', 'FINISHED'],
};

type Pending =
  | { type: 'pitch'; kind: Kind; note: string }
  | { type: 'tend'; culture: Culture; action: string }
  | null;

function CellarApp() {
  const wallet = useWallet();
  const { cultures, kinds, stats, derived, loading, error, reload, setTxInFlight } = useContractData();
  const { tx, run, reset } = useTransaction(wallet.address);
  const toasts = useToasts();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pitchOpen, setPitchOpen] = useState(false);
  const [pending, setPending] = useState<Pending>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [stageOpen, setStageOpen] = useState(false);
  const [stageCulture, setStageCulture] = useState<Culture | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);

  const featured = useMemo(() => {
    if (selectedId) {
      const f = cultures.find((c) => c.id === selectedId);
      if (f) return f;
    }
    return cultures[0] ?? null;
  }, [cultures, selectedId]);

  const stagesFor = (c: Culture | null): string[] => {
    if (!c) return STAGES_FALLBACK.SOURDOUGH;
    return kinds[c.kind] && kinds[c.kind].length ? kinds[c.kind] : STAGES_FALLBACK[c.kind];
  };

  const walletReady = !!wallet.address && wallet.onTargetChain;

  // ---- pitch flow ----
  const beginPitch = (kind: Kind, note: string) => {
    setPitchOpen(false);
    setPending({ type: 'pitch', kind, note });
    setConfirmOpen(true);
  };

  // ---- tend flow ----
  const beginTend = (action: string) => {
    if (!featured) return;
    setPending({ type: 'tend', culture: featured, action });
    setConfirmOpen(true);
  };

  const confirmAction = async () => {
    setConfirmOpen(false);
    if (!pending) return;
    if (!wallet.address) {
      toasts.push('error', 'Connect a wallet first.');
      return;
    }

    if (pending.type === 'pitch') {
      const tid = toasts.push('loading', 'Confirm in your wallet to pitch the culture...');
      setTxInFlight(true);
      const res = await run(
        (client) => pitchCulture(client, pending.kind, pending.note),
        {
          onSettled: () => undefined,
        },
      );
      setTxInFlight(false);
      if (res && (res.status === 'ACCEPTED' || res.status === 'FINALIZED')) {
        toasts.update(tid, 'success', `Pitched a ${pending.kind.toLowerCase()} into the cellar.`, tx.hash);
        await reload(false);
      } else {
        toasts.update(tid, 'error', 'The pitch did not settle. It may still land, check back shortly.');
      }
      reset();
      setPending(null);
      return;
    }

    // tend
    const culture = pending.culture;
    setStageCulture(culture);
    setStageOpen(true);
    setPendingId(culture.id);
    const tid = toasts.push('loading', 'Confirm in your wallet to tend the culture...');
    setTxInFlight(true);
    const res = await run((client) => tendCulture(client, culture.id, pending.action));
    setTxInFlight(false);
    if (res && (res.status === 'ACCEPTED' || res.status === 'FINALIZED')) {
      // read authoritative state back, retry a few times for indexing lag
      let updated: Culture | null = null;
      for (let i = 0; i < 5 && !updated; i++) {
        updated = await fetchCulture(culture.id).catch(() => null);
        if (!updated) await new Promise((r) => setTimeout(r, 6000));
      }
      if (updated) setStageCulture(updated);
      toasts.update(tid, 'success', 'The cellar settled the reading.', tx.hash);
      await reload(false);
    } else {
      toasts.update(tid, 'error', tx.error ?? 'The tending did not settle in time.');
    }
    setPendingId(null);
  };

  const confirmCopy =
    pending?.type === 'pitch'
      ? {
          title: 'Pitch this culture?',
          body: 'This seals a new jar on Bradbury Testnet and submits a transaction. Network fees apply, nothing is staked. Continue?',
          label: 'Pitch it',
        }
      : {
          title: 'Tend this culture?',
          body: 'This sends your action to the Fermentarian on Bradbury Testnet and submits a transaction. The reading is settled by validators. Network fees apply. Continue?',
          label: 'Tend it',
        };

  const showShelves = IS_DEPLOYED && !error;

  return (
    <div className="min-h-[100dvh]">
      <Header wallet={wallet} />

      <main>
        <Hero
          featured={featured}
          stages={stagesFor(featured)}
          walletConnected={walletReady}
          pending={pendingId !== null}
          onPitch={() => {
            if (!walletReady) {
              wallet.connect();
              return;
            }
            setPitchOpen(true);
          }}
          onTend={beginTend}
        />

        {/* stats baseline band, derived client-side */}
        {IS_DEPLOYED && !error && (
          <section className="border-y border-cellar-700/60 bg-cellar-900/40 px-4 sm:px-6">
            <div className="mx-auto grid max-w-[1100px] grid-cols-2 divide-x divide-cellar-700/60 sm:grid-cols-4">
              {[
                { label: 'cultures pitched', value: stats.cultures },
                { label: 'matured', value: stats.matured },
                { label: 'alive now', value: derived.alive },
                { label: 'spoiled', value: derived.spoiled },
              ].map((s) => (
                <div key={s.label} className="px-3 py-5 text-center">
                  <p className="font-mono text-2xl text-parch sm:text-3xl">{s.value}</p>
                  <p className="mt-1 text-[11px] uppercase tracking-wide text-parch-faint">{s.label}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* the cellar shelves */}
        <section className="px-4 py-16 sm:px-6">
          <div className="mx-auto max-w-[1100px]">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-must">the shelves</p>
                <h2 className="mt-2 font-display text-3xl text-parch sm:text-4xl">Cultures in the cellar</h2>
              </div>
              {showShelves && cultures.length > 0 && (
                <p className="hidden text-sm text-parch-faint sm:block">tap a jar to bring it to the bench</p>
              )}
            </div>

            {!IS_DEPLOYED ? (
              <ErrorState kind="not-deployed" onRetry={() => reload(true)} />
            ) : error ? (
              <ErrorState
                kind={error === 'no-contract' ? 'no-contract' : 'read-failed'}
                onRetry={() => reload(true)}
              />
            ) : loading ? (
              <ShelfSkeleton />
            ) : cultures.length === 0 ? (
              <EmptyState
                canPitch={walletReady}
                onPitch={() => (walletReady ? setPitchOpen(true) : wallet.connect())}
              />
            ) : (
              <motion.div layout className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-4">
                {cultures.map((c) => (
                  <ShelfCard
                    key={c.id}
                    culture={c}
                    stages={stagesFor(c)}
                    selected={featured?.id === c.id}
                    pending={pendingId === c.id}
                    onSelect={() => {
                      setSelectedId(c.id);
                      if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                  />
                ))}
              </motion.div>
            )}
          </div>
        </section>

        <HowItWorks />
      </main>

      <Footer />

      <PitchModal open={pitchOpen} onClose={() => setPitchOpen(false)} onSubmit={beginPitch} />
      <ConfirmDialog
        open={confirmOpen}
        title={confirmCopy.title}
        body={confirmCopy.body}
        confirmLabel={confirmCopy.label}
        onConfirm={confirmAction}
        onCancel={() => {
          setConfirmOpen(false);
          setPending(null);
        }}
      />
      {stageCulture && (
        <ConsensusStage
          open={stageOpen}
          culture={stageCulture}
          stages={stagesFor(stageCulture)}
          tx={tx}
          onClose={() => {
            setStageOpen(false);
            reset();
            setPending(null);
          }}
          onDone={() => {
            setStageOpen(false);
            setSelectedId(stageCulture.id);
            reset();
            setPending(null);
          }}
        />
      )}
    </div>
  );
}

export default function Page() {
  return (
    <ToastProvider>
      <CellarApp />
    </ToastProvider>
  );
}
