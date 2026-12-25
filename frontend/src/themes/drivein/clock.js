/**
 * The visitor's own time of day: 'dawn', 'day', 'sunset' or 'night'. ?hour=18 in the address shows another one, to look
 * at them all without waiting.
 */
export function phaseNow() {
  const now = new Date();
  const asked = new URLSearchParams(window.location.search).get('hour');
  const hour = asked === null ? now.getHours() : Number(asked);
  if (hour < 5 || hour >= 19) return 'night';
  if (hour < 7) return 'dawn';
  return hour < 17 ? 'day' : 'sunset';
}
