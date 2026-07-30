'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { CircleAlert, CircleCheck, Undo2 } from 'lucide-react';

import { usePreferences } from '@/hooks/usePreferences';
import { cn } from '@/lib/cn';
import { crossFade, springSheet } from '@/lib/motion';

type ToastTone = 'success' | 'error';

type ToastAction = { label: string; onAction: () => void };

type Toast = {
  id: number;
  message: string;
  tone: ToastTone;
  action?: ToastAction;
};

type NotifyOptions = { tone?: ToastTone; action?: ToastAction };

const ToastContext = createContext<{ notify: (message: string, options?: NotifyOptions) => void } | null>(null);

/** Plain confirmations clear quickly; an undo needs time to be noticed and used. */
const DISMISS_MS = 3600;
const DISMISS_WITH_ACTION_MS = 7000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef(new Map<number, number>());
  const { reducedMotion } = usePreferences();

  const dismiss = useCallback((id: number) => {
    const timer = timers.current.get(id);
    if (timer) window.clearTimeout(timer);
    timers.current.delete(id);
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const notify = useCallback(
    (message: string, options: NotifyOptions = {}) => {
      const id = Date.now() + Math.random();
      const toast: Toast = { id, message, tone: options.tone ?? 'success', action: options.action };
      // One at a time: a stack of overlapping confirmations trains people to
      // ignore all of them.
      setToasts([toast]);
      const timer = window.setTimeout(
        () => dismiss(id),
        options.action ? DISMISS_WITH_ACTION_MS : DISMISS_MS,
      );
      timers.current.set(id, timer);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={value}>
      {children}

      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-[max(1.25rem,env(safe-area-inset-bottom))] z-toast flex flex-col items-center px-4"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
              animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
              transition={reducedMotion ? crossFade : springSheet}
              className="material pointer-events-auto flex max-w-[min(30rem,100%)] items-center gap-3 rounded-capsule py-2 pl-4 pr-2 shadow-raised"
            >
              {toast.tone === 'error' ? (
                <CircleAlert aria-hidden className="size-[18px] shrink-0 text-danger" />
              ) : (
                <CircleCheck aria-hidden className="size-[18px] shrink-0 text-success" />
              )}

              <p className="on-material flex-1 text-subhead">{toast.message}</p>

              {toast.action ? (
                <button
                  type="button"
                  onClick={() => {
                    toast.action?.onAction();
                    dismiss(toast.id);
                  }}
                  className={cn(
                    'press inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-1.5',
                    'rounded-capsule px-3 text-subhead font-semibold text-accent hover:bg-accent/12',
                  )}
                >
                  <Undo2 aria-hidden className="size-4" />
                  {toast.action.label}
                </button>
              ) : null}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>.');
  return context;
}
