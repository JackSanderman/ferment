'use client';

import { motion } from 'framer-motion';

export function EmptyState({ onPitch, canPitch }: { onPitch: () => void; canPitch: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center rounded-2xl border border-dashed border-cellar-600 bg-cellar-850/40 px-6 py-16 text-center"
    >
      {/* an empty jar drawn in line, awaiting its first culture */}
      <svg width="92" height="120" viewBox="0 0 92 120" fill="none" aria-hidden="true">
        <rect x="30" y="6" width="32" height="12" rx="3" stroke="#8a7c64" strokeWidth="2" />
        <path
          d="M20 26 h52 a6 6 0 0 1 6 6 v74 a8 8 0 0 1 -8 8 H22 a8 8 0 0 1 -8 -8 V32 a6 6 0 0 1 6 -6 Z"
          stroke="#b9a888"
          strokeWidth="2"
        />
        <path d="M16 96 h60" stroke="#3d3122" strokeWidth="3" />
        <circle cx="40" cy="80" r="2.4" fill="#d98a3d" opacity="0.6" />
        <circle cx="52" cy="70" r="1.8" fill="#9bcf6a" opacity="0.6" />
      </svg>
      <h3 className="mt-6 font-display text-2xl text-parch">The shelves are bare and waiting.</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-parch-dim">
        No culture has been pitched into this cellar yet. Seal a little life in a jar, give it a vessel note,
        and the Fermentarian will start reading its chemistry the moment you tend it.
      </p>
      <button
        onClick={onPitch}
        disabled={!canPitch}
        className="mt-6 rounded-lg bg-must px-5 py-2.5 text-sm font-semibold text-cellar-950 transition-all hover:bg-must-light active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
      >
        {canPitch ? 'Pitch the first culture' : 'Connect a wallet to pitch'}
      </button>
    </motion.div>
  );
}
