import type { Transition } from 'motion/react';

/**
 * Motion vocabulary for the whole site.
 *
 * Apple describes springs with two designer-facing numbers instead of the
 * physics triplet: damping ratio (overshoot) and response (how quickly the
 * value reaches the target, in seconds). Motion's spring API takes `bounce` and
 * `duration`, which map onto those directly:
 *
 *   damping 1.0  ->  bounce 0     (critically damped, no overshoot)
 *   damping 0.8  ->  bounce 0.2   (slight overshoot)
 *
 * Rule of thumb applied throughout: critically damped by default; bounce only
 * where the gesture itself carried momentum (a flick, a throw, a drag release).
 */

/** Reposition, layout shifts, selection pills. No overshoot. */
export const springUI: Transition = { type: 'spring', bounce: 0, duration: 0.4 };

/** Small, frequent changes: press states, chips, icon swaps. */
export const springSnappy: Transition = { type: 'spring', bounce: 0, duration: 0.25 };

/** Sheets and drawers. Apple ships damping 0.8 / response 0.3 here. */
export const springSheet: Transition = { type: 'spring', bounce: 0.2, duration: 0.3 };

/** Entrance of content that was not dragged: graceful, no bounce. */
export const springEnter: Transition = { type: 'spring', bounce: 0, duration: 0.55 };

/**
 * A spring that continues at the pointer's release velocity, so there is no
 * visible seam between dragging and animating.
 */
export function springWithVelocity(velocity: number): Transition {
  return { type: 'spring', bounce: 0.2, duration: 0.35, velocity };
}

/** Reduced-motion equivalent: a short cross-fade, no travel, no overshoot. */
export const crossFade: Transition = { duration: 0.2, ease: 'easeOut' };

/**
 * Apple's momentum projection, from the Designing Fluid Interfaces sample code.
 * Projects where a flick would come to rest, so a sheet can snap toward where
 * the gesture was going rather than to the nearest point from where it stopped.
 *
 * Note this is exponential decay, not the textbook v^2/(2a) form.
 */
export function project(initialVelocity: number, decelerationRate = 0.998): number {
  return ((initialVelocity / 1000) * decelerationRate) / (1 - decelerationRate);
}

/**
 * Progressive resistance past a boundary. A hard stop reads as frozen;
 * resistance that grows with the overshoot reads as "responsive, but there is
 * nothing more here".
 */
export function rubberband(overshoot: number, dimension: number, constant = 0.55): number {
  return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
}

/** Picks the detent closest to a projected resting position. */
export function nearestDetent(projected: number, detents: number[]): number {
  return detents.reduce((best, detent) =>
    Math.abs(detent - projected) < Math.abs(best - projected) ? detent : best,
  );
}

/** Movement in pixels before a drag commits to a direction. */
export const DRAG_THRESHOLD = 10;
