'use client';

import { useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ChevronDown, ChevronUp, Pencil, Trash2 } from 'lucide-react';

import { IconButton } from '@/components/ui/IconButton';
import { usePreferences } from '@/hooks/usePreferences';
import { collections } from '@/content/collections';
import type { CollectionKey } from '@/content/types';
import { cn } from '@/lib/cn';
import { crossFade, springUI } from '@/lib/motion';
import { useContent } from '@/state/ContentProvider';
import { useEditMode } from '@/state/EditModeProvider';
import { useToast } from '@/state/ToastProvider';
import { EntityForm } from './EntityForm';

/**
 * Wraps a rendered item and attaches the four actions every collection
 * supports: edit, move up, move down, remove.
 *
 * Removal is not gated behind a confirmation dialog. A local content edit is
 * completely reversible, so the honest pattern is to act immediately and offer
 * undo — a dialog in front of a recoverable action just teaches people to click
 * through dialogs. Confirmation is reserved for the one genuinely irreversible
 * action in the app, discarding all local changes.
 */
export function EditableItem({
  collection,
  id,
  index,
  total,
  children,
  className,
  align = 'top-right',
}: {
  collection: CollectionKey;
  id: string;
  index: number;
  total: number;
  children: ReactNode;
  className?: string;
  align?: 'top-right' | 'inline';
}) {
  const { editing } = useEditMode();
  const { content, updateItem, removeItem, restoreItem, moveItem } = useContent();
  const { notify } = useToast();
  const { reducedMotion } = usePreferences();
  const [formOpen, setFormOpen] = useState(false);
  const editTrigger = useRef<HTMLButtonElement>(null);

  const definition = collections[collection];
  const list = content[collection] as Array<Record<string, unknown> & { id: string }>;
  const item = list.find((entry) => entry.id === id);

  if (!item) return null;

  const itemLabel = String(item[definition.titleField] ?? definition.singular);

  const remove = () => {
    const position = list.findIndex((entry) => entry.id === id);
    const snapshot = { ...item };
    removeItem(collection, id);
    notify(`${definition.singular} removed.`, {
      action: { label: 'Undo', onAction: () => restoreItem(collection, snapshot, position) },
    });
  };

  return (
    <div
      className={cn(
        'relative',
        editing && 'rounded-lg outline outline-2 -outline-offset-2 outline-accent/35',
        className,
      )}
    >
      <AnimatePresence>
        {editing ? (
          <motion.div
            role="group"
            aria-label={`Actions for ${itemLabel}`}
            initial={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            animate={reducedMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={reducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.94 }}
            transition={reducedMotion ? crossFade : springUI}
            style={{ transformOrigin: 'top right' }}
            className={cn(
              'material flex items-center gap-0.5 rounded-capsule p-1 shadow-raised',
              align === 'top-right' && 'absolute right-2.5 top-2.5 z-10',
            )}
          >
            <IconButton
              ref={editTrigger}
              label={`Edit ${itemLabel}`}
              tone="accent"
              icon={<Pencil />}
              onClick={() => setFormOpen(true)}
            />
            <IconButton
              label={`Move ${itemLabel} up`}
              icon={<ChevronUp />}
              disabled={index === 0}
              onClick={() => moveItem(collection, id, -1)}
            />
            <IconButton
              label={`Move ${itemLabel} down`}
              icon={<ChevronDown />}
              disabled={index === total - 1}
              onClick={() => moveItem(collection, id, 1)}
            />
            <IconButton label={`Remove ${itemLabel}`} tone="danger" icon={<Trash2 />} onClick={remove} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {children}

      <EntityForm
        open={formOpen}
        originRef={editTrigger}
        title={`Edit ${definition.singular.toLowerCase()}`}
        description={itemLabel}
        fields={definition.fields}
        initialValues={item}
        onClose={() => setFormOpen(false)}
        onSubmit={(values) => {
          updateItem(collection, id, values);
          setFormOpen(false);
          notify(`${definition.singular} updated.`);
        }}
      />
    </div>
  );
}
