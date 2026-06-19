'use client';

import { AnimatePresence, motion } from 'framer-motion';
import { ShieldQuestion } from 'lucide-react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  body: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({ open, title, body, confirmLabel, onConfirm, onCancel }: ConfirmDialogProps) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[70] flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <div className="absolute inset-0 bg-cellar-950/80 backdrop-blur-sm" onClick={onCancel} />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            className="relative w-full max-w-md rounded-2xl border border-cellar-600 bg-cellar-850 p-6 shadow-jar"
          >
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-must/30 bg-must/10">
              <ShieldQuestion size={20} className="text-must" />
            </div>
            <h3 className="font-display text-xl text-parch">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-parch-dim">{body}</p>
            <div className="mt-6 flex justify-end gap-3">
              <button
                onClick={onCancel}
                className="rounded-lg border border-cellar-600 px-4 py-2 text-sm text-parch-dim transition-colors hover:bg-cellar-700 hover:text-parch"
              >
                Not yet
              </button>
              <button
                onClick={onConfirm}
                className="rounded-lg bg-must px-4 py-2 text-sm font-semibold text-cellar-950 transition-all hover:bg-must-light active:scale-[0.98]"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
