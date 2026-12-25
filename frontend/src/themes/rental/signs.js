import { brushOn } from '../pixel/brush.js';
import { framesOf } from '../pixel/frames.js';
import { bothHalves, pictureUrl, rowsOf } from '../pixel/letters.js';
import { PixelSheet } from '../pixel/PixelSheet.js';
import { DARK, FLOORS, LIGHT, MATERIAL, PAPER, PLUM, RED, TEAL, WOOD, WOODEN } from './colors.js';
import { LIKE_MARK, MARK_COLORS, NO_MARK } from './marks.js';
import { paintBoard } from './wood.js';

const PAINTED_SIGN = bothHalves(
  rowsOf('.oooo ohhhh olnbb olmbb olbbb olbbb olbbb odddd .oooo'),
  1,
);
const STUB = rowsOf(`kkkkkkkkkkkkkkk kwwwwwwwwwwwwwk kwpppppppppppqk kwppbbbbbbbppqk kwppbRRRRRbppqk kwppbRRRRRbppqk kwppbRRRRRbppqk
  kwppbRRRRRbppqk kwppbRRRRRbppqk kwppbRRRRRbppqk kwppbRRbRRbppqk kwppbRbbbRbppqk kwppbRbbbRbppqk kwpppppppppppqk kwpqqqqqqqqqpqk
  kwpppppppppppqk kwpppppppppppqk kpppkpppkpppkpp kkpkkkpkkkpkkkp`);
const SMALL_LAMP = rowsOf('.....kk..... ....khhk.... ...khttmk... ..khtttmmk.. .khtttttmmk. kkkkkkkkkkkk ...LLLLLL... ....yyyy....');
const HANDLE = bothHalves(rowsOf('.kkkkkkkkkk khhhhhhhhhh kmmmmmmmmmm kmdkkkkkkkk kmdk....... kddk....... .kk........'));
const TORN = rowsOf('..pp.. .pppp. pppppp');
const LAMP_COLORS = { k: DARK, h: TEAL.light, t: TEAL.body, m: TEAL.shade, L: LIGHT.core, y: LIGHT.body };
const STRIP = rowsOf('yyyyyyy');

/** Every picture and color the styles use, as CSS variables. */
export function signs() {
  const wooden = framesOf(WOODEN);
  const paper = { p: PAPER.body };
  return {
    ...framesOf(MATERIAL),
    'px-mark': pictureUrl(STRIP, { y: LIGHT.body }),
    'px-sheet-edge': boardUrlOf(160, 9, { face: 5, seed: 33, nails: 0 }),
    'nr-wood': wooden['px-sign'],
    'nr-wood-up': wooden['px-sign-up'],
    'nr-wood-down': wooden['px-sign-down'],
    'nr-sign': pictureUrl(PAINTED_SIGN, { o: DARK, h: WOOD.edge, l: WOOD.body, b: WOOD.deep, d: WOOD.shade, n: WOOD.top, m: WOOD.shade }),
    'nr-plank': boardUrlOf(160, 8, { face: 3, seed: 21, nails: 80 }),
    'nr-like': pictureUrl(LIKE_MARK, MARK_COLORS),
    'nr-no': pictureUrl(NO_MARK, MARK_COLORS),
    'nr-stub': pictureUrl(STUB, { k: DARK, w: PAPER.light, p: PAPER.body, q: PAPER.shade, b: WOOD.body, R: RED.shade }),
    'nr-lamp': pictureUrl(SMALL_LAMP, LAMP_COLORS),
    'nr-handle': pictureUrl(HANDLE, { k: WOOD.shade, h: LIGHT.core, m: LIGHT.body, d: WOOD.edge }),
    'nr-torn-top': pictureUrl(TORN, paper),
    'nr-torn-bottom': pictureUrl([...TORN].reverse(), paper),
    'px-between-1': railUrl(1),
    'px-between-2': railUrl(2),
    'px-between-3': railUrl(3),
    'px-between-4': railUrl(4),
    ...Object.fromEntries(FLOORS.map((color, i) => [`px-ground-${i}`, color])),
  };
}

/** A board that repeats to the side. */
function boardUrlOf(width, height, look) {
  const sheet = new PixelSheet(width, height);
  const brush = brushOn(sheet);
  paintBoard(brush, 0, 0, width, look);
  brush(WOOD.shade, width - 1, 2, 1, look.face); // where two boards meet
  brush(WOOD.lit, 0, 2, 1, look.face);
  return sheet.toUrl();
}

/** Between two aisles: the upper edge of the next one, in the dark. */
function railUrl(aisle) {
  const [width, height] = [96, 10];
  const sheet = new PixelSheet(width, height);
  const brush = brushOn(sheet);
  brush(FLOORS[aisle], 0, 0, width, height);
  brush(PLUM.body, 0, 0, width);
  brush(WOOD.deep, 0, 1, width);
  brush(WOOD.shade, 0, 2, width, 3);
  brush(DARK, 0, 5, width);
  for (let x = 11; x < width; x += 32) brush(WOOD.deep, x, 3, 2);
  return sheet.toUrl();
}
