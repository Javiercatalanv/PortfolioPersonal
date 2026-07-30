import type { ReactNode } from 'react';

import { cn } from '@/lib/cn';

/**
 * Shared row for anything with a date range. Education and experience both use
 * it, so the two sections stay visually identical — proximity and repetition are
 * what tell a reader these are the same kind of thing.
 */
export function TimelineEntry({
  period,
  title,
  subtitle,
  location,
  detail,
  badge,
  highlights,
  last = false,
}: {
  period: string;
  title: string;
  subtitle: string;
  location?: string;
  detail?: string;
  badge?: ReactNode;
  highlights?: string[];
  last?: boolean;
}) {
  return (
    <div className={cn('grid gap-x-8 gap-y-3 py-6 sm:grid-cols-[9.5rem_1fr]', !last && 'border-b border-line/50')}>
      <div className="flex flex-col gap-2">
        <p className="tabular font-mono text-caption text-ink-tertiary">{period}</p>
        {badge}
      </div>

      <div className="min-w-0">
        <h3 className="text-title3 font-semibold">{title}</h3>
        <p className="mt-0.5 text-subhead text-accent">{subtitle}</p>
        {location ? <p className="mt-0.5 text-footnote text-ink-tertiary">{location}</p> : null}
        {detail ? <p className="mt-3 max-w-prose text-subhead leading-relaxed text-ink-secondary">{detail}</p> : null}

        {highlights && highlights.length > 0 ? (
          <ul className="mt-3.5 flex flex-col gap-2">
            {highlights.map((highlight, index) => (
              <li key={`${highlight}-${index}`} className="flex gap-3 text-subhead text-ink-secondary">
                <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-capsule bg-accent" />
                <span className="max-w-prose">{highlight}</span>
              </li>
            ))}
          </ul>
        ) : null}
      </div>
    </div>
  );
}
