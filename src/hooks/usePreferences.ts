'use client';

import { useEffect, useState } from 'react';

/**
 * The three accessibility signals Apple treats as independent. Components read
 * these rather than assuming one implies the others: someone can want full
 * motion but no translucency, or high contrast with motion intact.
 */
export type Preferences = {
  reducedMotion: boolean;
  reducedTransparency: boolean;
  moreContrast: boolean;
};

const QUERIES = {
  reducedMotion: '(prefers-reduced-motion: reduce)',
  reducedTransparency: '(prefers-reduced-transparency: reduce)',
  moreContrast: '(prefers-contrast: more)',
} as const;

export function usePreferences(): Preferences {
  const [preferences, setPreferences] = useState<Preferences>({
    reducedMotion: false,
    reducedTransparency: false,
    moreContrast: false,
  });

  useEffect(() => {
    const lists = Object.entries(QUERIES).map(([key, query]) => {
      const list = window.matchMedia(query);
      const apply = () => setPreferences((current) => ({ ...current, [key]: list.matches }));
      apply();
      list.addEventListener('change', apply);
      return () => list.removeEventListener('change', apply);
    });

    return () => lists.forEach((dispose) => dispose());
  }, []);

  return preferences;
}

/** Shorthand for the common case. */
export function useReducedMotion(): boolean {
  return usePreferences().reducedMotion;
}
