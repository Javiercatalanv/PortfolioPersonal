import type { SiteContent } from '@/content/types';

const SINGLETONS = ['identity', 'hero', 'about', 'contact'] as const;
const COLLECTIONS = ['nav', 'facts', 'skills', 'projects', 'education', 'experience', 'socials'] as const;

/** 1 MB of JSON is far more than a portfolio needs and keeps a bad request cheap. */
export const MAX_CONTENT_BYTES = 1024 * 1024;

/**
 * Server-side shape check for incoming content. The client is typed, but a
 * request is a request: never write to the store without confirming the payload
 * still looks like site content.
 */
export function parseContent(input: unknown): { ok: true; content: SiteContent } | { ok: false; error: string } {
  if (typeof input !== 'object' || input === null) {
    return { ok: false, error: 'Body must be a JSON object.' };
  }

  const candidate = input as Record<string, unknown>;

  for (const key of SINGLETONS) {
    if (typeof candidate[key] !== 'object' || candidate[key] === null) {
      return { ok: false, error: `Missing or invalid section "${key}".` };
    }
  }

  for (const key of COLLECTIONS) {
    const value = candidate[key];
    if (!Array.isArray(value)) {
      return { ok: false, error: `Section "${key}" must be an array.` };
    }
    if (value.some((item) => typeof item !== 'object' || item === null || typeof (item as { id?: unknown }).id !== 'string')) {
      return { ok: false, error: `Every item in "${key}" needs a string id.` };
    }
  }

  const identity = candidate.identity as Record<string, unknown>;
  if (typeof identity.name !== 'string' || identity.name.trim() === '') {
    return { ok: false, error: 'identity.name is required.' };
  }

  return { ok: true, content: candidate as unknown as SiteContent };
}
