'use client';

import { CircleAlert, Cloud, CloudUpload, RotateCcw } from 'lucide-react';

import { cn } from '@/lib/cn';
import { useContent } from '@/state/ContentProvider';

/**
 * Ongoing status, not a completion message. Saving happens continuously in the
 * background, so the interface says where it is up to rather than staying silent
 * and hoping.
 */
export function SaveStatus({ className }: { className?: string }) {
  const { saveState, saveError, saveNow } = useContent();

  if (saveState === 'idle') return null;

  if (saveState === 'error') {
    return (
      <div className={cn('flex items-start gap-2 text-caption text-danger', className)}>
        <CircleAlert aria-hidden className="mt-px size-3.5 shrink-0" />
        <span className="flex-1">
          {saveError ?? 'Save failed.'} Your changes are kept in this browser.{' '}
          <button
            type="button"
            onClick={() => void saveNow()}
            className="inline-flex items-center gap-1 font-semibold underline underline-offset-2"
          >
            <RotateCcw aria-hidden className="size-3" />
            Retry
          </button>
        </span>
      </div>
    );
  }

  return (
    <p className={cn('flex items-center gap-1.5 text-caption text-ink-tertiary', className)}>
      {saveState === 'saving' ? (
        <>
          <CloudUpload aria-hidden className="size-3.5 animate-pulse" />
          Saving…
        </>
      ) : (
        <>
          <Cloud aria-hidden className="size-3.5" />
          Saved
        </>
      )}
    </p>
  );
}
