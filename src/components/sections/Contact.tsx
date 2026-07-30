'use client';

import { ArrowUpRight, Copy, Mail } from 'lucide-react';

import { AddItemButton } from '@/components/editor/AddItemButton';
import { EditSingletonButton } from '@/components/editor/EditSingletonButton';
import { EditableItem } from '@/components/editor/EditableItem';
import { Section } from '@/components/layout/Section';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { Reveal } from '@/components/ui/Reveal';
import { useResumeHref } from '@/hooks/useCv';
import { useContent } from '@/state/ContentProvider';
import { useToast } from '@/state/ToastProvider';

export function Contact() {
  const { content } = useContent();
  const { notify } = useToast();
  const { contact, identity, socials } = content;
  const resumeHref = useResumeHref(identity.resumeUrl);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(identity.email);
      notify('Email address copied.');
    } catch {
      notify('Copy failed — select the address and copy it manually.', { tone: 'error' });
    }
  };

  return (
    <Section
      id="contact"
      eyebrow="Contact"
      title={contact.heading}
      lede={contact.blurb}
      actions={
        <>
          <EditSingletonButton section="contact" />
          <AddItemButton collection="socials" />
        </>
      }
    >
      <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <Reveal className="flex flex-col gap-6">
          <a
            href={`mailto:${identity.email}`} className="group inline-flex max-w-full items-center gap-3 text-title2 font-semibold tracking-tight text-ink transition-colors duration-200 ease-apple-out hover:text-accent sm:text-title1"
          >
            <Mail aria-hidden className="size-6 shrink-0 text-accent" />
            <span className="min-w-0 break-all">{identity.email}</span>
          </a>

          <div className="flex flex-wrap gap-3">
            <Button variant="tinted" size="sm" icon={<Copy className="size-4" />} onClick={copyEmail}>
              Copy address
            </Button>
            {resumeHref ? (
              <Button
                variant="plain"
                size="sm"
                onClick={() => window.open(resumeHref, '_blank', 'noopener')}
              >
                Open CV
              </Button>
            ) : null}
          </div>

          {contact.closingNote ? <p className="text-subhead text-ink-tertiary">{contact.closingNote}</p> : null}
        </Reveal>

        <Reveal delay={80} className="lg:border-l lg:border-line/50 lg:pl-10">
          <h3 className="label-caps">Elsewhere</h3>

          {socials.length === 0 ? (
            <div className="mt-4">
              <EmptyState
                title="No links yet"
                description="Add the two or three places you actually keep up to date."
                action={<AddItemButton collection="socials" hideWhenReadOnly={false} />}
              />
            </div>
          ) : (
            <ul className="mt-4 flex flex-col">
              {socials.map((social, index) => (
                <li key={social.id} className="border-b border-line/50">
                  <EditableItem
                    collection="socials"
                    id={social.id}
                    index={index}
                    total={socials.length}
                  >
                    <a
                      href={social.href}
                      target={social.href.startsWith('http') ? '_blank' : undefined}
                      rel={social.href.startsWith('http') ? 'noreferrer noopener' : undefined} className="group flex min-h-11 items-center justify-between gap-4 py-3 transition-colors duration-150"
                    >
                      <span className="flex min-w-0 flex-col">
                        <span className="text-subhead text-ink group-hover:text-accent">{social.label}</span>
                        <span className="truncate text-caption text-ink-tertiary">{social.handle}</span>
                      </span>
                      <ArrowUpRight
                        aria-hidden className="size-4 shrink-0 text-ink-tertiary transition-colors duration-150 group-hover:text-accent"
                      />
                    </a>
                  </EditableItem>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </div>
    </Section>
  );
}
