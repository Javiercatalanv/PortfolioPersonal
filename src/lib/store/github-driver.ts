import type { SiteContent } from '@/content/types';
import type { StoreDriver, StoredAsset } from './types';

/**
 * GitHub driver — the one to use on Vercel, whose filesystem is read-only and
 * whose instances are ephemeral.
 *
 * Saving commits the file back to your repository through the Contents API.
 * That has a pleasant side effect: the commit triggers a Vercel redeploy, so
 * pressing Save in the Studio publishes the change. The trade-off is that a save
 * takes a second or two and the site rebuilds afterwards, rather than updating
 * instantly.
 *
 * Required environment variables:
 *   GITHUB_TOKEN   a fine-grained personal access token with Contents: write
 *                  on this repository only
 *   GITHUB_REPO    "owner/repo"
 *   GITHUB_BRANCH  optional, defaults to "main"
 */
const API = 'https://api.github.com';

type Config = { repo: string; branch: string; token: string };

function config(): Config {
  const repo = process.env.GITHUB_REPO;
  const token = process.env.GITHUB_TOKEN;
  if (!repo || !token) {
    throw new Error('The github store driver needs GITHUB_REPO and GITHUB_TOKEN.');
  }
  return { repo, token, branch: process.env.GITHUB_BRANCH ?? 'main' };
}

function headers(token: string): HeadersInit {
  return {
    Authorization: `Bearer ${token}`,
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
    'User-Agent': 'portfolio-studio',
  };
}

const CONTENT_PATH = 'data/content.json';
const assetPath = (key: string) => `public/uploads/${key}`;
const assetMetaPath = (key: string) => `data/assets/${key}.json`;

/** Reads a file and its blob sha, or null when it does not exist yet. */
async function readFile(
  path: string,
): Promise<{ text: string; buffer: Buffer; sha: string } | null> {
  const { repo, branch, token } = config();
  const response = await fetch(
    `${API}/repos/${repo}/contents/${encodeURI(path)}?ref=${encodeURIComponent(branch)}`,
    { headers: headers(token), cache: 'no-store' },
  );

  if (response.status === 404) return null;
  if (!response.ok) throw new Error(`GitHub read failed (${response.status}) for ${path}`);

  const payload = (await response.json()) as { content?: string; sha: string; encoding?: string };
  const buffer = Buffer.from(payload.content ?? '', 'base64');
  return { text: buffer.toString('utf8'), buffer, sha: payload.sha };
}

async function writeFile(path: string, data: Buffer, message: string): Promise<void> {
  const { repo, branch, token } = config();
  const existing = await readFile(path);

  const response = await fetch(`${API}/repos/${repo}/contents/${encodeURI(path)}`, {
    method: 'PUT',
    headers: { ...headers(token), 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message,
      content: data.toString('base64'),
      branch,
      // Omitting sha on an existing file is a 409, so pass it when we have one.
      ...(existing ? { sha: existing.sha } : {}),
    }),
  });

  if (!response.ok) {
    throw new Error(`GitHub write failed (${response.status}) for ${path}`);
  }
}

async function removeFile(path: string, message: string): Promise<void> {
  const { repo, branch, token } = config();
  const existing = await readFile(path);
  if (!existing) return;

  const response = await fetch(`${API}/repos/${repo}/contents/${encodeURI(path)}`, {
    method: 'DELETE',
    headers: { ...headers(token), 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sha: existing.sha, branch }),
  });

  if (!response.ok && response.status !== 404) {
    throw new Error(`GitHub delete failed (${response.status}) for ${path}`);
  }
}

export const githubDriver: StoreDriver = {
  name: 'github',

  async readContent() {
    const file = await readFile(CONTENT_PATH);
    if (!file) return null;
    try {
      return JSON.parse(file.text) as SiteContent;
    } catch {
      return null;
    }
  },

  async writeContent(content) {
    await writeFile(
      CONTENT_PATH,
      Buffer.from(JSON.stringify(content, null, 2), 'utf8'),
      'content: update from Studio',
    );
  },

  async readAsset(key) {
    const [file, meta] = await Promise.all([readFile(assetPath(key)), readFile(assetMetaPath(key))]);
    if (!file || !meta) return null;
    return { data: file.buffer, meta: JSON.parse(meta.text) as StoredAsset };
  },

  async writeAsset(key, data, meta) {
    await writeFile(assetPath(key), data, `content: upload ${meta.filename}`);
    await writeFile(
      assetMetaPath(key),
      Buffer.from(JSON.stringify(meta, null, 2), 'utf8'),
      `content: upload metadata for ${meta.filename}`,
    );
  },

  async deleteAsset(key) {
    await removeFile(assetPath(key), 'content: remove upload');
    await removeFile(assetMetaPath(key), 'content: remove upload metadata');
  },
};
