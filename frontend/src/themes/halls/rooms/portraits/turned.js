/** Whether the page shows what was "not for me". Its address says it. */
export const areTurned = () => new URLSearchParams(window.location.search).get('tab') === 'dislikes';

/** Calls onChange when the other list is shown. Returns how to stop it. */
export function followTurned(onChange) {
  let was = areTurned();
  const look = () => {
    if (areTurned() === was) return;
    was = !was;
    onChange();
  };
  const lookSoon = () => setTimeout(look, 30); // the address changes after the click
  const events = ['click', 'keyup'];
  events.forEach((name) => document.addEventListener(name, lookSoon));
  return () => events.forEach((name) => document.removeEventListener(name, lookSoon));
}
