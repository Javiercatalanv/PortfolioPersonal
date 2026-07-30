'use client';

import { useEffect, useState } from 'react';

/**
 * Reports how much the page has scrolled under the floating header, 0 to 1.
 * Drives the scroll edge effect: floating chrome only separates itself from
 * content once content is actually behind it, instead of carrying a permanent
 * divider.
 */
export function useScrollEdge(distance = 48): number {
  const [amount, setAmount] = useState(0);

  useEffect(() => {
    let frame = 0;

    const measure = () => {
      frame = 0;
      setAmount(Math.min(1, window.scrollY / distance));
    };

    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [distance]);

  return amount;
}
