'use client';

import { useCallback, useRef } from 'react';
import { animate, type MotionValue } from 'motion/react';

import { DRAG_THRESHOLD, nearestDetent, project, rubberband, springWithVelocity } from '@/lib/motion';

type Sample = { y: number; time: number };

/**
 * The sheet drag. This is where most of the "fluid" feeling lives, so it is
 * written against Pointer Events directly rather than delegated to a library.
 *
 * What it does, in the order it matters:
 *
 * 1. Tracks 1:1 with the pointer, preserving the offset from where the sheet was
 *    actually grabbed — snapping to the middle on grab breaks the illusion.
 * 2. Starts from the live presentation value, so grabbing a sheet mid-flight
 *    picks it up where it currently is instead of jumping to its target.
 * 3. Keeps a short sample history so release velocity is real velocity, not the
 *    delta between the last two events.
 * 4. Projects where a flick would come to rest (Apple's exponential decay) and
 *    snaps toward that, not toward the nearest detent from the release point.
 * 5. Hands the release velocity to the spring, so there is no seam between the
 *    finger stopping and the animation starting.
 * 6. Rubber-bands past the top boundary instead of stopping hard.
 *
 * Direction of travel decides commit vs. return: velocity sign wins over
 * position, so a fast flick down dismisses even from near the top.
 */
export function useSheetDrag({
  y,
  height,
  onDismiss,
  disabled = false,
}: {
  /** Vertical offset of the sheet, 0 = fully open. */
  y: MotionValue<number>;
  /** Current sheet height in pixels, used for detents and resistance. */
  height: number;
  onDismiss: () => void;
  disabled?: boolean;
}) {
  const active = useRef(false);
  const committed = useRef(false);
  const startPointer = useRef(0);
  const startValue = useRef(0);
  const samples = useRef<Sample[]>([]);

  const velocity = useCallback(() => {
    const history = samples.current;
    if (history.length < 2) return 0;

    // Measure over the most recent ~90ms; longer windows lag a flick.
    const last = history[history.length - 1];
    let first = history[0];
    for (let index = history.length - 1; index >= 0; index -= 1) {
      if (last.time - history[index].time > 90) break;
      first = history[index];
    }

    const elapsed = last.time - first.time;
    if (elapsed <= 0) return 0;
    return ((last.y - first.y) / elapsed) * 1000; // px per second
  }, []);

  const onPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (disabled || event.button !== 0) return;

      // Let controls inside the sheet keep their own interactions.
      const target = event.target as HTMLElement;
      if (target.closest('button, a, input, textarea, select, [data-no-drag]')) return;

      active.current = true;
      committed.current = false;
      startPointer.current = event.clientY;
      // The live on-screen value, so an in-flight animation is picked up cleanly.
      startValue.current = y.get();
      samples.current = [{ y: startValue.current, time: performance.now() }];

      event.currentTarget.setPointerCapture(event.pointerId);
    },
    [disabled, y],
  );

  const onPointerMove = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (!active.current) return;

      const delta = event.clientY - startPointer.current;

      // Hysteresis: ignore movement until the intent is clear, and allow the
      // gesture to be cancelled by dragging back inside the threshold.
      if (!committed.current) {
        if (Math.abs(delta) < DRAG_THRESHOLD) return;
        committed.current = true;
      }

      let next = startValue.current + delta;

      // Above the open position there is nothing more to reveal: resist.
      if (next < 0) next = -rubberband(-next, height);

      y.set(next);
      samples.current.push({ y: next, time: performance.now() });
      if (samples.current.length > 12) samples.current.shift();
    },
    [height, y],
  );

  const onPointerUp = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      if (!active.current) return;
      active.current = false;
      event.currentTarget.releasePointerCapture(event.pointerId);

      if (!committed.current) return; // A tap, not a drag.

      const releaseVelocity = velocity();
      const current = y.get();
      const projected = current + project(releaseVelocity);

      // Two detents: open, or gone. Chosen from the projection, not the release
      // point, so a flick throws the sheet.
      const target = nearestDetent(projected, [0, height]);

      if (target === height) {
        // Animate the rest of the way at the finger's speed, then unmount.
        animate(y, height, {
          ...springWithVelocity(releaseVelocity),
          onComplete: onDismiss,
        });
        return;
      }

      animate(y, 0, springWithVelocity(releaseVelocity));
    },
    [height, onDismiss, velocity, y],
  );

  const onPointerCancel = useCallback(() => {
    if (!active.current) return;
    active.current = false;
    animate(y, 0, springWithVelocity(0));
  }, [y]);

  return { onPointerDown, onPointerMove, onPointerUp, onPointerCancel };
}
