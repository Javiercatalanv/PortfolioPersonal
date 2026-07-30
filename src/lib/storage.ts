import { CONTENT_VERSION, type SiteContent, type StoredContent } from '@/content/types';

/**
 * Browser-side storage, reduced to one job: a recovery slot.
 *
 * Content itself lives on the server now. This is the safety net for the case
 * where a save request fails — the pending content is parked here so a dropped
 * connection cannot lose an afternoon of edits, and the Studio can offer to
 * retry or discard it.
 */
const RECOVERY_KEY = 'portfolio.recovery.v1';
const THEME_KEY = 'portfolio.theme.v1';

export function readRecovery(): SiteContent | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(RECOVERY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredContent;
    if (parsed.version !== CONTENT_VERSION) return null;
    return parsed.content;
  } catch {
    return null;
  }
}

export function writeRecovery(content: SiteContent): void {
  if (typeof window === 'undefined') return;
  const payload: StoredContent = {
    version: CONTENT_VERSION,
    updatedAt: new Date().toISOString(),
    content,
  };
  try {
    window.localStorage.setItem(RECOVERY_KEY, JSON.stringify(payload));
  } catch {
    /* Quota errors are non-fatal: the in-memory copy is still correct. */
  }
}

export function clearRecovery(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(RECOVERY_KEY);
}

export function readTheme(): 'dark' | 'light' | null {
  if (typeof window === 'undefined') return null;
  const value = window.localStorage.getItem(THEME_KEY);
  return value === 'dark' || value === 'light' ? value : null;
}

export function writeTheme(theme: 'dark' | 'light'): void {
  if (typeof window === 'undefined') return;
  window.localStorage.setItem(THEME_KEY, theme);
}

/** Downloads the current content as JSON, for a backup or to commit by hand. */
export function downloadContent(content: SiteContent, filename = 'content.json'): void {
  const blob = new Blob([JSON.stringify(content, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}
