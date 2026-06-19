'use client';

import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, AlertTriangle, Loader2, Info, X, ExternalLink } from 'lucide-react';
import { EXPLORER } from '@/lib/contract';

type ToastKind = 'loading' | 'success' | 'error' | 'info';

interface Toast {
  id: number;
  kind: ToastKind;
  message: string;
  hash?: string | null;
}

interface ToastApi {
  push: (kind: ToastKind, message: string, hash?: string | null) => number;
  update: (id: number, kind: ToastKind, message: string, hash?: string | null) => void;
  dismiss: (id: number) => void;
}

const Ctx = createContext<ToastApi | null>(null);

export function useToasts(): ToastApi {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useToasts must be used inside ToastProvider');
  return ctx;
}

const ICON: Record<ToastKind, React.ReactNode> = {
  loading: <Loader2 size={18} className="animate-spin text-must" />,
  success: <CheckCircle2 size={18} className="text-bloom" />,
  error: <AlertTriangle size={18} className="text-ruin" />,
  info: <Info size={18} className="text-parch-dim" />,
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const idRef = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((t) => t.filter((x) => x.id !== id));
  }, []);

  const scheduleAuto = useCallback(
    (id: number, kind: ToastKind) => {
      if (kind === 'success' || kind === 'info') {
        setTimeout(() => dismiss(id), 8000);
      }
    },
    [dismiss],
  );

  const push = useCallback(
    (kind: ToastKind, message: string, hash?: string | null) => {
      const id = idRef.current++;
      setToasts((t) => [...t, { id, kind, message, hash }]);
      scheduleAuto(id, kind);
      return id;
    },
    [scheduleAuto],
  );

  const update = useCallback(
    (id: number, kind: ToastKind, message: string, hash?: string | null) => {
      setToasts((t) => t.map((x) => (x.id === id ? { ...x, kind, message, hash: hash ?? x.hash } : x)));
      scheduleAuto(id, kind);
    },
    [scheduleAuto],
  );

  return (
    <Ctx.Provider value={{ push, update, dismiss }}>
      {children}
      <div className="fixed bottom-4 right-4 z-[80] flex w-[min(92vw,380px)] flex-col gap-2">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 40, scale: 0.96 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="flex items-start gap-3 rounded-xl border border-cellar-600 bg-cellar-850/95 p-3 shadow-shelf backdrop-blur"
            >
              <span className="mt-0.5 shrink-0">{ICON[t.kind]}</span>
              <div className="min-w-0 flex-1">
                <p className="text-sm text-parch">{t.message}</p>
                {t.hash && (
                  <a
                    href={`${EXPLORER}/tx/${t.hash}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 font-mono text-[11px] text-must hover:text-must-light"
                  >
                    {t.hash.slice(0, 10)}
                    {'\u2026'}
                    {t.hash.slice(-6)}
                    <ExternalLink size={11} />
                  </a>
                )}
              </div>
              <button
                onClick={() => dismiss(t.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-md p-1 text-parch-faint transition-colors hover:bg-cellar-700 hover:text-parch"
              >
                <X size={14} />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
