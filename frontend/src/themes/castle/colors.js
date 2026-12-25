// Two lights in a dark place: the red moon and the candle. Red is what lives, candlelight is where you are.

export const NIGHT = ['#07050b', '#0b0711', '#120917', '#1c0c1d', '#2a0f22', '#3a1327']; // the sky, from the top down
export const MOON = { light: '#d9584c', body: '#b2323b', spots: '#8c2434', edge: '#671a2b', dark: '#1b0d1a', glow: '#4a1424' };
export const STONE = { far: '#230f20', keep: '#0c0710', wall: '#1b1424', joint: '#110c18', brick: '#271d34', rim: '#54476e', redRim: '#7a2c3e' };
/** The walls of the rooms, from the first floor down to the crypt. */
export const FLOORS = ['#0b0810', '#0e0911', '#10090f', '#12080d', '#0e0608'];

export const FLAME = { core: '#ffe9b8', body: '#f0a94e', edge: '#b85a26', wax: '#d9cdc2', waxShade: '#8d7f8a' };
export const BLOOD = { bright: '#e0444a', body: '#b3202f', deep: '#6d1220' };
export const BONE = '#ece2da';
export const EYES = '#ff4a45';
export const DARK = '#050308';

/** What boards and buttons are made of, see pixel/frames.js. */
export const MATERIAL = {
  panel: '#15101c',
  raised: '#1f1729',
  line: '#3b2e4b',
  rim: '#5d4e78',
  dark: DARK,
  well: { fill: '#0a070e', top: '#040206', side: '#241b30' },
  warn: { fill: '#34101d', top: '#b8475a', side: '#6d2339', line: '#54182c' },
  light: FLAME.body,
  litLine: '#5c4234',
  main: { rest: '#a81e2d', up: '#c42c38', down: '#8d1826' },
  like: '#b3202f',
  dislike: '#8f86a3',
  tints: { light: '#ffc9b8', shade: '#12030c' },
};
