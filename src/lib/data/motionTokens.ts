/**
 * Shared Apple-grade motion tokens: critically damped springs and iOS sheet curves.
 * Prefer transform & opacity animations for 60fps compositor performance.
 */

export const APPLE_SHEET_EASE = [0.22, 1, 0.36, 1] as const;
export const APPLE_OUT_EASE = [0.22, 1, 0.36, 1] as const;

/** Critically damped spring for mode transitions, drawers, and bottom docks */
export const APPLE_SPRING = {
  type: 'spring' as const,
  stiffness: 620,
  damping: 42,
  mass: 0.62,
};

/** Snappier spring for icon swaps, sliding tab pills, and tactile toggles */
export const APPLE_SNAPPY_SPRING = {
  type: 'spring' as const,
  stiffness: 720,
  damping: 44,
  mass: 0.55,
};

/** Popover & menu entrance/exit props — near-instant ease-out, zero bounce */
export const POPOVER_TRANSITION = {
  initial: { opacity: 0, y: 3, scale: 0.98 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.09, ease: APPLE_SHEET_EASE },
  },
  exit: {
    opacity: 0,
    y: 2,
    scale: 0.985,
    transition: { duration: 0.06, ease: [0, 0, 0.2, 1] as const },
  },
};

/** Modal backdrop fade props */
export const BACKDROP_TRANSITION = {
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  exit: { opacity: 0 },
  transition: { duration: 0.1, ease: APPLE_SHEET_EASE },
};

/** Modal dialog panel entrance/exit props — crisp near-instant open */
export const MODAL_TRANSITION = {
  initial: { opacity: 0, y: 6, scale: 0.985 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.12, ease: APPLE_SHEET_EASE },
  },
  exit: {
    opacity: 0,
    y: 4,
    scale: 0.99,
    transition: { duration: 0.08, ease: [0, 0, 0.2, 1] as const },
  },
};

/** Near-instant tactile pop for confirmation icons (Check, Pin, feedback, saved states) */
export const CHECK_POP_MOTION = {
  initial: { opacity: 0, scale: 0.72 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.78 },
  transition: APPLE_SNAPPY_SPRING,
};

/** Smooth inline form/banner expand & collapse */
export const EXPAND_MOTION = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: 'auto' as const },
  exit: { opacity: 0, height: 0 },
  transition: { duration: 0.14, ease: APPLE_SHEET_EASE },
};

/** Subtle body crossfade when switching tabs inside a stationary shell */
export const TAB_PANEL_MOTION = {
  initial: { opacity: 0, y: 2 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.1, ease: APPLE_SHEET_EASE },
};
