'use client';

import { motion } from 'framer-motion';
import { KINDS } from '@/lib/contract';
import { kindTagline } from '@/lib/format';

const MOVEMENTS = [
  {
    n: '01',
    title: 'Pitch a culture',
    body: 'Seal a kind of life in a jar with a vessel note. It starts at the first stage with a sensible opening reading: a starter near pH 5.6, a must at 24 Brix, a heap at ambient temperature.',
  },
  {
    n: '02',
    title: 'Tend it in plain words',
    body: 'Describe what you do, feed it, cool it, rack it, turn the pile. The Fermentarian reads the kind, the current stage, the current reading, and your action, and reports the next measured value.',
  },
  {
    n: '03',
    title: 'The cellar agrees, then the gauge climbs',
    body: 'Every validator re-runs the read and must land on the same number within tolerance. Only then does the contract clamp it, advance the stage when the reading has truly reached the next band, and seal it on chain.',
  },
];

export function HowItWorks() {
  return (
    <section className="px-4 py-20 sm:px-6">
      <div className="mx-auto max-w-[900px]">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-must">how the cellar reads</p>
        <h2 className="mt-2 font-display text-3xl text-parch sm:text-4xl">
          A reading is chemistry the whole cellar can agree on.
        </h2>

        <ol className="mt-10 space-y-0">
          {MOVEMENTS.map((m, i) => (
            <motion.li
              key={m.n}
              initial={{ opacity: 0, x: -12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="relative grid grid-cols-[auto_1fr] gap-5 border-l border-cellar-600 pb-10 pl-6 last:border-l-transparent last:pb-0"
            >
              <span className="absolute -left-[11px] top-0 flex h-[22px] w-[22px] items-center justify-center rounded-full border border-must/50 bg-cellar-900 font-mono text-[10px] text-must">
                {m.n}
              </span>
              <div className="col-start-2">
                <h3 className="font-display text-xl text-parch">{m.title}</h3>
                <p className="mt-1.5 max-w-xl text-sm leading-relaxed text-parch-dim">{m.body}</p>
              </div>
            </motion.li>
          ))}
        </ol>

        {/* the kinds reference, on a single ruled row */}
        <div className="mt-12 rounded-2xl border border-cellar-600 bg-cellar-850/50 p-5">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-parch-faint">five kinds in the cellar</p>
          <div className="mt-3 grid grid-cols-1 gap-x-6 gap-y-2 sm:grid-cols-2 lg:grid-cols-3">
            {KINDS.map((k) => (
              <div key={k} className="flex items-baseline gap-2 border-b border-cellar-700/60 py-1.5">
                <span className="font-mono text-xs uppercase tracking-wide text-must">{k}</span>
                <span className="text-xs text-parch-faint">{kindTagline(k)}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
