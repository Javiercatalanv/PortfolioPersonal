'use client';

import { useEffect, useState } from 'react';

/**
 * Which section is currently in view. Wayfinding: every screen should be able to
 * answer "where am I", and on a single long page that answer has to come from
 * scroll position. Ids are passed in rather than discovered, so the page
 * composition stays the source of truth.
 */
export function useActiveSection(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);
  const key = ids.join('|');

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const list = key.split('|').filter(Boolean);
    if (list.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-20% 0px -60% 0px', threshold: [0.02, 0.2, 0.5] },
    );

    list
      .map((id) => document.getElementById(id))
      .filter((node): node is HTMLElement => node !== null)
      .forEach((node) => observer.observe(node));

    return () => observer.disconnect();
  }, [key]);

  return active;
}
