import type { FieldDef } from '@/content/collections';

export type FieldErrors = Record<string, string>;

/**
 * Validation derived from the field definitions, so a new field is validated
 * the moment it is declared. Errors are returned per field and rendered
 * directly below the input they belong to.
 */
export function validateFields(fields: FieldDef[], values: Record<string, unknown>): FieldErrors {
  const errors: FieldErrors = {};

  for (const field of fields) {
    const value = values[field.name];

    if (field.required) {
      const empty =
        value === undefined ||
        value === null ||
        (typeof value === 'string' && value.trim() === '') ||
        (Array.isArray(value) && value.length === 0);
      if (empty) {
        errors[field.name] = `${field.label} is required.`;
        continue;
      }
    }

    if (field.type === 'email' && typeof value === 'string' && value.trim() !== '') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) {
        errors[field.name] = 'Enter a valid email address.';
      }
    }

    if (field.type === 'url' && typeof value === 'string' && value.trim() !== '') {
      try {
        new URL(value.trim());
      } catch {
        errors[field.name] = 'Enter a full URL, including https://';
      }
    }
  }

  return errors;
}

export function hasErrors(errors: FieldErrors): boolean {
  return Object.keys(errors).length > 0;
}
