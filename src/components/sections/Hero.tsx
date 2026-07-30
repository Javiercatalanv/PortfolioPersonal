'use client';

import { ArrowDown, ArrowUpRight, FileText } from 'lucide-react';

import { EditSingletonButton } from '@/components/editor/EditSingletonButton';
import { Reveal } from '@/components/ui/Reveal';
import { useResumeHref } from '@/hooks/useCv';
import { useContent } from '@/state/ContentProvider';
import { useEditMode } from '@/state/EditModeProvider';

export function Hero() {
  const { content } = useContent();
  const { editing } = useEditMode();
  const { hero, identity } = content;
  const resumeHref = useResumeHref(identity.resumeUrl);

  return (
    <section id="top" aria-labelledby="hero-heading" className="pb-14 pt-12 sm:pb-20 sm:pt-16">
      <div className="shell">
        <div className="flex items-start justify-between gap-4">
          <Reveal className="max-w-3xl">
            <p className="label-caps">{hero.eyebrow}</p>

            {/* Tracking tightens as the size grows — the display step is set at
                -0.032em, body copy sits at 0. */}
            <h1 id="hero-heading" className="mt-4 text-large font-bold sm:text-display">
              {identity.name}
            </h1>
            <p className="mt-3 text-callout font-medium text-accent">{identity.role}</p>

            <p className="mt-7 max-w-prose text-title3 font-medium text-ink">{hero.headline}</p>
            <p className="mt-4 max-w-prose text-callout text-ink-secondary">{hero.intro}</p>
          </Reveal>

          {editing ? (
            <div className="pt-1">
              <EditSingletonButton section="hero" />
            </div>
          ) : null}
        </div>

        <Reveal delay={90} className="mt-9 flex flex-wrap items-center gap-2">
          <a
            href={hero.primaryCtaHref}
            className="press inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-capsule bg-accent px-5 text-body font-medium text-on-accent hover:bg-accent-pressed"
          >
            {hero.primaryCtaLabel}
            <ArrowDown aria-hidden className="size-4" />
          </a>

          <a
            href={hero.secondaryCtaHref}
            className="press inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-capsule bg-accent/12 px-5 text-body font-medium text-accent hover:bg-accent/20"
          >
            {hero.secondaryCtaLabel}
            <ArrowUpRight aria-hidden className="size-4" />
          </a>

          {resumeHref ? (
            <a
              href={resumeHref}
              className="press inline-flex min-h-12 cursor-pointer items-center gap-2 rounded-capsule px-4 text-body text-ink-secondary hover:bg-ink/8 hover:text-ink"
            >
              <FileText aria-hidden className="size-4" />
              CV
            </a>
          ) : null}
        </Reveal>

        {identity.availability ? (
          <Reveal delay={160} className="mt-8">
            <p className="inline-flex items-center gap-2.5 rounded-capsule bg-success/14 px-3 py-2 text-footnote font-medium text-ink">
              <span aria-hidden className="size-2 rounded-capsule bg-success" />
              {identity.availability}
            </p>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}
