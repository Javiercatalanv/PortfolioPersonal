import type { ReactNode } from 'react';

import { Reveal } from '@/components/ui/Reveal';
import { cn } from '@/lib/cn';

/**
 * Shared section frame. One shell keeps vertical rhythm, heading levels and the
 * position of section actions identical everywhere — things that look the same
 * behave the same, and live in the same place.
 *
 * Spacing is in rem so the layout scales with the reader's text-size setting
 * instead of breaking against it.
 */
export function Section({
  id,
  eyebrow,
  title,
  lede,
  actions,
  children,
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  lede?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-heading`} className={cn('scroll-mt-24 py-14 sm:py-20', className)}>
      <div className="shell">
        <Reveal className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex max-w-prose flex-col gap-2.5">
            <p className="label-caps">{eyebrow}</p>
            <h2 id={`${id}-heading`} className="text-title1 sm:text-large">
              {title}
            </h2>
            {lede ? <p className="text-callout text-ink-secondary">{lede}</p> : null}
          </div>
          {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
        </Reveal>

        <div className="mt-9">{children}</div>
      </div>
    </section>
  );
}
