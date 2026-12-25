const PRESSABLE = 'a, button, input, select, textarea, label, summary, dialog, [role="button"]';

/**
 * Lets the user press something in a scene, although scenes never take a tap: a button above it goes first.
 * @param {() => import('./page.js').Area[]} places  where it is in the window right now, in our pixels
 * @param {(which: number) => void} onPress  which of the places it was, the first one that matches
 * @returns {() => void} how to end it
 */
export function followPresses(places, onPress) {
  const onClick = ({ target, clientX, clientY }) => {
    if (target.closest(PRESSABLE)) return;
    const [x, y] = [clientX / 2, clientY / 2];
    const which = places().findIndex((place) => x >= place.x && x <= place.right && y >= place.y && y <= place.bottom);
    if (which >= 0) onPress(which);
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}
