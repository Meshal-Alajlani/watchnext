import { FLAME, MATERIAL } from '../castle/colors.js';

// The castle from the outside, at night: cold, blue stone. Everything warm is behind it.

/** Behind the rows, from the first one down to the crypt. */
export const FLOORS = ['#080a10', '#0a0b12', '#0c0b12', '#0e0a0f', '#0e0608'];

/** What holds a candle. */
export const METAL = '#566384';

export const SLATE = {
  ...MATERIAL,
  panel: '#10141e',
  raised: '#19202e',
  line: '#2f394f',
  rim: '#55658a',
  dark: '#04060a',
  well: { fill: '#07090f', top: '#030508', side: '#1b2230' },
  light: FLAME.body,
  litLine: '#5a4a3c',
};

export const WALL = { stone: '#131825', joint: '#0c1019', edge: '#1a2131', rim: '#3b4866', shade: '#090c13', letters: '#4b5a7c' };
export const GLASS = { lit: '#b9853f', bright: '#e8b86a', dim: '#5e4226', dark: '#070910' };
/** The edge of the moonlight on the wall. */
export const EDGE = ['#d9584c', '#8c2434'];
