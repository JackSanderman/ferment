'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Copy, Check, LogOut, Wallet, Droplets } from 'lucide-react';
import { shortAddr, EXPLORER, FAUCET, CONTRACT_ADDRESS, IS_DEPLOYED } from '@/lib/contract';
import { useWallet } from '@/hooks/useWallet';

export function Header({ wallet }: { wallet: ReturnType<typeof useWallet> }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <header className="chalk-strip sticky top-0 z-50 border-b border-cellar-600/80">
      <div className="mx-auto grid max-w-[1280px] grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 py-3 sm:px-6">
        {/* left: network slate note */}
        <div className="hidden items-center gap-2 sm:flex">
          <span
            className={`h-2 w-2 rounded-full ${
              wallet.onTargetChain ? 'bg-bloom shadow-[0_0_8px_rgb(155,207,106)]' : 'bg-parch-faint'
            }`}
          />
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-parch-faint">
            Bradbury Cellar
          </span>
        </div>

        {/* center: brand chalked on the slate */}
        <div className="col-start-2 text-center">
          <span className="font-display text-2xl tracking-tight text-parch sm:text-[28px]">ferment</span>
          <span className="mx-2 hidden text-parch-faint sm:inline">/</span>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.22em] text-must sm:inline">
            a living cellar
          </span>
        </div>

        {/* right: wallet rendered as a jar label */}
        <div className="col-start-3 flex justify-end">
          {!wallet.address ? (
            <button
              onClick={wallet.connect}
              disabled={wallet.connecting}
              className="jar-label inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition-transform hover:-translate-y-[1px] active:scale-[0.98] disabled:opacity-60"
            >
              <Wallet size={15} />
              {wallet.connecting ? 'Opening...' : 'Connect wallet'}
            </button>
          ) : (
            <div className="relative">
              <button
                onClick={() => setOpen((v) => !v)}
                className="jar-label inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition-transform hover:-translate-y-[1px]"
              >
                <span
                  className={`h-2 w-2 rounded-full ${wallet.onTargetChain ? 'bg-bloom-deep' : 'bg-ruin'}`}
                />
                <span className="font-mono">{shortAddr(wallet.address)}</span>
              </button>
              <AnimatePresence>
                {open && (
                  <motion.div
                    initial={{ opacity: 0, y: -6, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -6, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-12 w-64 rounded-xl border border-cellar-600 bg-cellar-850 p-3 shadow-jar"
                  >
                    <p className="px-1 font-mono text-[11px] uppercase tracking-wide text-parch-faint">
                      Keeper
                    </p>
                    <div className="mt-1 flex items-center justify-between gap-2 rounded-lg bg-cellar-900 px-2 py-2">
                      <span className="truncate font-mono text-xs text-parch">{wallet.address}</span>
                      <button
                        onClick={() => copy(wallet.address!)}
                        aria-label="Copy address"
                        className="shrink-0 rounded p-1 text-parch-faint hover:text-must"
                      >
                        {copied ? <Check size={14} className="text-bloom" /> : <Copy size={14} />}
                      </button>
                    </div>
                    {!wallet.onTargetChain && (
                      <p className="mt-2 rounded-md bg-ruin/10 px-2 py-1.5 text-[11px] text-ruin">
                        Wrong network. Switch to Bradbury Testnet.
                      </p>
                    )}
                    <a
                      href={FAUCET}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-2 flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-parch-dim hover:bg-cellar-700 hover:text-parch"
                    >
                      <Droplets size={14} className="text-must" /> Claim testnet GEN
                    </a>
                    <button
                      onClick={() => {
                        wallet.disconnect();
                        setOpen(false);
                      }}
                      className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm text-parch-dim hover:bg-cellar-700 hover:text-parch"
                    >
                      <LogOut size={14} /> Disconnect
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>
      {IS_DEPLOYED && (
        <div className="border-t border-cellar-700/60 px-4 py-1 text-center sm:hidden">
          <a
            href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-mono text-[10px] text-parch-faint"
          >
            {shortAddr(CONTRACT_ADDRESS, 10, 8)}
          </a>
        </div>
      )}
    </header>
  );
}
