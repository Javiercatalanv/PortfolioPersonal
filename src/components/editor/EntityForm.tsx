'use client';

import { useCallback, useEffect, useState } from 'react';

import { Button } from '@/components/ui/Button';
import { Field } from '@/components/ui/Field';
import { Sheet } from '@/components/ui/Sheet';
import type { FieldDef } from '@/content/collections';
import { hasErrors, validateFields, type FieldErrors } from '@/lib/validate';

/**
 * One form for every entity on the site. Fields, labels, helper text and
 * validation all come from the field definitions, so a new content type needs no
 * new form code.
 *
 * Validation runs per field as focus leaves it, then once more on submit as a
 * backstop. Nothing is validated while the person is still typing.
 */
export function EntityForm({
  open,
  title,
  description,
  fields,
  initialValues,
  submitLabel = 'Save',
  onSubmit,
  onClose,
  originRef,
}: {
  open: boolean;
  title: string;
  description?: string;
  fields: FieldDef[];
  initialValues: Record<string, unknown>;
  submitLabel?: string;
  onSubmit: (values: Record<string, unknown>) => void;
  onClose: () => void;
  originRef?: React.RefObject<HTMLElement | null>;
}) {
  const [values, setValues] = useState<Record<string, unknown>>(initialValues);
  const [errors, setErrors] = useState<FieldErrors>({});

  useEffect(() => {
    if (open) {
      setValues(initialValues);
      setErrors({});
    }
  }, [open, initialValues]);

  const setValue = (name: string, value: unknown) => {
    setValues((current) => ({ ...current, [name]: value }));
    // Clear a resolved error as soon as it is resolved; do not add new ones yet.
    setErrors((current) => {
      if (!current[name]) return current;
      const next = { ...current };
      delete next[name];
      return next;
    });
  };

  /** Validate a single field as focus leaves it. */
  const validateOne = useCallback(
    (field: FieldDef) => {
      const result = validateFields([field], values);
      setErrors((current) => {
        const next = { ...current };
        if (result[field.name]) next[field.name] = result[field.name];
        else delete next[field.name];
        return next;
      });
    },
    [values],
  );

  const submit = () => {
    const nextErrors = validateFields(fields, values);
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) {
      // Move focus to the first problem instead of only describing it.
      const first = fields.find((field) => nextErrors[field.name]);
      if (first) {
        document.querySelector<HTMLElement>(`[aria-invalid="true"]`)?.focus();
      }
      return;
    }
    onSubmit(values);
  };

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      originRef={originRef}
      footer={
        <>
          <Button variant="plain" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit}>{submitLabel}</Button>
        </>
      }
    >
      <div className="flex flex-col gap-5 pt-1">
        {fields.map((field) => (
          <Field
            key={field.name}
            field={field}
            value={values[field.name]}
            error={errors[field.name]}
            onChange={(value) => setValue(field.name, value)}
            onBlur={() => validateOne(field)}
          />
        ))}
      </div>
    </Sheet>
  );
}
