'use client';

import { useRef, useState } from 'react';
import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/Button';
import { collections } from '@/content/collections';
import type { CollectionKey } from '@/content/types';
import { useContent } from '@/state/ContentProvider';
import { useEditMode } from '@/state/EditModeProvider';
import { useToast } from '@/state/ToastProvider';
import { EntityForm } from './EntityForm';

/**
 * Adds an item to any collection. Rendered inside each section so new content
 * appears where it will live — the control sits next to the thing it affects.
 */
export function AddItemButton({
  collection,
  variant = 'tinted',
  hideWhenReadOnly = true,
  className,
}: {
  collection: CollectionKey;
  variant?: 'filled' | 'tinted' | 'plain';
  hideWhenReadOnly?: boolean;
  className?: string;
}) {
  const { editing } = useEditMode();
  const { addItem } = useContent();
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  const definition = collections[collection];
  if (hideWhenReadOnly && !editing) return null;

  return (
    <>
      <Button
        ref={trigger}
        variant={variant}
        size="sm"
        icon={<Plus className="size-4" />}
        onClick={() => setOpen(true)}
        className={className}
      >
        Add {definition.singular.toLowerCase()}
      </Button>

      <EntityForm
        open={open}
        originRef={trigger}
        title={`Add ${definition.singular.toLowerCase()}`}
        fields={definition.fields}
        initialValues={definition.blank()}
        submitLabel={`Add ${definition.singular.toLowerCase()}`}
        onClose={() => setOpen(false)}
        onSubmit={(values) => {
          addItem(collection, values);
          setOpen(false);
          notify(`${definition.singular} added.`);
        }}
      />
    </>
  );
}
