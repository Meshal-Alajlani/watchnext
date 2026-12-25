// A cinema in the dark: one warm light, metal that catches some of it, and red cloth. What is on is lit, what is off is metal.

export const DARK = '#08080a';
export const PANEL = '#121116';
export const METAL = { shade: '#201e26', body: '#35323f', edge: '#5b5666', light: '#8d879a', dust: '#a8a0ae' };
export const BEAM = { white: '#fffdf4', core: '#fff4d6', body: '#e8c872', shade: '#9a7a3a', deep: '#3e3220' };
export const CLOTH = { deep: '#2f1420', shade: '#5e2430', body: '#a63d40', lit: '#c65f50' };
export const GREEN = { body: '#6fbf8b', shade: '#3f8060' };
/** The steps of the hall, from the screen down to the last row. */
export const FLOORS = ['#08080a', '#0b0a0e', '#0d0b10', '#0b0a0e', '#09080b'];

/** What boards and buttons are made of, see pixel/frames.js. Buttons get frames of their own, see keys.js. */
export const MATERIAL = {
  panel: PANEL,
  raised: METAL.shade,
  line: METAL.body,
  rim: METAL.edge,
  dark: DARK,
  well: { fill: DARK, top: METAL.body, side: METAL.body },
  warn: { fill: CLOTH.shade, top: CLOTH.lit, side: CLOTH.body, line: CLOTH.deep },
  light: BEAM.body,
  litLine: BEAM.shade,
  main: { rest: BEAM.core, up: BEAM.white, down: BEAM.body },
  like: GREEN.body,
  dislike: '#d9777a',
  tints: { light: '#ffffff', shade: '#2a1a10' },
};
