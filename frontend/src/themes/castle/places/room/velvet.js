import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { inkOf } from '../../../pixel/colors.js';
import { STONE } from '../../colors.js';

const FOLDS = 5;
const SHADES = ['#16050a', '#25070f', '#380b16', '#4c101d', '#5a1420'].map(inkOf); // from the bottom of a fold to its crest
const PROFILE = [0, 1, 2, 3, 4, 4, 3, 2, 1, 1]; // across one fold
const [RIM, HEM] = ['#a8384a', '#7d4a34'].map(inkOf);
const ROD = STONE.rim;

/** Returns a function that draws both curtains, heavy and with deep folds, and the rod they hang on. */
export function velvetCurtains() {
  const canvases = { left: document.createElement('canvas'), right: document.createElement('canvas') };
  return (pen, plan, curtains) => {
    const { window, curtain } = plan;
    for (const [side, canvas] of Object.entries(canvases)) {
      paintCurtain(plan, (part) => curtains.openingAt(side, part), side).showOn(canvas);
      const x = side === 'left' ? window.x - curtain.reach : window.x + curtain.reach - canvas.width + 1;
      pen.drawImage(canvas, x, window.top - 1);
    }
    pen.fillStyle = ROD;
    pen.fillRect(window.x - curtain.reach - 4, window.top - 2, curtain.reach * 2 + 9, 1);
    for (const end of [-5, 4]) pen.fillRect(window.x + Math.sign(end) * curtain.reach + end, window.top - 3, 2, 3);
  };
}

/** Painted from its outer edge to the middle of the window; the right one is the same, mirrored. */
function paintCurtain({ window, curtain }, openingAt, side) {
  const height = curtain.bottom - window.top + 2;
  const sheet = new PixelSheet(curtain.closed + 12, height);
  const place = side === 'left' ? (x) => x : (x) => sheet.width - 1 - x;
  for (let y = 0; y < height; y++) {
    const opening = openingAt(y / height);
    const flare = 1 + (y / height) ** 2 * 0.12; // wider at the floor
    const exact = Math.max(4, (curtain.closed - (curtain.closed - curtain.open) * opening) * flare);
    const wide = Math.round(exact);
    for (let x = 0; x < wide; x++) {
      const fold = ((x + 0.5) / exact) * FOLDS + Math.sin(y / 23 + (side === 'left' ? 0 : 2)) * 0.12;
      const shade = PROFILE[Math.floor((((fold % 1) + 1) % 1) * PROFILE.length)];
      const isHem = y > height - 5 && y < height - 2;
      if (y === height - 1 && shade < 2) continue; // the crests touch the floor
      sheet.put(place(x), y, x === wide - 1 ? RIM : isHem && shade > 1 ? HEM : SHADES[shade]);
    }
  }
  return sheet;
}
