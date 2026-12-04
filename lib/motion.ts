// Single source of truth for animation feel across every screen.
// Components import these instead of hand-writing easing arrays/durations,
// so the whole app shares one consistent, tunable motion language.

import type { Transition, Variants } from 'framer-motion';

type Bezier = [number, number, number, number];

// Cubic-bezier easing curves, each with a clear job.
export const EASE: Record<'out' | 'inOut' | 'reveal', Bezier> = {
  out: [0.22, 1, 0.36, 1], // decelerate — entrances, fades-in
  inOut: [0.65, 0, 0.35, 1], // symmetric — crossfades, position moves
  reveal: [0.5, 0.05, 0.2, 1], // dramatic — card flips and the spread
};

// Durations in seconds.
export const DUR: Record<'fast' | 'base' | 'slow', number> = {
  fast: 0.3,
  base: 0.7,
  slow: 1.1,
};

// Floating spring — re-targeted continuously during the shuffle for a fluid,
// never-settling drift.
export const SPRING_FLOAT: Transition = { type: 'spring', stiffness: 70, damping: 15, mass: 0.7 };

// Smear spring — soft and slightly underdamped so cards trail the fingertip
// and glide across the "table" like a wash shuffle, instead of snapping.
export const SPRING_SHUFFLE: Transition = { type: 'spring', stiffness: 90, damping: 13, mass: 0.5 };

// Pop spring — for the hero cards snapping to attention as they reveal.
export const SPRING_POP: Transition = { type: 'spring', stiffness: 220, damping: 20, mass: 0.9 };

// Press feedback — the "give" every tappable surface gets on pointer-down, so
// taps feel physical like a native control. Pair `whileTap={TAP}` with
// `transition={SPRING_TAP}` on a motion.button / motion.div.
export const TAP = { scale: 0.94 } as const;
export const SPRING_TAP: Transition = { type: 'spring', stiffness: 400, damping: 17 };

// Plain opacity crossfade (kept for overlays that shouldn't carry direction).
export const fade: Variants = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  // Disable the departing screen immediately so a second fast tap cannot
  // trigger navigation through a still-visible crossfade.
  exit: { opacity: 0, pointerEvents: 'none' },
};


// Rise + fade, as a variant pair so it can be driven by a parent stagger.
export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 16 },
  show: { opacity: 1, y: 0, transition: { duration: DUR.base, ease: EASE.out } },
};

// Parent variant that releases its `fadeUp` children one after another.
export const stagger = (staggerChildren = 0.12, delayChildren = 0): Variants => ({
  hidden: {},
  show: { transition: { staggerChildren, delayChildren } },
});
