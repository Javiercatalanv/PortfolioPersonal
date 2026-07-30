import { fsDriver } from './fs-driver';
import { githubDriver } from './github-driver';
import type { StoreDriver } from './types';

export { CV_ASSET_KEY } from './types';
export type { StoredAsset, StoreDriver } from './types';

const drivers: Record<string, StoreDriver> = {
  fs: fsDriver,
  github: githubDriver,
};

/**
 * Chooses the persistence driver from CONTENT_STORE, defaulting to the
 * filesystem so a fresh clone works with no configuration at all.
 */
export function store(): StoreDriver {
  const requested = process.env.CONTENT_STORE ?? 'fs';
  const driver = drivers[requested];
  if (!driver) {
    throw new Error(`Unknown CONTENT_STORE "${requested}". Available: ${Object.keys(drivers).join(', ')}.`);
  }
  return driver;
}
