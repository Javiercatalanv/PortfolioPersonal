'use client';

import { AddItemButton } from '@/components/editor/AddItemButton';
import { EditSingletonButton } from '@/components/editor/EditSingletonButton';
import { EditableItem } from '@/components/editor/EditableItem';
import { Section } from '@/components/layout/Section';
import { EmptyState } from '@/components/ui/EmptyState';
import { Reveal } from '@/components/ui/Reveal';
import { useContent } from '@/state/ContentProvider';

export function About() {
  const { content } = useContent();
  const { about, facts, identity } = content;

  return (
    <Section
      id="about"
      eyebrow="Personal information"
      title={about.heading}
      lede={about.lede}
      actions={
        <>
          <EditSingletonButton section="about" />
          <EditSingletonButton section="identity" />
          <AddItemButton collection="facts" />
        </>
      }
    >
      <div className="grid gap-12 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <Reveal>
          <p className="max-w-prose text-callout leading-relaxed text-ink-secondary">{about.body}</p>
        </Reveal>

        <Reveal delay={80} className="lg:border-l lg:border-line/50 lg:pl-10">
          <h3 className="label-caps">At a glance</h3>

          {facts.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No facts yet"
                description="Add a few short lines — location, languages, focus — so a reader can place you in five seconds."
                action={<AddItemButton collection="facts" hideWhenReadOnly={false} />}
              />
            </div>
          ) : (
            <dl className="mt-4 flex flex-col">
              {facts.map((fact, index) => (
                <EditableItem
                  key={fact.id}
                  collection="facts"
                  id={fact.id}
                  index={index}
                  total={facts.length}
                >
                  <div className="grid gap-1 border-b border-line/50 py-3 sm:grid-cols-[7.5rem_1fr] sm:gap-4">
                    <dt className="font-mono text-caption uppercase tracking-[0.12em] text-ink-tertiary">{fact.label}</dt>
                    <dd className="text-subhead text-ink">{fact.value}</dd>
                  </div>
                </EditableItem>
              ))}

              {/* Contact details are part of personal information, edited as one block. */}
              <div className="grid gap-1 border-b border-line/50 py-3 sm:grid-cols-[7.5rem_1fr] sm:gap-4">
                <dt className="font-mono text-caption uppercase tracking-[0.12em] text-ink-tertiary">Email</dt>
                <dd className="text-subhead">
                  <a
                    href={`mailto:${identity.email}`} className="text-accent underline decoration-accent/40 underline-offset-4 transition-colors duration-150 hover:decoration-accent"
                  >
                    {identity.email}
                  </a>
                </dd>
              </div>

              {identity.phone ? (
                <div className="grid gap-1 border-b border-line/50 py-3 sm:grid-cols-[7.5rem_1fr] sm:gap-4">
                  <dt className="font-mono text-caption uppercase tracking-[0.12em] text-ink-tertiary">Phone</dt>
                  <dd className="text-subhead text-ink">{identity.phone}</dd>
                </div>
              ) : null}
            </dl>
          )}
        </Reveal>
      </div>
    </Section>
  );
}
