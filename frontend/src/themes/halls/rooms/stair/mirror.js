import { pointedEdge } from '../../../castle/drawing/window.js';
import { NEAR_COUNT, nearCountIn } from '../../hall/count.js';
import { engraved } from '../../../castle/rooms/crypt/plate.js';
import { EYES } from '../../../castle/colors.js';
import { hasDot } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { dab } from '../../../pixel/effect.js';
import { spriteOf } from '../../../pixel/letters.js';
import { PixelSheet } from '../../../pixel/PixelSheet.js';
import { GILT, GILT_SHADE } from '../../colors.js';

// Who looks into this mirror doesn't see himself.

const NAME = 'DRACULA';
export const TURNED = [...NAME].reverse().join('');
const [GLASS, SHEEN, DEEP] = ['#191419', '#2b2229', '#0c090c'].map(inkOf);
const FRAME = 3;
const PLATE = { width: 41, height: 9 };

/** Whoever is in there is everything the Count is, but turned around: his cloak is red outside and black inside, his hair is white. */
const REVERSED = {
  h: '#cfc6d4', H: '#f4eef6', b: '#4a3a46', f: '#a58c98', s: '#6b5563', m: '#5a1f2c',
  c: '#8c1c29', o: '#d0454e', r: '#0b0609', R: '#1d1118', w: '#e8bd72',
};

export function paintMirror(sheet, { mirror, plate }, light) {
  const { x: middle, top, bottom, half } = mirror;
  for (let y = top; y < bottom; y++) {
    const edge = pointedEdge(y - top, half, bottom - top);
    const inner = pointedEdge(y - top - FRAME, half - FRAME, bottom - top - FRAME * 2);
    const isOpen = y >= top + FRAME && y < bottom - FRAME;
    for (let x = -edge; x <= edge; x++) {
      const across = Math.abs(x);
      const ink = isOpen && across <= inner ? glassAt(x, y) : across === edge || y === bottom - 1 ? GILT_SHADE[light(middle + x, y)] : GILT[light(middle + x, y)];
      sheet.put(middle + x, y, ink);
    }
  }
  sheet.box(middle - 1, top - 2, 3, 2, GILT[1]);
  paintPlate(sheet, plate, light);
}

const glassAt = (x, y) => ((x + y * 0.8 + 300) % 19 < 3 ? SHEEN : hasDot(x, y, 0.3) ? DEEP : GLASS);

function paintPlate(sheet, { x, y }, light) {
  const left = x - (PLATE.width >> 1);
  sheet.box(left, y, PLATE.width, PLATE.height, GILT_SHADE[0]);
  for (const row of [y, y + PLATE.height - 1]) sheet.box(left, row, PLATE.width, 1, GILT[light(x, row)]);
  for (const column of [left, left + PLATE.width - 1]) sheet.box(column, y, 1, PLATE.height, GILT_SHADE[2]);
}

/** Draws who is in the mirror when somebody holds a light to it, and the name on the plate as it's read from in there. */
export function mirrorGuest() {
  const guest = nearCountIn(REVERSED);
  const names = Object.fromEntries([NAME, TURNED].map((name) => [name, spriteOf(engraved(name), { '#': '#e8bd72' })]));
  let cut = null;
  return {
    /** @param {number} shown  how much of him is there, 0 to 1 */
    drawGuest: (pen, { x, top, bottom, half }, shown) => {
      if (shown <= 0) return;
      const height = bottom - top;
      if (cut?.height !== height || cut.width !== half * 2 + 1) cut = cutOut(guest, { half, height });
      pen.globalAlpha = shown;
      pen.drawImage(cut, x - half, top);
      pen.globalAlpha = 1;
    },
    /** @param {number} turned  how many of its letters are turned already */
    drawName: (pen, { x, y }, turned) => {
      const width = names[NAME].width;
      const left = x - (width >> 1);
      const part = Math.round((width * turned) / NAME.length);
      pen.drawImage(names[TURNED], 0, 0, part, 5, left, y + 2, part, 5);
      if (part < width) pen.drawImage(names[NAME], part, 0, width - part, 5, left + part, y + 2, width - part, 5);
    },
  };
}

/** Only what lies inside the frame. */
function cutOut(guest, { half, height }) {
  const sheet = new PixelSheet(half * 2 + 1, height);
  for (let y = FRAME; y < height - FRAME; y++) {
    const inner = pointedEdge(y - FRAME, half - FRAME, height - FRAME * 2);
    sheet.box(half - inner, y, inner * 2 + 1, 1, inkOf('#1c1013'));
  }
  const canvas = sheet.showOn(document.createElement('canvas'));
  const pen = canvas.getContext('2d');
  pen.globalCompositeOperation = 'source-atop';
  pen.drawImage(guest, half - (guest.width >> 1), Math.max(FRAME + 3, height - FRAME - guest.height));
  drawEyes(pen, half, Math.max(FRAME + 3, height - FRAME - guest.height) + NEAR_COUNT.eyes.y);
  return canvas;
}

function drawEyes(pen, middle, y) {
  for (const at of NEAR_COUNT.eyes.at) {
    dab(pen, EYES, middle + at, y, 3);
    dab(pen, '#ffd0b0', middle + at + 1, y);
  }
}
