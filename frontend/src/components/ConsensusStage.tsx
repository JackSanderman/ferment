'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, CheckCircle2, AlertTriangle, FlaskConical, Microscope, RotateCw, X } from 'lucide-react';
import { JarVisual } from './JarVisual';
import { readingLabel, readingUnitWord } from '@/lib/format';
import type { Culture, LeaderDraft } from '@/lib/contract';
import type { TxState } from '@/hooks/useTransaction';

interface ConsensusStageProps {
  open: boolean;
  culture: Culture;
  stages: string[];
  tx: TxState;
  onClose: () => void;
  onDone: () => void;
}

// Map raw chain status to a cellar narrative phase.
function phaseCopy(tx: TxState): { title: string; line: string } {
  if (tx.phase === 'wallet') return { title: 'Confirm in your wallet', line: 'Sign to send the tending down to the cellar.' };
  if (tx.phase === 'submitted') return { title: 'Tending sent', line: 'The action is on its way to the validators.' };
  if (tx.phase === 'confirmed') return { title: 'The cellar has settled', line: 'Consensus reached. The reading below is now on chain.' };
  if (tx.phase === 'error') return { title: 'The tending stalled', line: tx.error ?? 'Something interrupted the reading.' };
  const s = tx.liveStatus;
  if (s === 'LEADER_TIMEOUT' || s === 'VALIDATORS_TIMEOUT')
    return { title: 'Rotating the steward', line: 'A validator stepped back. The network is handing the read to another, still working.' };
  if (s === 'COMMITTING' || s === 'REVEALING')
    return { title: 'Validators comparing readings', line: 'Each node re-runs the Fermentarian and checks the number agrees within tolerance.' };
  return { title: 'The Fermentarian is reading', line: 'Tasting the culture against its kind, its stage, and your action.' };
}

export function ConsensusStage({ open, culture, stages, tx, onClose, onDone }: ConsensusStageProps) {
  const { title, line } = phaseCopy(tx);
  const draft: LeaderDraft | null = tx.draft;
  const working = tx.phase === 'wallet' || tx.phase === 'submitted' || tx.phase === 'consensus';
  const total = stages.length || 5;

  // The reading shown shifts toward the leader's draft as it appears.
  const shownReading = draft?.reading ?? culture.reading;
  const shownIndex =
    draft?.advance && culture.stage_index < total - 1 ? culture.stage_index + 1 : culture.stage_index;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-cellar-950/88 backdrop-blur-md" />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="The Fermentarian reads the culture"
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-2xl overflow-hidden rounded-3xl border border-cellar-600 bg-cellar-850 shadow-jar"
          >
            <button
              onClick={tx.phase === 'confirmed' || tx.phase === 'error' ? onClose : onClose}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 rounded-lg p-2 text-parch-faint hover:bg-cellar-700 hover:text-parch"
            >
              <X size={16} />
            </button>

            <div className="grid gap-6 p-6 sm:grid-cols-[200px_1fr] sm:p-8">
              {/* the living jar, shifting as the must moves */}
              <div className="flex flex-col items-center justify-center">
                <JarVisual
                  kind={culture.kind}
                  reading={shownReading}
                  status={tx.phase === 'confirmed' ? culture.status : 'ALIVE'}
                  stageIndex={shownIndex}
                  stageCount={total}
                  size={160}
                  shifting
                />
              </div>

              <div className="flex flex-col">
                <div className="mb-3 flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-must/30 bg-must/10">
                    {tx.phase === 'confirmed' ? (
                      <CheckCircle2 size={18} className="text-bloom" />
                    ) : tx.phase === 'error' ? (
                      <AlertTriangle size={18} className="text-ruin" />
                    ) : tx.liveStatus === 'LEADER_TIMEOUT' || tx.liveStatus === 'VALIDATORS_TIMEOUT' ? (
                      <RotateCw size={18} className="animate-spin text-must" />
                    ) : tx.phase === 'consensus' && (tx.liveStatus === 'COMMITTING' || tx.liveStatus === 'REVEALING') ? (
                      <Microscope size={18} className="text-must" />
                    ) : working ? (
                      <FlaskConical size={18} className="text-must" />
                    ) : (
                      <Loader2 size={18} className="animate-spin text-must" />
                    )}
                  </span>
                  <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-parch-faint">
                    {tx.liveStatus || (working ? 'working' : '')}
                  </span>
                </div>

                <h3 className="font-display text-2xl text-parch">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-parch-dim">{line}</p>

                {/* leader draft peek */}
                <AnimatePresence>
                  {draft && tx.phase !== 'error' && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      className="mt-4 overflow-hidden rounded-xl border border-cellar-600 bg-cellar-900 p-3"
                    >
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-must">
                        Leader draft, sealing under consensus
                      </p>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="font-mono text-2xl text-parch">
                          {readingLabel(culture.kind, draft.reading ?? culture.reading)}
                        </span>
                        <span className="text-xs text-parch-faint">{readingUnitWord(culture.kind)}</span>
                      </div>
                      {draft.note && <p className="mt-1 text-sm italic text-parch-dim">{draft.note}</p>}
                    </motion.div>
                  )}
                </AnimatePresence>

                {tx.phase === 'confirmed' && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-4 rounded-xl border border-bloom/30 bg-bloom/[0.06] p-3"
                  >
                    <p className="text-sm text-parch">
                      Now reading{' '}
                      <span className="font-mono text-bloom">{readingLabel(culture.kind, culture.reading)}</span> at
                      stage <span className="font-semibold text-parch">{culture.stage}</span>.
                    </p>
                  </motion.div>
                )}

                <div className="mt-6 flex gap-3">
                  {(tx.phase === 'confirmed' || tx.phase === 'error') && (
                    <button
                      onClick={tx.phase === 'confirmed' ? onDone : onClose}
                      className="rounded-lg bg-must px-4 py-2 text-sm font-semibold text-cellar-950 transition-all hover:bg-must-light active:scale-[0.98]"
                    >
                      {tx.phase === 'confirmed' ? 'Back to the cellar' : 'Close'}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
