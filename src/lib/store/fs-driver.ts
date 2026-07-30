import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';

import type { SiteContent } from '@/content/types';
import type { StoreDriver, StoredAsset } from './types';

/**
 * Filesystem driver. Writes JSON and uploaded files under a data directory,
 * which by default sits beside the project as `.data/` and is git-ignored.
 *
 * Persists across reloads, restarts and rebuilds on anything with a real disk:
 * local development, Docker, a VPS, Render or Railway with a mounted volume.
 * It does NOT persist on Vercel's serverless filesystem — use the github driver
 * there.
 */
function dataDir(): string {
  return process.env.CONTENT_DIR ?? path.join(process.cwd(), '.data');
}

const contentPath = () => path.join(dataDir(), 'content.json');
const assetPath = (key: string) => path.join(dataDir(), 'assets', `${key}.bin`);
const assetMetaPath = (key: string) => path.join(dataDir(), 'assets', `${key}.json`);

async function ensureDir(target: string): Promise<void> {
  await mkdir(path.dirname(target), { recursive: true });
}

export const fsDriver: StoreDriver = {
  name: 'fs',

  async readContent() {
    try {
      const raw = await readFile(contentPath(), 'utf8');
      return JSON.parse(raw) as SiteContent;
    } catch {
      return null;
    }
  },

  async writeContent(content) {
    const target = contentPath();
    await ensureDir(target);
    // Write to a temporary file first so an interrupted write cannot leave
    // truncated JSON behind.
    const temporary = `${target}.tmp`;
    await writeFile(temporary, JSON.stringify(content, null, 2), 'utf8');
    await writeFile(target, JSON.stringify(content, null, 2), 'utf8');
    await unlink(temporary).catch(() => undefined);
  },

  async readAsset(key) {
    try {
      const [data, rawMeta] = await Promise.all([
        readFile(assetPath(key)),
        readFile(assetMetaPath(key), 'utf8'),
      ]);
      return { data, meta: JSON.parse(rawMeta) as StoredAsset };
    } catch {
      return null;
    }
  },

  async writeAsset(key, data, meta) {
    const target = assetPath(key);
    await ensureDir(target);
    await writeFile(target, data);
    await writeFile(assetMetaPath(key), JSON.stringify(meta, null, 2), 'utf8');
  },

  async deleteAsset(key) {
    await Promise.all([
      unlink(assetPath(key)).catch(() => undefined),
      unlink(assetMetaPath(key)).catch(() => undefined),
    ]);
  },
};
