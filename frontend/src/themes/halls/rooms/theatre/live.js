import { scenesOfJourney } from './scenes.js';

const LASTS = 72; // frames of each scene
const BLINK = 2; // of them, until the next one is there

/** The play goes on by itself. A touch of the screen brings the next scene. */
export function liveInTheatre({ redraw }) {
  const scenes = scenesOfJourney();
  let skipped = 0; // frames
  let now = 0;

  return {
    draw: (pen, { screen }, frame) => {
      now = frame + skipped;
      if (now % LASTS < BLINK && now >= LASTS) return;
      pen.save();
      pen.beginPath();
      pen.rect(screen.x, screen.y, screen.right - screen.x, screen.bottom - screen.y);
      pen.clip();
      scenes[Math.floor(now / LASTS) % scenes.length](pen, screen, now);
      pen.restore();
    },
    touchables: ({ screen }) => [screen],
    touch: () => {
      skipped += LASTS - (now % LASTS);
      redraw();
    },
  };
}
