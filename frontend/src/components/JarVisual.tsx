'use client';

import { useMemo } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { mustColor, readingFraction, stageFraction } from '@/lib/format';
import type { Kind } from '@/lib/contract';

interface JarVisualProps {
  kind: Kind;
  reading: number;
  status: string;
  stageIndex: number;
  stageCount: number;
  size?: number;
  shifting?: boolean;
}

// A glass jar holding a living culture. The fill level climbs with the stage,
// the must color and cloudiness shift with the reading, and bloom wisps rise
// while the culture is alive. Generative bloom + liquid surface, no raster art.
export function JarVisual({
  kind,
  reading,
  status,
  stageIndex,
  stageCount,
  size = 240,
  shifting = false,
}: JarVisualProps) {
  const reduce = useReducedMotion();
  const { fill, haze } = mustColor(kind, reading, status);
  const level = 0.28 + stageFraction(stageIndex, stageCount) * 0.5; // 28%..78% of jar height
  const cloud = readingFraction(kind, reading);
  const alive = status === 'ALIVE' || status === '';

  const bubbles = useMemo(
    () =>
      Array.from({ length: 7 }).map((_, i) => ({
        id: i,
        left: 18 + (i * 11) % 64,
        delay: (i * 0.6) % 4,
        dur: 3.4 + (i % 3) * 0.8,
        scale: 0.5 + (i % 4) * 0.18,
      })),
    [],
  );

  const w = size;
  const h = size * 1.32;
  const fillH = h * level;

  return (
    <div className="relative select-none" style={{ width: w, height: h }} aria-hidden="true">
      {/* jar neck + lid */}
      <div
        className="absolute left-1/2 -translate-x-1/2 rounded-t-md jar-glass"
        style={{ top: 0, width: w * 0.46, height: h * 0.1 }}
      />
      <div
        className="absolute left-1/2 -translate-x-1/2 rounded-md"
        style={{
          top: h * 0.02,
          width: w * 0.52,
          height: h * 0.05,
          background: 'linear-gradient(180deg,#4a3c29,#2f2619)',
          boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)',
        }}
      />
      {/* jar body */}
      <div
        className="absolute left-1/2 -translate-x-1/2 overflow-hidden jar-glass rounded-[28px] rounded-t-2xl"
        style={{ top: h * 0.1, width: w * 0.86, height: h * 0.9 }}
      >
        {/* must fill */}
        <motion.div
          className="absolute bottom-0 left-0 right-0"
          initial={false}
          animate={{ height: fillH }}
          transition={{ duration: shifting ? 1.6 : 0.9, ease: [0.16, 1, 0.3, 1] }}
          style={{ background: fill }}
        >
          {/* cloudiness haze */}
          <div
            className="absolute inset-0"
            style={{
              background: `radial-gradient(120% 60% at 50% 0%, ${haze}, transparent 70%)`,
              opacity: 0.4 + cloud * 0.5,
            }}
          />
          {/* surface line */}
          <div
            className="absolute left-0 right-0 top-0 h-[3px]"
            style={{ background: 'rgba(255,255,255,0.28)' }}
          />
          {/* rising bloom bubbles */}
          {alive &&
            !reduce &&
            bubbles.map((b) => (
              <span
                key={b.id}
                className="absolute bottom-1 rounded-full"
                style={{
                  left: `${b.left}%`,
                  width: 8 * b.scale,
                  height: 8 * b.scale,
                  background: 'rgba(255,255,255,0.4)',
                  animation: `bubble ${b.dur}s ease-in ${b.delay}s infinite`,
                }}
              />
            ))}
        </motion.div>

        {/* glass highlight */}
        <div className="absolute inset-0 jar-highlight pointer-events-none" />
        <div
          className="absolute top-0 left-[14%] h-full w-[8%] rounded-full pointer-events-none"
          style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.4), transparent 60%)' }}
        />
      </div>
    </div>
  );
}
