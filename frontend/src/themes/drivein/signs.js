import { wavesFrom } from '../pixel/chance.js';
import { mix } from '../pixel/colors.js';
import { framesOf } from '../pixel/frames.js';
import { bothHalves, pictureUrl, rowsOf } from '../pixel/letters.js';
import { SUN } from './palettes.js';

const DARK = '#070b19';
const PAPER = '#f1eee6';

const FLAG = rowsOf('p pffff pfffffff pgggggg pgggg p p p p ppp');
const FLAG_IN_THE_WIND = [...rowsOf('p pff..ff pfffffff pggggggg p..ggg'), ...FLAG.slice(5)];
const PEAK = rowsOf('...#... ..###.. .#####. #######');
const PEAK_WITH_FLAG = rowsOf(`............p......... ............pfff...... ............pggg...... ............p......... ...........www........
  ..........wwbbb....... .........dddbbbb...... .......ddddddbbbbb.... ....ddddddddddbbbbbbb.`);
const BANNER = bothHalves(
  rowsOf('kK..... kKttttt kKfffff kKfffff kKfffff kKfffff kKfffff kKfffff kKmmmmm kKlllll kK.....'),
  1,
);
const PENNANT = [...[0, 2, 2, 1, 0, 0, 0, 1, 2, 2].map((more) => `pp${'f'.repeat(11 + more)}`), 'ppggggggggggg', 'pp', 'pp', 'pp'];

/** The colors of everything made of wood: boards, bars, buttons. They take a little of the sky. */
export function woodOf(palette) {
  const inTheSky = (color) => mix(color, palette.sky[6], palette.tint);
  return { panel: inTheSky('#151d38'), raised: inTheSky('#1d2740'), line: inTheSky('#33406a') };
}

/** Every picture and color the styles use, as CSS variables. */
export function signsFor(palette) {
  const wood = woodOf(palette);
  const { panel, line } = wood;
  const { rim } = palette;
  const cloth = { p: '#a3b0ce', f: SUN, g: '#c98a2b' };

  return {
    ...framesOf({
      ...wood,
      rim,
      dark: DARK,
      well: { fill: '#0c132a', top: '#050814', side: '#1c2546' },
      warn: { fill: '#3a1f33', top: '#c4566a', side: '#7a3348', line: '#5e2a40' },
      light: SUN,
      litLine: '#5b5648',
      main: { rest: SUN, up: '#ffd778', down: '#e8b244' },
      like: '#6ccb8f',
      dislike: '#e8636b',
      tints: { light: '#fffbe6', shade: '#2a0f1e' },
    }),
    'px-text-quiet': palette.quietText,
    'px-banner': pictureUrl(BANNER, { k: '#e0a05a', K: '#7d4f2c', t: '#7d8fd0', f: '#26325e', m: '#1f2950', l: '#0f1532' }),
    'px-mark': pictureUrl(PEAK, { '#': SUN }),
    'px-sheet-edge': ridgeUrl({ top: rim, spots: mix(panel, line, 0.7), fill: panel }),
    'dv-flag': pictureUrl(FLAG, cloth),
    'dv-flag-wind': pictureUrl(FLAG_IN_THE_WIND, cloth),
    'dv-nav-peak': pictureUrl(PEAK_WITH_FLAG, { p: PAPER, f: SUN, g: '#c98a2b', w: '#ffffff', d: mix(rim, panel, 0.55), b: rim }),
    'dv-pennant': pictureUrl(PENNANT, { p: PAPER, f: '#6ccb8f', g: '#3b8f69' }),
  };
}

/** The upper edge of a sheet: a strip of hills that repeats, so its end has to meet its start. */
function ridgeUrl({ top, spots, fill }) {
  const [width, height, meeting] = [97, 9, 12];
  const waves = wavesFrom(12);
  const heightAt = (x) => {
    const at = x < width - meeting ? x / 11 : (x / 11) * (1 - (x - width + meeting) / meeting);
    return Math.round(1 + (height - 4) * waves(at));
  };
  const letterAt = (x, y) => {
    const depth = y - heightAt(x);
    if (depth < 0) return '.';
    if (depth === 0) return 't';
    return depth < 2 && waves(x * 0.3 + 70) > 0.45 ? 's' : 'f';
  };
  const rows = Array.from({ length: height }, (_, y) => Array.from({ length: width }, (_, x) => letterAt(x, y)).join(''));
  return pictureUrl(rows, { t: top, s: spots, f: fill });
}
