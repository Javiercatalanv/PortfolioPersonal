'use client';

import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useMotionValue } from 'motion/react';
import { X } from 'lucide-react';

import { useDialog } from '@/hooks/useDialog';
import { usePreferences } from '@/hooks/usePreferences';
import { useSheetDrag } from '@/hooks/useSheetDrag';
import { cn } from '@/lib/cn';
import { crossFade, springSheet, springUI } from '@/lib/motion';
import { IconButton } from './IconButton';

const COMPACT_QUERY = '(max-width: 767px)';

/**
 * One presentation surface for every modal task on the site.
 *
 * On touch-sized screens it is a bottom sheet you can drag and flick away — the
 * gesture lives in useSheetDrag. On pointer-sized screens it becomes a centred
 * dialog that scales out of the control that opened it, so the spatial
 * relationship between trigger and content stays obvious.
 *
 * Both forms enter and exit along the same path: the sheet leaves downward, the
 * dialog collapses back into its origin. Nothing arrives one way and departs
 * another.
 *
 * The surface materialises rather than fades: blur and scale animate together so
 * it reads as glass arriving, not opacity ramping up.
 */
export function Sheet({
  open,
  onClose,
  title,
  description,
  footer,
  children,
  size = 'md',
  originRef,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  footer?: ReactNode;
  children: ReactNode;
  size?: 'sm' | 'md' | 'lg';
  /** The control that opened this, used as the transform origin on desktop. */
  originRef?: React.RefObject<HTMLElement | null>;
}) {
  const titleId = useId();
  const descriptionId = useId();
  const panelRef = useDialog(open, onClose);
  const { reducedMotion } = usePreferences();

  const [mounted, setMounted] = useState(false);
  const [compact, setCompact] = useState(false);
  const [origin, setOrigin] = useState('50% 50%');
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const [height, setHeight] = useState(0);
  const y = useMotionValue(0);

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    const list = window.matchMedia(COMPACT_QUERY);
    const apply = () => setCompact(list.matches);
    apply();
    list.addEventListener('change', apply);
    return () => list.removeEventListener('change', apply);
  }, []);

  // Anchor the desktop dialog to whatever opened it.
  useLayoutEffect(() => {
    if (!open || compact) return;
    const node = originRef?.current;
    if (!node) {
      setOrigin('50% 50%');
      return;
    }
    const box = node.getBoundingClientRect();
    const x = ((box.left + box.width / 2) / window.innerWidth) * 100;
    const top = ((box.top + box.height / 2) / window.innerHeight) * 100;
    setOrigin(`${x.toFixed(2)}% ${top.toFixed(2)}%`);
  }, [open, compact, originRef]);

  // Measure the sheet so the drag has real detents to work with.
  useLayoutEffect(() => {
    if (!open || !compact) return;
    const node = surfaceRef.current;
    if (!node) return;
    const measure = () => setHeight(node.offsetHeight);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [open, compact]);

  useEffect(() => {
    if (open) y.set(0);
  }, [open, y]);

  const drag = useSheetDrag({ y, height, onDismiss: onClose, disabled: !compact || reducedMotion });

  if (!mounted) return null;

  const widths = { sm: 'sm:max-w-md', md: 'sm:max-w-xl', lg: 'sm:max-w-3xl' };

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-sheet flex items-end justify-center sm:items-center sm:p-6">
          {/* A modal task dims its background: this is a blocking surface. */}
          <motion.button
            type="button"
            aria-label="Close"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={crossFade}
            className="absolute inset-0 cursor-default bg-black"
            style={{ opacity: 'var(--scrim-opacity)' }}
          />

          <motion.div
            ref={surfaceRef}
            style={{ y, transformOrigin: compact ? 'center bottom' : origin }}
            initial={
              reducedMotion
                ? { opacity: 0 }
                : compact
                  ? { y: '100%', opacity: 1 }
                  : { opacity: 0, scale: 0.94, filter: 'blur(12px)' }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : compact
                  ? { y: 0, opacity: 1 }
                  : { opacity: 1, scale: 1, filter: 'blur(0px)' }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : compact
                  ? { y: '100%', opacity: 1 }
                  : { opacity: 0, scale: 0.96, filter: 'blur(8px)' }
            }
            transition={reducedMotion ? crossFade : compact ? springSheet : springUI}
            className={cn(
              'material-thick relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-xl shadow-sheet sm:rounded-xl sm:shadow-dialog',
              widths[size],
            )}
          >
            <div
              role="dialog"
              aria-modal="true"
              aria-labelledby={titleId}
              aria-describedby={description ? descriptionId : undefined}
              tabIndex={-1}
              ref={panelRef}
              className="flex min-h-0 flex-1 flex-col"
            >
              {/* The grab area. Its affordance is visible, not implied. */}
              <header
                onPointerDown={drag.onPointerDown}
                onPointerMove={drag.onPointerMove}
                onPointerUp={drag.onPointerUp}
                onPointerCancel={drag.onPointerCancel}
                className={cn(
                  'flex shrink-0 flex-col gap-3 px-5 pb-4 pt-3 sm:px-6 sm:pt-5',
                  compact && !reducedMotion && 'cursor-grab touch-none active:cursor-grabbing',
                )}
              >
                {compact && !reducedMotion ? (
                  <div className="flex justify-center py-1" aria-hidden>
                    <span className="h-1 w-9 rounded-capsule bg-ink-tertiary" />
                  </div>
                ) : null}

                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0">
                    <h2 id={titleId} className="on-material text-title3 font-semibold">
                      {title}
                    </h2>
                    {description ? (
                      <p id={descriptionId} className="mt-1 text-footnote text-ink-secondary">
                        {description}
                      </p>
                    ) : null}
                  </div>
                  {/* An escape route is always visible, gesture or not. */}
                  <IconButton label="Close" icon={<X />} onClick={onClose} data-no-drag />
                </div>
              </header>

              <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 pb-5 sm:px-6">
                {children}
              </div>

              {footer ? (
                <footer className="flex shrink-0 flex-col-reverse gap-2 border-t border-line/60 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-4 sm:flex-row sm:justify-end sm:px-6 sm:pb-4">
                  {footer}
                </footer>
              ) : null}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
