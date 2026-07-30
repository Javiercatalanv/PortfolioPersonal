'use client';

import { useCallback, useEffect, useState } from 'react';

export type CvMeta = {
  present: boolean;
  filename?: string;
  size?: number;
  updatedAt?: string;
};

/** Stable public URL for the stored CV, so content never has to reference a filename. */
export const CV_URL = '/api/cv';

/**
 * Reads what is currently stored, and uploads or removes it. The page uses
 * `present` to decide whether to render CV links at all, so a missing file never
 * produces a dead link.
 */
export function useCv() {
  const [meta, setMeta] = useState<CvMeta>({ present: false });
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/cv/meta', { cache: 'no-store' });
      setMeta((await response.json()) as CvMeta);
    } catch {
      setMeta({ present: false });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const upload = useCallback(
    async (file: File): Promise<{ ok: boolean; error?: string }> => {
      setBusy(true);
      try {
        const body = new FormData();
        body.append('file', file);
        const response = await fetch('/api/cv', { method: 'POST', body });

        if (!response.ok) {
          const data = (await response.json().catch(() => ({}))) as { error?: string };
          return { ok: false, error: data.error ?? `Upload failed (${response.status}).` };
        }

        await refresh();
        return { ok: true };
      } catch {
        return { ok: false, error: 'Network error during upload.' };
      } finally {
        setBusy(false);
      }
    },
    [refresh],
  );

  const remove = useCallback(async (): Promise<{ ok: boolean; error?: string }> => {
    setBusy(true);
    try {
      const response = await fetch('/api/cv', { method: 'DELETE' });
      if (!response.ok) {
        const data = (await response.json().catch(() => ({}))) as { error?: string };
        return { ok: false, error: data.error ?? 'Could not remove the file.' };
      }
      await refresh();
      return { ok: true };
    } catch {
      return { ok: false, error: 'Network error.' };
    } finally {
      setBusy(false);
    }
  }, [refresh]);

  return { meta, loading, busy, upload, remove, refresh };
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/**
 * Resolves the href for CV links, or null when there is nothing to link to.
 *
 * If identity.resumeUrl points at a static file the content wins, so dropping a
 * PDF in /public still works. If it points at the upload endpoint, the link only
 * appears once a file has actually been uploaded — no dead links either way.
 */
export function useResumeHref(resumeUrl: string): string | null {
  const { meta, loading } = useCv();
  const trimmed = resumeUrl.trim();

  if (trimmed !== '' && !trimmed.startsWith(CV_URL)) return trimmed;
  if (trimmed === '' || loading) return null;
  return meta.present ? CV_URL : null;
}
