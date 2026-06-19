'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { KINDS, LIMITS, type Kind } from '@/lib/contract';
import { kindTagline } from '@/lib/format';

interface PitchModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (kind: Kind, vesselNote: string) => void;
}

export function PitchModal({ open, onClose, onSubmit }: PitchModalProps) {
  const [kind, setKind] = useState<Kind>('SOURDOUGH');
  const [note, setNote] = useState('');
  const noteOk = note.trim().length >= LIMITS.vesselNote.min && note.trim().length <= LIMITS.vesselNote.max;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-cellar-950/82 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Pitch a new culture"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-cellar-600 bg-cellar-850 p-6 shadow-jar sm:p-7"
          >
            <button
              onClick={onClose}
              aria-label="Close"
              className="absolute right-3 top-3 rounded-lg p-2 text-parch-faint hover:bg-cellar-700 hover:text-parch"
            >
              <X size={16} />
            </button>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-must">New jar</p>
            <h3 className="mt-1 font-display text-2xl text-parch">Pitch a culture</h3>
            <p className="mt-1.5 text-sm leading-relaxed text-parch-dim">
              Choose what kind of life goes in the jar. Each kind ferments through its own ordered stages, and
              its reading is a real measured quantity, never a score.
            </p>

            <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {KINDS.map((k) => (
                <button
                  key={k}
                  onClick={() => setKind(k)}
                  className={`rounded-xl border px-3 py-3 text-left transition-colors ${
                    kind === k
                      ? 'border-must bg-must/10'
                      : 'border-cellar-600 bg-cellar-900 hover:border-cellar-500'
                  }`}
                >
                  <span className="font-mono text-xs uppercase tracking-wide text-parch">{k}</span>
                  <span className="mt-0.5 block text-xs text-parch-faint">{kindTagline(k)}</span>
                </button>
              ))}
            </div>

            <label className="mt-5 block">
              <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-parch-faint">
                Vessel note
              </span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value.slice(0, LIMITS.vesselNote.max))}
                rows={3}
                placeholder="Rye and spring water, warm shelf by the oven"
                className="mt-1.5 w-full resize-none rounded-xl border border-cellar-600 bg-cellar-900 px-3 py-2.5 text-sm text-parch placeholder:text-parch-faint focus:border-must focus:outline-none"
              />
              <span className="mt-1 flex justify-between text-[11px] text-parch-faint">
                <span>{noteOk ? 'Looks good.' : `${LIMITS.vesselNote.min} to ${LIMITS.vesselNote.max} characters.`}</span>
                <span className="font-mono">{note.trim().length}/{LIMITS.vesselNote.max}</span>
              </span>
            </label>

            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={onClose}
                className="rounded-lg border border-cellar-600 px-4 py-2 text-sm text-parch-dim hover:bg-cellar-700 hover:text-parch"
              >
                Cancel
              </button>
              <button
                disabled={!noteOk}
                onClick={() => onSubmit(kind, note.trim())}
                className="rounded-lg bg-must px-4 py-2 text-sm font-semibold text-cellar-950 transition-all hover:bg-must-light active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Pitch into the cellar
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
