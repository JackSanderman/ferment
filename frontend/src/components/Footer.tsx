'use client';

import { Copy, Check, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { CONTRACT_ADDRESS, DEPLOY_TX, EXPLORER, FAUCET, IS_DEPLOYED, shortAddr } from '@/lib/contract';

// A single cellar baseline: one centered, vertical-axis strip, no columns.
export function Footer() {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(CONTRACT_ADDRESS);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  return (
    <footer className="border-t border-cellar-700/70 px-4 py-10">
      <div className="mx-auto flex max-w-[1280px] flex-col items-center gap-4 text-center">
        <span className="font-display text-xl tracking-tight text-parch">ferment</span>
        <p className="max-w-md text-sm leading-relaxed text-parch-faint">
          Nothing here is staked or held in custody. You pay only the network fee to pitch a culture or tend
          one. The cellar keeps the rest.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 font-mono text-[12px] text-parch-dim">
          {IS_DEPLOYED ? (
            <button onClick={copy} className="inline-flex items-center gap-1.5 hover:text-must">
              {copied ? <Check size={12} className="text-bloom" /> : <Copy size={12} />}
              {shortAddr(CONTRACT_ADDRESS, 8, 6)}
            </button>
          ) : (
            <span className="text-parch-faint">contract pending</span>
          )}
          <a
            href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-must"
          >
            explorer <ExternalLink size={11} />
          </a>
          <a
            href={FAUCET}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 hover:text-must"
          >
            faucet <ExternalLink size={11} />
          </a>
          {DEPLOY_TX && (
            <a
              href={`${EXPLORER}/tx/${DEPLOY_TX}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-must"
            >
              deploy tx <ExternalLink size={11} />
            </a>
          )}
        </div>
        <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-parch-faint">
          settled on GenLayer Bradbury Testnet
        </p>
      </div>
    </footer>
  );
}
