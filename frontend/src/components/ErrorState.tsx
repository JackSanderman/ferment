'use client';

import { RotateCcw, ExternalLink, TriangleAlert } from 'lucide-react';
import { CONTRACT_ADDRESS, EXPLORER, shortAddr } from '@/lib/contract';

interface ErrorStateProps {
  kind: 'no-contract' | 'read-failed' | 'not-deployed';
  onRetry: () => void;
}

export function ErrorState({ kind, onRetry }: ErrorStateProps) {
  const copy =
    kind === 'no-contract'
      ? {
          title: 'No cellar at this address',
          body: 'No contract exists at the configured address on Bradbury. The deployment needs to be repaired before cultures can be read.',
        }
      : kind === 'not-deployed'
        ? {
            title: 'The cellar is being built',
            body: 'The contract address has not been wired in yet. Once it is deployed, the shelves will fill with live chain state.',
          }
        : {
            title: 'Could not reach the cellar',
            body: 'The network did not answer in time. This is usually a passing rate limit or a slow node. Try again in a moment.',
          };

  return (
    <div className="flex flex-col items-center rounded-2xl border border-ruin/30 bg-ruin/[0.06] px-6 py-14 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-ruin/30 bg-ruin/10">
        <TriangleAlert size={22} className="text-ruin" />
      </div>
      <h3 className="mt-5 font-display text-2xl text-parch">{copy.title}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-parch-dim">{copy.body}</p>
      <div className="mt-6 flex items-center gap-3">
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-2 rounded-lg bg-must px-4 py-2 text-sm font-semibold text-cellar-950 transition-all hover:bg-must-light active:scale-[0.98]"
        >
          <RotateCcw size={15} /> Try again
        </button>
        <a
          href={`${EXPLORER}/address/${CONTRACT_ADDRESS}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg border border-cellar-600 px-4 py-2 font-mono text-xs text-parch-dim hover:text-must"
        >
          {shortAddr(CONTRACT_ADDRESS, 8, 6)} <ExternalLink size={12} />
        </a>
      </div>
    </div>
  );
}
