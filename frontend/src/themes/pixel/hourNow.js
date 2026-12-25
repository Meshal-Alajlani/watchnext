/** The hour of the day, like 21.5. To see another one, add ?hour=21 to the address. */
export function hourNow(now = new Date()) {
  const asked = new URLSearchParams(window.location.search).get('hour');
  return asked === null ? now.getHours() + now.getMinutes() / 60 : Number(asked);
}
