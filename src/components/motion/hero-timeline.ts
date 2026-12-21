/**
 * Shared timeline for the home hero (seconds from mount).
 *
 * Copy, actions and the header land in the first second so the page is
 * readable (and its LCP element painted) straight away; the dispatch board
 * fades in just after the actions.
 */
export const HERO = {
  /** Typography chapter: starts almost immediately, sequenced in ~0.8s. */
  type: {
    header: 0,
    badge: 0.1,
    location: 0.15,
    name: 0.2,
    title: 0.45,
    description: 0.55,
    actions: 0.7,
    cue: 1.6,
  },
} as const;

export const HERO_EASE = [0.16, 1, 0.3, 1] as const;
export const HERO_EASE_SOFT = [0.22, 1, 0.36, 1] as const;
export const HERO_EASE_DRAMATIC = [0.12, 0.8, 0.2, 1] as const;
