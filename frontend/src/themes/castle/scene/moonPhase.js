const MONTH = 29.530588853; // days from one new moon to the next
const A_NEW_MOON = Date.UTC(2000, 0, 6, 18, 14);
const DAY = 24 * 60 * 60 * 1000;

/** The real moon of tonight: 0 is new, 0.25 half and growing, 0.5 full. To try another one: ?moon=0.25 */
export function moonPhase(now = Date.now()) {
  const asked = new URLSearchParams(window.location.search).get('moon');
  if (asked !== null) return Number(asked) || 0;
  return (((now - A_NEW_MOON) / DAY / MONTH) % 1 + 1) % 1;
}

/**
 * Whether the sun shines on this place of the moon.
 * @param {number} phase
 * @param {number} x        from the middle, to the right
 * @param {number} halfRow  how far the moon reaches at this height
 */
export function isLit(phase, x, halfRow) {
  const border = Math.cos(phase * 2 * Math.PI) * halfRow;
  return phase < 0.5 ? x >= border : x <= -border;
}
