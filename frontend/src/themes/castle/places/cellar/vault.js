import { hasDot } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';
import { isInside } from '../../../pixel/page.js';
import { shadesOf } from '../../drawing/light.js';
import { paintStones } from '../../drawing/stones.js';

const ROOM = inkOf('#0a070e');
const CEILING = shadesOf(['#0e0a13', '#1a1119', '#2b1a1c']);
const RIM = shadesOf(['#3a2e49', '#6a4b48', '#b67f4c']);
const IRON = shadesOf(['#0a070d', '#170f16', '#2c1b1a']);
const COLUMN = 8; // wide
const APEX = 5;
const BAR = 8; // from one bar to the next
const FADE = 18; // over so many pixels the wall comes out of the dark

/** The walls under their arches. Behind the page's words it's only dark. */
export function paintVault(sheet, { wall, bays, darkUntil, quiet, isWide }, light) {
  for (const { x, half } of bays) {
    paintStones(sheet, { x: x - half, y: APEX, width: half * 2, height: wall - APEX }, { light, quiet });
    for (let i = -half; i < half; i++) {
      const down = archAt(i / half, wall, isWide);
      sheet.box(x + i, 0, 1, down, CEILING[0]);
      if (!isInside(quiet, x + i, down, 3)) sheet.put(x + i, down, RIM[light(x + i, down)]);
    }
  }
  for (const { x, half } of bays) paintColumn(sheet, x - half, wall, light);
  for (let y = 0; y < wall + 2; y++) for (let x = 0; x < darkUntil + FADE; x++) if (!hasDot(x, y, (x - darkUntil) / FADE)) sheet.put(x, y, ROOM);
}

/** How deep the ceiling reaches. at: from -1 at one column to 1 at the next */
const archAt = (at, wall, isWide) => Math.round(APEX + (wall * (isWide ? 0.5 : 0.62) - APEX) * (1 - Math.sqrt(1 - at * at)));

function paintColumn(sheet, middle, wall, light) {
  const left = middle - (COLUMN >> 1);
  const top = Math.round(wall * 0.5);
  paintStones(sheet, { x: left, y: top, width: COLUMN, height: wall - top }, { light, stone: { width: COLUMN * 2, height: 7 } });
  for (let y = top; y < wall; y++) {
    sheet.put(left, y, RIM[light(left, y)]);
    if (hasDot(left, y, 0.5)) sheet.put(left + COLUMN - 1, y, IRON[0]);
  }
  sheet.box(left - 2, top, COLUMN + 4, 1, RIM[light(middle, top)]);
  sheet.box(left - 2, top + 1, COLUMN + 4, 2, CEILING[light(middle, top)]);
}

/** A half-round window high up in the wall, with bars. What is behind it stays empty: the sky with the moon. */
export function paintGrate(sheet, { x: middle, top, bottom, half }, light) {
  for (let y = top - 3; y < bottom; y++) {
    const outer = roundEdge(y - top + 3, half + 3, bottom - top + 3);
    sheet.box(middle - outer, y, outer * 2 + 1, 1, CEILING[1]);
    for (const x of [middle - outer, middle + outer]) sheet.put(x, y, RIM[light(x, y)]);
  }
  for (let y = top; y < bottom; y++) {
    const edge = roundEdge(y - top, half, bottom - top);
    for (let x = -edge; x <= edge; x++) {
      const bar = (x + BAR * 20 + (BAR >> 1)) % BAR;
      sheet.put(middle + x, y, bar === 0 ? IRON[0] : bar === 1 ? IRON[1] : 0);
    }
  }
  sheet.box(middle - half - 5, bottom, half * 2 + 11, 1, RIM[light(middle, bottom)]);
  sheet.box(middle - half - 5, bottom + 1, half * 2 + 11, 2, CEILING[1]);
}

function roundEdge(down, half, height) {
  const rises = Math.min(half, height * 0.85);
  const part = Math.min(1, down / rises);
  return Math.round(half * Math.sqrt(1 - (1 - part) ** 2));
}
