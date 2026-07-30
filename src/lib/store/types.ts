import type { SiteContent } from '@/content/types';

export type StoredAsset = {
  /** Original filename, shown in the Studio. */
  filename: string;
  contentType: string;
  size: number;
  updatedAt: string;
};

/**
 * Everything the app needs from a persistence layer. Two implementations ship:
 * `fs` (any host with a writable disk) and `github` (commits back to the repo,
 * which is what makes this work on Vercel's read-only filesystem).
 *
 * Adding a third — Postgres, Redis, S3, a headless CMS — means implementing this
 * interface and registering it in ./index.ts. No other file changes.
 */
export type StoreDriver = {
  readonly name: string;
  /** Returns null when nothing has been saved yet, so callers fall back to defaults. */
  readContent(): Promise<SiteContent | null>;
  writeContent(content: SiteContent): Promise<void>;
  readAsset(key: string): Promise<{ data: Buffer; meta: StoredAsset } | null>;
  writeAsset(key: string, data: Buffer, meta: StoredAsset): Promise<void>;
  deleteAsset(key: string): Promise<void>;
};

export const CV_ASSET_KEY = 'cv';
