/**
 * Stable-enough ids for content items. Prefixed by collection so exported JSON
 * stays readable when it is committed to the repo.
 */
export function createId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}-${random}`;
}
