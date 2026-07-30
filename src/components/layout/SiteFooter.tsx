'use client';

import { AddItemButton } from '@/components/editor/AddItemButton';
import { EditableItem } from '@/components/editor/EditableItem';
import { useContent } from '@/state/ContentProvider';
import { useEditMode } from '@/state/EditModeProvider';

export function SiteFooter() {
  const { content } = useContent();
  const { editing } = useEditMode();
  const { identity, socials } = content;
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line/60 py-10">
      <div className="shell flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-subhead font-semibold text-ink">{identity.name}</p>
          <p className="mt-1 text-footnote text-ink-secondary">
            © {year} · {identity.location || 'Chile'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {socials.map((social, index) => (
            <EditableItem
              key={social.id}
              collection="socials"
              id={social.id}
              index={index}
              total={socials.length}
              align="inline"
              className="rounded-capsule"
            >
              <a
                href={social.href}
                target={social.href.startsWith('http') ? '_blank' : undefined}
                rel={social.href.startsWith('http') ? 'noreferrer noopener' : undefined}
                className="press flex min-h-11 items-center rounded-capsule px-3 text-subhead text-ink-secondary hover:bg-ink/8 hover:text-ink"
              >
                {social.label}
              </a>
            </EditableItem>
          ))}
          {editing ? <AddItemButton collection="socials" variant="plain" /> : null}
        </div>
      </div>
    </footer>
  );
}
