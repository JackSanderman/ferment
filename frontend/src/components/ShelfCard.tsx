'use client';

import { motion } from 'framer-motion';
import { JarVisual } from './JarVisual';
import { readingLabel, statusWord } from '@/lib/format';
import type { Culture } from '@/lib/contract';

interface ShelfCardProps {
  culture: Culture;
  stages: string[];
  selected: boolean;
  pending: boolean;
  onSelect: () => void;
}

const STATUS_TINT: Record<string, string> = {
  ALIVE: 'text-must',
  MATURE: 'text-bloom',
  SPOILED: 'text-ruin',
};

export function ShelfCard({ culture, stages, selected, pending, onSelect }: ShelfCardProps) {
  const total = stages.length || 5;
  return (
    <motion.button
      layout
      onClick={onSelect}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`group relative flex flex-col items-center rounded-2xl px-2 pb-3 pt-2 text-center transition-colors ${
        selected ? 'bg-cellar-800/70 ring-1 ring-must/50' : 'hover:bg-cellar-850/60'
      }`}
      aria-label={`${culture.kind} culture ${culture.id}, ${statusWord(culture.status)}`}
    >
      {pending && (
        <span className="absolute right-2 top-2 z-10 rounded-full border border-must/40 bg-must/15 px-2 py-0.5 font-mono text-[10px] text-must">
          tending
        </span>
      )}
      <div className="relative">
        <JarVisual
          kind={culture.kind}
          reading={culture.reading}
          status={culture.status}
          stageIndex={culture.stage_index}
          stageCount={total}
          size={104}
        />
        {/* the shelf plank under the jar */}
      </div>
      <div
        className="mt-1 h-2 w-[120%] rounded-sm"
        style={{ background: 'linear-gradient(180deg,#3d3122,#241c12)', boxShadow: '0 6px 14px rgba(0,0,0,0.5)' }}
      />
      <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.16em] text-parch-dim">{culture.kind}</p>
      <p className="mt-0.5 font-display text-base text-parch">{culture.stage}</p>
      <p className="mt-0.5 text-xs text-parch-faint">
        <span className="font-mono text-parch-dim">{readingLabel(culture.kind, culture.reading)}</span>
        <span className={`ml-2 ${STATUS_TINT[culture.status] ?? 'text-parch-faint'}`}>
          {statusWord(culture.status)}
        </span>
      </p>
    </motion.button>
  );
}
