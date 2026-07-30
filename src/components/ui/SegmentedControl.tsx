'use client';

import { useId, useRef } from 'react';
import { motion } from 'motion/react';

import { usePreferences } from '@/hooks/usePreferences';
import { cn } from '@/lib/cn';
import { springUI } from '@/lib/motion';

export type Segment = { value: string; label: string; count?: number };

/**
 * Segmented control. The selection is a single pill that travels between
 * options with a critically damped spring — the movement is what tells you the
 * selection moved, rather than two independent colour changes.
 *
 * Arrow keys move the selection, matching the platform behaviour for a radio
 * group, and the pill is a layout animation so it starts from wherever it
 * currently is if you click twice quickly.
 */
export function SegmentedControl({
  segments,
  value,
  onChange,
  label,
}: {
  segments: Segment[];
  value: string;
  onChange: (value: string) => void;
  label: string;
}) {
  const groupId = useId();
  const { reducedMotion } = usePreferences();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  if (segments.length <= 1) return null;

  const focusAt = (index: number) => {
    const next = (index + segments.length) % segments.length;
    refs.current[next]?.focus();
    onChange(segments[next].value);
  };

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex max-w-full flex-wrap gap-1 rounded-capsule bg-ink/8 p-1"
      onKeyDown={(event) => {
        const index = segments.findIndex((segment) => segment.value === value);
        if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
          event.preventDefault();
          focusAt(index + 1);
        } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
          event.preventDefault();
          focusAt(index - 1);
        }
      }}
    >
      {segments.map((segment, index) => {
        const selected = segment.value === value;
        return (
          <button
            key={segment.value}
            ref={(node) => {
              refs.current[index] = node;
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(segment.value)}
            className={cn(
              'press relative inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-capsule px-4 text-subhead',
              selected ? 'text-ink' : 'text-ink-secondary hover:text-ink',
            )}
          >
            {selected ? (
              <motion.span
                aria-hidden
                layoutId={`${groupId}-selection`}
                transition={reducedMotion ? { duration: 0 } : springUI}
                className="absolute inset-0 rounded-capsule bg-surface shadow-chip"
              />
            ) : null}
            <span className="relative">{segment.label}</span>
            {typeof segment.count === 'number' ? (
              <span className="tabular relative font-mono text-caption text-ink-tertiary">{segment.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
