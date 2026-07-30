'use client';

import { useId, useState } from 'react';
import { Plus, X } from 'lucide-react';

import type { FieldDef } from '@/content/collections';
import { cn } from '@/lib/cn';
import { Button } from './Button';
import { IconButton } from './IconButton';

const control =
  'w-full rounded-md bg-ink/[0.06] px-3.5 py-3 text-body text-ink placeholder:text-ink-tertiary outline-none transition-colors duration-150 focus:bg-ink/[0.1]';

/**
 * One field, rendered from its definition.
 *
 * Validation is inline: it runs when the field loses focus, so a mistake is
 * caught next to the thing that caused it rather than reported in a summary
 * after submit. Labels are always visible and helper text is persistent — a
 * placeholder that vanishes the moment you type is not a label.
 */
export function Field({
  field,
  value,
  error,
  onChange,
  onBlur,
}: {
  field: FieldDef;
  value: unknown;
  error?: string;
  onChange: (value: unknown) => void;
  onBlur?: () => void;
}) {
  const id = useId();
  const helperId = `${id}-helper`;
  const errorId = `${id}-error`;
  const describedBy = [field.helper ? helperId : null, error ? errorId : null].filter(Boolean).join(' ');
  const invalid = Boolean(error);

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-footnote font-medium text-ink">
        {field.label}
        {field.required ? (
          <>
            <span aria-hidden className="ml-1 text-accent">
              *
            </span>
            <span className="sr-only"> (required)</span>
          </>
        ) : null}
      </label>

      {field.type === 'textarea' ? (
        <textarea
          id={id}
          rows={4}
          value={String(value ?? '')}
          placeholder={field.placeholder}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy || undefined}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className={cn(control, 'resize-y', invalid && 'ring-2 ring-danger/70')}
        />
      ) : field.type === 'select' ? (
        <select
          id={id}
          value={String(value ?? '')}
          aria-describedby={describedBy || undefined}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className={cn(control, 'cursor-pointer', invalid && 'ring-2 ring-danger/70')}
        >
          {(field.options ?? []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : field.type === 'switch' ? (
        <Switch id={id} checked={Boolean(value)} describedBy={describedBy} onChange={onChange} />
      ) : field.type === 'list' ? (
        <ListField
          id={id}
          noun={field.itemNoun ?? 'item'}
          values={Array.isArray(value) ? (value as string[]) : []}
          describedBy={describedBy || undefined}
          onChange={onChange}
        />
      ) : (
        <input
          id={id}
          type={field.type === 'email' ? 'email' : field.type === 'url' ? 'url' : 'text'}
          value={String(value ?? '')}
          placeholder={field.placeholder}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy || undefined}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className={cn(control, invalid && 'ring-2 ring-danger/70')}
        />
      )}

      {field.helper ? (
        <p id={helperId} className="text-caption text-ink-tertiary">
          {field.helper}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} className="text-caption font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}

/** Platform-style toggle: the knob travels, so the change reads as motion. */
function Switch({
  id,
  checked,
  describedBy,
  onChange,
}: {
  id: string;
  checked: boolean;
  describedBy?: string;
  onChange: (value: boolean) => void;
}) {
  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-describedby={describedBy}
      onClick={() => onChange(!checked)}
      className={cn(
        'press relative inline-flex h-8 w-[3.25rem] shrink-0 cursor-pointer items-center rounded-capsule px-0.5 transition-colors duration-200',
        checked ? 'bg-success' : 'bg-ink/20',
      )}
    >
      <span
        aria-hidden
        className={cn(
          'size-7 rounded-capsule bg-white shadow-chip transition-transform duration-200 ease-apple-out',
          checked ? 'translate-x-[1.3rem]' : 'translate-x-0',
        )}
      />
    </button>
  );
}

/** Repeatable values: skills, stack entries, role highlights. */
function ListField({
  id,
  noun,
  values,
  describedBy,
  onChange,
}: {
  id: string;
  noun: string;
  values: string[];
  describedBy?: string;
  onChange: (values: string[]) => void;
}) {
  const [entry, setEntry] = useState('');

  const add = () => {
    const trimmed = entry.trim();
    if (!trimmed) return;
    onChange([...values, trimmed]);
    setEntry('');
  };

  return (
    <div className="flex flex-col gap-2.5">
      {values.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {values.map((item, index) => (
            <li
              key={`${item}-${index}`}
              className="inline-flex items-center gap-0.5 rounded-capsule bg-ink/8 py-1 pl-3 pr-1 text-subhead text-ink"
            >
              {item}
              <IconButton
                label={`Remove ${item}`}
                tone="danger"
                icon={<X />}
                onClick={() => onChange(values.filter((_, position) => position !== index))}
                className="size-6 [&>span>svg]:size-3.5"
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-caption text-ink-tertiary">No {noun}s yet.</p>
      )}

      <div className="flex gap-2">
        <input
          id={id}
          type="text"
          value={entry}
          placeholder={`Add a ${noun}`}
          aria-describedby={describedBy}
          onChange={(event) => setEntry(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault();
              add();
            }
          }}
          className={control}
        />
        <Button variant="tinted" size="sm" onClick={add} disabled={entry.trim() === ''} icon={<Plus className="size-4" />}>
          Add
        </Button>
      </div>
    </div>
  );
}
