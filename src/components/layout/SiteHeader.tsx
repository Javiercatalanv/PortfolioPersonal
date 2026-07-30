'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { List, Moon, Sun } from 'lucide-react';

import { AddItemButton } from '@/components/editor/AddItemButton';
import { EditableItem } from '@/components/editor/EditableItem';
import { IconButton } from '@/components/ui/IconButton';
import { Sheet } from '@/components/ui/Sheet';
import { useActiveSection } from '@/hooks/useActiveSection';
import { usePreferences } from '@/hooks/usePreferences';
import { useScrollEdge } from '@/hooks/useScrollEdge';
import { cn } from '@/lib/cn';
import { springUI } from '@/lib/motion';
import { useContent } from '@/state/ContentProvider';
import { useEditMode } from '@/state/EditModeProvider';
import { useTheme } from '@/state/ThemeProvider';

/**
 * Floating translucent chrome with content scrolling underneath, rather than an
 * opaque bar that consumes a fixed strip of the page.
 *
 * There is no permanent divider: the scroll edge effect fades in only once
 * content is actually behind the header, which is the only time separation is
 * needed.
 */
export function SiteHeader({ sections }: { sections: { id: string; label: string }[] }) {
  const { content } = useContent();
  const { editing } = useEditMode();
  const { theme, toggle } = useTheme();
  const { reducedMotion } = usePreferences();
  const edge = useScrollEdge();
  const active = useActiveSection(sections.map((section) => section.id));
  const [menuOpen, setMenuOpen] = useState(false);

  const { nav, identity } = content;

  return (
    <header
      className="scroll-edge material sticky top-0 z-header border-t-0"
      style={{ '--scroll-edge-opacity': edge } as React.CSSProperties}
    >
      <div className="shell flex h-[var(--header-height)] items-center justify-between gap-3">
        <a href="#top" className="press flex min-h-11 items-center gap-2 rounded-md pr-2">
          <span className="on-material text-subhead font-semibold">{identity.name}</span>
          <span className="hidden max-w-[18rem] truncate text-caption text-ink-tertiary lg:inline">
            {identity.role}
          </span>
        </a>

        <div className="flex items-center gap-1">
          <nav aria-label="Sections" className="hidden md:block">
            <ul className={cn('flex items-center', editing && 'gap-2')}>
              {nav.map((item, index) => {
                const current = active !== null && item.href === `#${active}`;
                const link = (
                  <a
                    href={item.href}
                    aria-current={current ? 'true' : undefined}
                    className={cn(
                      'press relative flex min-h-11 items-center rounded-capsule px-3 text-subhead',
                      current ? 'text-ink' : 'text-ink-secondary hover:text-ink',
                    )}
                  >
                    {current ? (
                      <motion.span
                        aria-hidden
                        layoutId="nav-current"
                        transition={reducedMotion ? { duration: 0 } : springUI}
                        className="absolute inset-0 rounded-capsule bg-ink/8"
                      />
                    ) : null}
                    <span className="relative">{item.label}</span>
                  </a>
                );

                return (
                  <li key={item.id}>
                    {editing ? (
                      <EditableItem
                        collection="nav"
                        id={item.id}
                        index={index}
                        total={nav.length}
                        align="inline"
                        className="flex flex-col items-center gap-1 rounded-md p-1"
                      >
                        {link}
                      </EditableItem>
                    ) : (
                      link
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>

          {editing ? <AddItemButton collection="nav" variant="plain" /> : null}

          <IconButton
            label={theme === 'dark' ? 'Switch to light appearance' : 'Switch to dark appearance'}
            icon={theme === 'dark' ? <Sun /> : <Moon />}
            onClick={toggle}
          />

          <IconButton
            label="Open sections"
            icon={<List />}
            onClick={() => setMenuOpen(true)}
            className="md:hidden"
          />
        </div>
      </div>

      {/* On touch sizes the menu is a sheet: same surface, same gesture, same
          way out as every other modal task on the site. */}
      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Sections" size="sm">
        <ul className="flex flex-col pt-1">
          {nav.map((item) => (
            <li key={item.id}>
              <a
                href={item.href}
                onClick={() => setMenuOpen(false)}
                className="press flex min-h-12 items-center rounded-md px-2 text-body text-ink hover:bg-ink/8"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
        {editing ? (
          <div className="pt-3">
            <AddItemButton collection="nav" />
          </div>
        ) : null}
      </Sheet>
    </header>
  );
}
