'use client';

import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronUp, Pencil, Trash2 } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Sheet } from '@/components/ui/Sheet';
import { collectionOrder, collections, singletons } from '@/content/collections';
import type { CollectionKey, SingletonKey } from '@/content/types';
import { usePreferences } from '@/hooks/usePreferences';
import { cn } from '@/lib/cn';
import { crossFade, springUI } from '@/lib/motion';
import { useContent } from '@/state/ContentProvider';
import { useToast } from '@/state/ToastProvider';
import { AddItemButton } from './AddItemButton';
import { CvManager } from './CvManager';
import { EntityForm } from './EntityForm';

type Target =
  | { kind: 'singleton'; key: SingletonKey }
  | { kind: 'collection'; key: CollectionKey }
  | { kind: 'cv'; key: 'cv' };

const singletonOrder: SingletonKey[] = ['identity', 'hero', 'about', 'contact'];

/**
 * Bulk editing without scrolling the page. Answers the four wayfinding questions
 * on its own: the sidebar says where you are and where you can go, the list says
 * what is there, and the way out is always in the same corner.
 */
export function StudioPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { content } = useContent();
  const [target, setTarget] = useState<Target>({ kind: 'collection', key: 'projects' });

  const entries = useMemo(
    () => [
      ...singletonOrder.map((key) => ({
        kind: 'singleton' as const,
        key,
        label: singletons[key].label,
        count: null as number | null,
      })),
      ...collectionOrder.map((key) => ({
        kind: 'collection' as const,
        key,
        label: collections[key].label,
        count: (content[key] as unknown[]).length,
      })),
      { kind: 'cv' as const, key: 'cv', label: 'CV attachment', count: null as number | null },
    ],
    [content],
  );

  return (
    <Sheet
      open={open}
      onClose={onClose}
      size="lg"
      title="Manage content"
      description="Every section in one place. Changes save to this browser as you make them."
    >
      <div className="grid gap-6 pt-1 sm:grid-cols-[12.5rem_1fr]">
        <nav
          aria-label="Content sections"
          className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1 sm:mx-0 sm:flex-col sm:overflow-visible sm:px-0"
        >
          {entries.map((entry) => {
            const active = target.kind === entry.kind && target.key === entry.key;
            return (
              <button
                key={`${entry.kind}-${entry.key}`}
                type="button"
                aria-current={active ? 'true' : undefined}
                onClick={() => setTarget({ kind: entry.kind, key: entry.key } as Target)}
                className={cn(
                  'press flex min-h-11 shrink-0 cursor-pointer items-center justify-between gap-3 rounded-md px-3 text-left text-subhead sm:shrink',
                  active ? 'bg-accent text-on-accent' : 'text-ink-secondary hover:bg-ink/8 hover:text-ink',
                )}
              >
                <span className="whitespace-nowrap">{entry.label}</span>
                {entry.count !== null ? (
                  <span
                    className={cn(
                      'tabular font-mono text-caption',
                      active ? 'text-on-accent/75' : 'text-ink-tertiary',
                    )}
                  >
                    {entry.count}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        <div className="min-w-0">
          {target.kind === 'cv' ? (
            <CvManager />
          ) : target.kind === 'singleton' ? (
            <SingletonEditor section={target.key} />
          ) : (
            <CollectionEditor collection={target.key} />
          )}
        </div>
      </div>
    </Sheet>
  );
}

function SingletonEditor({ section }: { section: SingletonKey }) {
  const { content, updateSingleton } = useContent();
  const { notify } = useToast();
  const [open, setOpen] = useState(false);

  const definition = singletons[section];
  const values = content[section] as unknown as Record<string, unknown>;

  return (
    <div className="flex flex-col gap-4">
      <dl className="overflow-hidden rounded-md bg-ink/[0.04]">
        {definition.fields.map((field, index) => {
          const raw = values[field.name];
          const display = typeof raw === 'string' && raw.trim() !== '' ? raw : '—';
          return (
            <div
              key={field.name}
              className={cn(
                'grid gap-1 px-3.5 py-3 sm:grid-cols-[8.5rem_1fr] sm:gap-4',
                index > 0 && 'border-t border-line/50',
              )}
            >
              <dt className="text-caption font-medium text-ink-tertiary">{field.label}</dt>
              <dd className="min-w-0 break-words text-subhead text-ink">{display}</dd>
            </div>
          );
        })}
      </dl>

      <div>
        <Button variant="tinted" size="sm" icon={<Pencil className="size-4" />} onClick={() => setOpen(true)}>
          Edit {definition.label.toLowerCase()}
        </Button>
      </div>

      <EntityForm
        open={open}
        title={`Edit ${definition.label.toLowerCase()}`}
        fields={definition.fields}
        initialValues={values}
        onClose={() => setOpen(false)}
        onSubmit={(next) => {
          updateSingleton(section, next);
          setOpen(false);
          notify(`${definition.label} updated.`);
        }}
      />
    </div>
  );
}

function CollectionEditor({ collection }: { collection: CollectionKey }) {
  const { content, updateItem, removeItem, restoreItem, moveItem } = useContent();
  const { notify } = useToast();
  const { reducedMotion } = usePreferences();
  const [editingId, setEditingId] = useState<string | null>(null);

  const definition = collections[collection];
  const items = content[collection] as Array<Record<string, unknown> & { id: string }>;
  const editingItem = items.find((item) => item.id === editingId) ?? null;
  const titleOf = (item: Record<string, unknown>) => String(item[definition.titleField] ?? 'Untitled');

  const remove = (item: (typeof items)[number], index: number) => {
    const snapshot = { ...item };
    removeItem(collection, item.id);
    notify(`${definition.singular} removed.`, {
      action: { label: 'Undo', onAction: () => restoreItem(collection, snapshot, index) },
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {items.length === 0 ? (
        <EmptyState
          title={`No ${definition.label.toLowerCase()} yet`}
          description={`Add the first ${definition.singular.toLowerCase()} and it appears on the page straight away.`}
          action={<AddItemButton collection={collection} hideWhenReadOnly={false} variant="filled" />}
        />
      ) : (
        <>
          <ul className="flex flex-col gap-1.5">
            <AnimatePresence initial={false}>
              {items.map((item, index) => (
                <motion.li
                  key={item.id}
                  layout={!reducedMotion}
                  initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
                  animate={reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                  exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.97 }}
                  transition={reducedMotion ? crossFade : springUI}
                  className="flex items-center gap-3 rounded-md bg-ink/[0.05] py-1.5 pl-3.5 pr-1.5"
                >
                  <span className="tabular font-mono text-caption text-ink-tertiary">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-subhead text-ink">{titleOf(item)}</span>
                  <div className="flex items-center gap-0.5">
                    <IconButton
                      label={`Edit ${titleOf(item)}`}
                      tone="accent"
                      icon={<Pencil />}
                      onClick={() => setEditingId(item.id)}
                    />
                    <IconButton
                      label={`Move ${titleOf(item)} up`}
                      icon={<ChevronUp />}
                      disabled={index === 0}
                      onClick={() => moveItem(collection, item.id, -1)}
                    />
                    <IconButton
                      label={`Move ${titleOf(item)} down`}
                      icon={<ChevronDown />}
                      disabled={index === items.length - 1}
                      onClick={() => moveItem(collection, item.id, 1)}
                    />
                    <IconButton
                      label={`Remove ${titleOf(item)}`}
                      tone="danger"
                      icon={<Trash2 />}
                      onClick={() => remove(item, index)}
                    />
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <div>
            <AddItemButton collection={collection} hideWhenReadOnly={false} />
          </div>
        </>
      )}

      {editingItem ? (
        <EntityForm
          open
          title={`Edit ${definition.singular.toLowerCase()}`}
          description={titleOf(editingItem)}
          fields={definition.fields}
          initialValues={editingItem}
          onClose={() => setEditingId(null)}
          onSubmit={(values) => {
            updateItem(collection, editingItem.id, values);
            setEditingId(null);
            notify(`${definition.singular} updated.`);
          }}
        />
      ) : null}
    </div>
  );
}
