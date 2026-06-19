'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Beaker, Wallet } from 'lucide-react';
import { JarVisual } from './JarVisual';
import { StageGauge } from './StageGauge';
import { readingLabel, readingUnitWord, kindTagline, statusWord } from '@/lib/format';
import { LIMITS, type Culture } from '@/lib/contract';

interface HeroProps {
  featured: Culture | null;
  stages: string[];
  walletConnected: boolean;
  pending: boolean;
  onPitch: () => void;
  onTend: (action: string) => void;
}

const STATUS_TINT: Record<string, string> = {
  ALIVE: 'text-must',
  MATURE: 'text-bloom',
  SPOILED: 'text-ruin',
};

export function Hero({ featured, stages, walletConnected, pending, onPitch, onTend }: HeroProps) {
  const [action, setAction] = useState('');
  const actionOk =
    action.trim().length >= LIMITS.action.min && action.trim().length <= LIMITS.action.max;
  const total = stages.length || 5;
  const alive = featured ? featured.status === 'ALIVE' : false;

  return (
    <section className="relative overflow-hidden px-4 pb-16 pt-12 sm:px-6 sm:pt-16">
      {/* drifting cellar wisps behind the jar */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        {Array.from({ length: 6 }).map((_, i) => (
          <span
            key={i}
            className="absolute rounded-full bg-must/20 blur-2xl"
            style={{
              left: `${10 + i * 15}%`,
              top: `${20 + (i % 3) * 22}%`,
              width: 120 + (i % 3) * 60,
              height: 120 + (i % 3) * 60,
              animation: `risewisp ${8 + i}s ease-in-out ${i * 0.7}s infinite`,
            }}
          />
        ))}
      </div>

      <div className="relative mx-auto max-w-[1100px]">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="text-center font-mono text-[11px] uppercase tracking-[0.24em] text-must"
        >
          living cultures, settled on chain
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.05 }}
          className="mx-auto mt-3 max-w-3xl text-center font-display text-4xl leading-[1.05] text-parch sm:text-6xl"
        >
          Tend a jar of life. Let the cellar read its chemistry.
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.12 }}
          className="mx-auto mt-4 max-w-xl text-center text-base leading-relaxed text-parch-dim"
        >
          Pitch a culture, tend it in plain words, and a Fermentarian reads its next measured value. The number
          is settled across validators before the stage gauge climbs.
        </motion.p>

        {/* the live jar + gauge + bench */}
        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[300px_1fr]">
          <div className="flex justify-center">
            {featured ? (
              <JarVisual
                kind={featured.kind}
                reading={featured.reading}
                status={featured.status}
                stageIndex={featured.stage_index}
                stageCount={total}
                size={260}
              />
            ) : (
              <div className="flex h-[340px] w-[240px] items-center justify-center rounded-[28px] rounded-t-2xl border border-dashed border-cellar-600 text-center text-sm text-parch-faint">
                an empty jar,
                <br /> awaiting its first culture
              </div>
            )}
          </div>

          <div className="rounded-3xl border border-cellar-600 bg-cellar-850/70 p-6 shadow-shelf">
            {featured ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-parch-faint">
                      {featured.kind} {'\u00b7'} {kindTagline(featured.kind)}
                    </p>
                    <h2 className="mt-1 font-display text-2xl text-parch">{featured.vessel_note}</h2>
                    <p className="mt-1 text-sm text-parch-faint">
                      stage <span className="text-parch-dim">{featured.stage}</span>
                      <span className="mx-2">{'\u00b7'}</span>
                      <span className={STATUS_TINT[featured.status] ?? ''}>{statusWord(featured.status)}</span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-3xl text-parch">{readingLabel(featured.kind, featured.reading)}</p>
                    <p className="text-[11px] uppercase tracking-wide text-parch-faint">
                      {readingUnitWord(featured.kind)} reading
                    </p>
                  </div>
                </div>

                <div className="mt-5 border-t border-cellar-700 pt-5">
                  <StageGauge stages={stages} stageIndex={featured.stage_index} status={featured.status} />
                </div>

                {/* the tend bench */}
                {alive ? (
                  <div className="mt-5 border-t border-cellar-700 pt-5">
                    <label className="block">
                      <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-parch-faint">
                        Tend this culture
                      </span>
                      <textarea
                        value={action}
                        onChange={(e) => setAction(e.target.value.slice(0, LIMITS.action.max))}
                        rows={2}
                        placeholder="Fed it equal parts rye and water, held it at a steady 26C overnight"
                        className="mt-1.5 w-full resize-none rounded-xl border border-cellar-600 bg-cellar-900 px-3 py-2.5 text-sm text-parch placeholder:text-parch-faint focus:border-must focus:outline-none"
                      />
                      <span className="mt-1 flex justify-between text-[11px] text-parch-faint">
                        <span>An action in plain words. The chemistry, not the phrasing, moves the reading.</span>
                        <span className="font-mono">{action.trim().length}/{LIMITS.action.max}</span>
                      </span>
                    </label>
                    <div className="mt-3 flex flex-wrap gap-3">
                      <button
                        disabled={!walletConnected || !actionOk || pending}
                        onClick={() => {
                          onTend(action.trim());
                          setAction('');
                        }}
                        className="inline-flex items-center gap-2 rounded-lg bg-must px-4 py-2 text-sm font-semibold text-cellar-950 transition-all hover:bg-must-light active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {pending ? 'Tending...' : (
                          <>
                            <Beaker size={15} /> Tend the culture
                          </>
                        )}
                      </button>
                      <button
                        onClick={onPitch}
                        className="inline-flex items-center gap-2 rounded-lg border border-cellar-600 px-4 py-2 text-sm text-parch-dim transition-colors hover:border-must hover:text-parch"
                      >
                        <Sparkles size={15} /> Pitch another
                      </button>
                    </div>
                    {!walletConnected && (
                      <p className="mt-2 inline-flex items-center gap-1.5 text-[12px] text-parch-faint">
                        <Wallet size={12} /> Connect a wallet to tend.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="mt-5 border-t border-cellar-700 pt-5">
                    <p className="text-sm text-parch-dim">
                      This culture has {statusWord(featured.status)}. Its jar is sealed in the record.
                    </p>
                    <button
                      onClick={onPitch}
                      className="mt-3 inline-flex items-center gap-2 rounded-lg bg-must px-4 py-2 text-sm font-semibold text-cellar-950 transition-all hover:bg-must-light active:scale-[0.98]"
                    >
                      <Sparkles size={15} /> Pitch a fresh culture
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center sm:text-left">
                <h2 className="font-display text-2xl text-parch">No culture is on the bench yet.</h2>
                <p className="mt-2 text-sm leading-relaxed text-parch-dim">
                  Pitch the first jar into the cellar. Pick a kind, leave a vessel note, and start reading its
                  chemistry the moment you tend it.
                </p>
                <button
                  onClick={onPitch}
                  className="mt-4 inline-flex items-center gap-2 rounded-lg bg-must px-5 py-2.5 text-sm font-semibold text-cellar-950 transition-all hover:bg-must-light active:scale-[0.98]"
                >
                  <Sparkles size={15} /> Pitch a culture
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
