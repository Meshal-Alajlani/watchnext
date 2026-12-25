import { brushOn } from '../pixel/brush.js';
import { framesOf } from '../pixel/frames.js';
import { mirrored, pictureUrl, rowsOf } from '../pixel/letters.js';
import { PixelSheet } from '../pixel/PixelSheet.js';
import { BEAM, DARK, FLOORS, GREEN, MATERIAL, METAL, PANEL } from './colors.js';
import { paintReel, reelSize } from './hall/reel.js';
import { keys } from './keys.js';

/** The side of a film can: a lid that sticks out, its shadow, and the round body. */
const CAN = rowsOf(`..llllllllllllm.. .lmmmmmmmmmmmfaa. .mffffffffffffaak ..kkkkkkkkkkkkkk. ..mlfffffffffaak. ..mlfffffffffaak. ..mlfffffffffaak.
  ..mlfffffffffaak. ..mlfffffffffaak. ..mlfffffffffaak. ..mlfffffffffaak. ..mlfffffffffaak. ..mlfffffffffaak. ..afaaaaaaaaakkk. ...kkkkkkkkkkkk..`);
/** The two jaws of the gate that holds a film in its place, around whatever is under the mouse or a finger. */
const JAW = rowsOf('kkkkkk kcccck kcbbbk kcbkkk kcbk.. kcbk.. kcbk.. kcbkkk kcccck kbbbbk kkkkkk');
const GATE = JAW.map((row, y) => `${row}...${mirrored(JAW)[y]}`);
const APERTURE = rowsOf('kkkkkkkkk klllllllk klcccccmk klc...cmk klc...cmk klc...cmk klcccccmk kmmmmmmmk kkkkkkkkk');
const LAMP = rowsOf('.ooo. owffo offfo offfo .ooo.');
const BULB = rowsOf(`....kkkk.... ..kkggggkk.. .kggggggggk. .kgwwgggggk. kggwggggggGk kggggggggGGk kggggggggGGk .kggggggGGk. .kgggGGGGGk.
  ..kkGGGGkk.. ....kkkk....`);
const BULB_OUT = rowsOf(`....kkkk.... ..kkmmmmkk.. .kmmkkkkmmk. .kmkkkkmmmk. kmkkkkmmkkmk kmkkkmmkkkmk kmkkmmkkkkmk .kmmmkkkkmk. .kmmkkkkmmk.
  ..kkmmmmkk.. ....kkkk....`);
/** One picture of a film, with the mark of the watchlist on it. */
const SAVED = rowsOf(`kkkkkkkkkkkkkkk krrrrrrrrrrrrrk krhrbbbbbbbrhrk krrrbbbbbbbrrrk krhrbbbbbbbrhrk krrrbbbbbbbrrrk krhrbbbbbbbrhrk
  krrrbbbrbbbrrrk krhrbbrrrbbrhrk krrrbrrrrrbrrrk krhrrrrrrrrrhrk krrrrrrrrrrrrrk kkkkkkkkkkkkkkk`);

/** Every picture and color the styles use, as CSS variables. */
export function signs() {
  const lamp = (o, f, w) => pictureUrl(LAMP, { o, f, w });
  return {
    ...framesOf(MATERIAL),
    ...keys(),
    'px-sheet-edge': filmEdgeUrl(),
    'bo-can': pictureUrl(CAN, { a: METAL.shade, m: METAL.edge, l: METAL.light, f: METAL.body, k: PANEL }),
    'bo-holes': pictureUrl(rowsOf('.... .##. .##. ....'), { '#': DARK }),
    'bo-gate': pictureUrl(GATE, { k: DARK, c: BEAM.core, b: BEAM.body }),
    'bo-aperture': pictureUrl(APERTURE, { k: DARK, l: METAL.light, m: METAL.edge, c: BEAM.core }),
    'bo-lamp-off': lamp(METAL.light, DARK, DARK),
    'bo-lamp-warm': lamp(BEAM.body, BEAM.core, '#ffffff'),
    'bo-lamp-green': lamp(GREEN.body, GREEN.body, '#ffffff'),
    'bo-bulb': pictureUrl(BULB, { k: DARK, g: GREEN.body, G: GREEN.shade, w: '#ffffff' }),
    'bo-bulb-out': pictureUrl(BULB_OUT, { k: DARK, m: METAL.dust }),
    'bo-saved': pictureUrl(SAVED, { k: DARK, r: METAL.body, h: BEAM.core, b: BEAM.body }),
    'bo-dial': dialUrl(),
    'bo-reels': reelsUrl(),
    'px-between-1': stepUrl(1),
    'px-between-2': stepUrl(2),
    'px-between-3': stepUrl(3),
    'px-between-4': stepUrl(4),
    ...Object.fromEntries(FLOORS.map((color, i) => [`px-ground-${i}`, color])),
  };
}

/** The upper edge of a sheet: a strip of film with its holes. */
function filmEdgeUrl() {
  const sheet = new PixelSheet(32, 9);
  const brush = brushOn(sheet);
  brush(METAL.edge, 0, 0, 32);
  brush(METAL.shade, 0, 1, 32, 8);
  for (let x = 1; x < 32; x += 4) brush(DARK, x, 3, 2, 3);
  return sheet.toUrl();
}

/** Between two rows of the page: a step of the hall, with small lights so nobody falls. */
function stepUrl(floor) {
  const [width, height] = [96, 10];
  const sheet = new PixelSheet(width, height);
  const brush = brushOn(sheet);
  brush(FLOORS[floor], 0, 0, width, height);
  brush(METAL.body, 0, 0, width);
  brush(METAL.shade, 0, 1, width, 4);
  brush(DARK, 0, 5, width);
  for (const x of [23, 71]) {
    brush(BEAM.deep, x - 3, 2, 8, 2);
    brush(BEAM.shade, x - 1, 2, 4);
    brush(BEAM.core, x, 2, 2);
  }
  return sheet.toUrl();
}

/** The countdown at the start of a film, as a small dial: four pictures side by side, each with a quarter less. */
function dialUrl() {
  const sheet = new PixelSheet(44, 11);
  const brush = brushOn(sheet);
  for (let picture = 0; picture < 4; picture++) {
    for (let y = -5; y <= 5; y++) {
      for (let x = -5; x <= 5; x++) {
        const distance = Math.hypot(x, y);
        if (distance > 5.5) continue;
        const quarter = x >= 0 ? (y < 0 ? 0 : 1) : y >= 0 ? 2 : 3;
        const inside = distance > 3.6 ? DARK : quarter >= picture ? BEAM.core : METAL.body;
        brush(distance > 4.5 ? METAL.dust : inside, picture * 11 + x + 5, y + 5);
      }
    }
  }
  return sheet.toUrl();
}

/** A turning reel, for what takes a moment. */
function reelsUrl() {
  const radius = 6;
  const size = reelSize(radius) + 1;
  const sheet = new PixelSheet(size * 4, size);
  for (let turn = 0; turn < 4; turn++) paintReel(brushOn(sheet), turn * size, 0, radius, turn);
  return sheet.toUrl();
}
