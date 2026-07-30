'use client';

import { useRef, type ElementType, type ReactNode } from 'react';
import { motion, useInView } from 'motion/react';

import { usePreferences } from '@/hooks/usePreferences';
import { crossFade, springEnter } from '@/lib/motion';

/**
 * Entrance on first scroll into view. Content that was not dragged gets a
 * critically damped spring with no overshoot — bounce is reserved for motion the
 * user's own gesture set going.
 *
 * Under reduced motion this becomes a plain cross-fade with no travel, which is
 * the gentler equivalent rather than removing the feedback entirely.
 */
export function Reveal({
  children,
  delay = 0,
  as = 'div',
  className,
}: {
  children: ReactNode;
  delay?: number;
  as?: ElementType;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' });
  const { reducedMotion } = usePreferences();

  const Component = motion[as as keyof typeof motion] as typeof motion.div;

  return (
    <Component
      ref={ref}
      initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }}
      animate={inView ? (reducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }) : undefined}
      transition={{ ...(reducedMotion ? crossFade : springEnter), delay: delay / 1000 }}
      className={className}
    >
      {children}
    </Component>
  );
}
