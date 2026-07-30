'use client';

import { useRef, useState } from 'react';
import { Pencil } from 'lucide-react';

import { IconButton } from '@/components/ui/IconButton';
import { singletons } from '@/content/collections';
import type { SingletonKey } from '@/content/types';
import { useContent } from '@/state/ContentProvider';
import { useEditMode } from '@/state/EditModeProvider';
import { useToast } from '@/state/ToastProvider';
import { EntityForm } from './EntityForm';

/** Opens the form for a single, non-repeating block: hero, about, contact, identity. */
export function EditSingletonButton({ section }: { section: SingletonKey }) {
  const { editing } = useEditMode();
  const { content, updateSingleton } = useContent();
  const { notify } = useToast();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  const definition = singletons[section];
  if (!editing) return null;

  return (
    <>
      <IconButton
        ref={trigger}
        label={`Edit ${definition.label.toLowerCase()}`}
        tone="accent"
        icon={<Pencil />}
        onClick={() => setOpen(true)}
      />

      <EntityForm
        open={open}
        originRef={trigger}
        title={`Edit ${definition.label.toLowerCase()}`}
        fields={definition.fields}
        initialValues={content[section] as unknown as Record<string, unknown>}
        onClose={() => setOpen(false)}
        onSubmit={(values) => {
          updateSingleton(section, values);
          setOpen(false);
          notify(`${definition.label} updated.`);
        }}
      />
    </>
  );
}
