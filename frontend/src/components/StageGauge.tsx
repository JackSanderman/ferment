'use client';

import { motion } from 'framer-motion';
import { Check } from 'lucide-react';

interface StageGaugeProps {
  stages: string[];
  stageIndex: number;
  status: string;
  compact?: boolean;
}

// A vertical stage gauge: the culture climbs through its kind's ordered stages.
// This is a STAGE gauge, not a score meter. The climbing rail fills to the
// current stage; reached stages are marked, the active one glows.
export function StageGauge({ stages, stageIndex, status, compact = false }: StageGaugeProps) {
  const total = stages.length;
  const fillPct = total <= 1 ? 100 : (stageIndex / (total - 1)) * 100;
  const spoiled = status === 'SPOILED';
  const matured = status === 'MATURE';
  const accent = spoiled ? 'var(--ruin)' : matured ? 'rgb(155,207,106)' : 'rgb(217,138,61)';

  return (
    <div className={`flex gap-3 ${compact ? 'text-xs' : 'text-sm'}`} style={{ ['--ruin' as string]: '#d4583e' }}>
      {/* the rail */}
      <div className="relative flex flex-col items-center" style={{ width: 14 }}>
        <div className="absolute top-1 bottom-1 w-[3px] rounded-full bg-cellar-700" />
        <motion.div
          className="absolute top-1 w-[3px] rounded-full"
          initial={false}
          animate={{ height: `calc(${fillPct}% - 2px)` }}
          transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
          style={{ background: accent, boxShadow: `0 0 12px ${accent}` }}
        />
        {stages.map((_, i) => {
          const reached = i <= stageIndex;
          const active = i === stageIndex;
          const top = total <= 1 ? 0 : (i / (total - 1)) * 100;
          return (
            <span
              key={i}
              className="absolute rounded-full border"
              style={{
                top: `calc(${top}% - ${active ? 8 : 6}px)`,
                width: active ? 16 : 12,
                height: active ? 16 : 12,
                background: reached ? accent : '#2f2619',
                borderColor: reached ? accent : '#4a3c29',
                boxShadow: active ? `0 0 14px ${accent}` : 'none',
              }}
            />
          );
        })}
      </div>

      {/* the labels */}
      <ol className="flex flex-col justify-between py-0.5">
        {stages.map((s, i) => {
          const reached = i <= stageIndex;
          const active = i === stageIndex;
          return (
            <li
              key={s}
              className={`flex items-center gap-2 leading-tight ${
                active ? 'text-parch font-semibold' : reached ? 'text-parch-dim' : 'text-parch-faint'
              }`}
            >
              <span className="font-mono uppercase tracking-wide">{s}</span>
              {reached && i < stageIndex && <Check size={12} className="text-bloom-deep" strokeWidth={2.5} />}
              {active && (
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ background: accent, boxShadow: `0 0 8px ${accent}` }}
                />
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
