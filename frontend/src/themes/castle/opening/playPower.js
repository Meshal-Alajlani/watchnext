/**
 * One of the Count's powers over a poster (Strategy): what is to be seen while a title opens. A new one is a file in
 * powers/ and a place in order.js.
 * @typedef {object} Power
 * @property {(speed: string) => number} lasts  milliseconds
 * @property {(stage: import('./Stage.js').Stage, way: Way, speed: string) => (ms: number) => void} begin  gives the
 *   function that shows one moment of it
 *
 * @typedef {{from: DOMRect, to: DOMRect}} Way  where the poster is, and its place on the title's page
 */

/**
 * Plays a power from its start to its end. Returns how to stop it.
 * @param {Power} power
 * @param {import('./Stage.js').Stage} stage
 * @param {Way} way
 * @param {string} speed
 * @param {() => void} onEnd
 */
export function playPower(power, stage, way, speed, onEnd) {
  const lasts = power.lasts(speed);
  const show = power.begin(stage, way, speed);
  let frame = 0;
  const next = (step) => {
    frame = requestAnimationFrame(step);
  };
  const run = (start) => {
    const ms = Math.min(lasts, performance.now() - start);
    show(ms);
    if (ms < lasts) next(() => run(start));
    else onEnd();
  };
  show(0); // the first picture takes longest, so the clock starts after it was seen
  next(() => next(() => run(performance.now())));
  return () => cancelAnimationFrame(frame);
}
