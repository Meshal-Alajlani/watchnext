const query = window.matchMedia('(prefers-reduced-motion: reduce)');

/** Whether the user asked their device for less movement. Then everything is in its final state at once. */
export const wantsCalm = () => query.matches;
