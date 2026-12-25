// A closed shop at night: what a lamp reaches is amber, everything else is purple.

export const DARK = '#07050b';
export const WOOD = { shade: '#1c1018', deep: '#3f2430', grain: '#54303a', body: '#6b3e32', lit: '#7d4a38', edge: '#a8643c', top: '#d08a52' };
export const LIGHT = { core: '#ffe7b0', body: '#f2b35a' };
export const PAPER = { light: '#f4ebdd', body: '#ead6a8', shade: '#b08d62', print: '#6b3e32' };
export const TEAL = { light: '#8fd6c8', body: '#3fa7a0', shade: '#2b6f70', deep: '#1d4a52' };
export const PLUM = { deep: '#2a2035', body: '#3a2c48', line: '#4a3550', light: '#6d5478', dust: '#9c8ea8' };
export const GREEN = { body: '#7bc86c', shade: '#2f5e3e', deep: '#14281c' };
export const RED = { body: '#e0605a', shade: '#7a3440', deep: '#33121c' };

/** Each wall in the dark, and in the three steps of a lamp's light. */
export const WALLS = {
  plaster: ['#1a1424', '#271b2c', '#3b2832', '#523738'],
  panels: ['#1d131e', '#2f1d28', '#472b32', '#613d33'],
};
export const COUNTER = { front: '#2a1822', panel: '#321d28', edge: '#4a2c34' };
/** The aisles of the shop, from the counter to the back door. */
export const FLOORS = ['#0e0b14', '#110c16', '#130c14', '#110b12', '#0d0910'];

/** What boards and buttons are made of, see pixel/frames.js. */
export const MATERIAL = {
  panel: '#1a1424',
  raised: PLUM.deep,
  line: PLUM.line,
  rim: PLUM.light,
  dark: DARK,
  well: { fill: '#120d18', top: '#33263f', side: '#33263f' },
  warn: { fill: '#43202e', top: '#b34b4e', side: RED.shade, line: '#5a2736' },
  light: LIGHT.body,
  litLine: WOOD.body,
  main: { rest: LIGHT.body, up: '#ffc877', down: '#d99a45' },
  like: GREEN.body,
  dislike: RED.body,
  tints: { light: '#fff3d0', shade: '#2a0f1e' },
};
/** The same for what is made of wood: the arrows at the end of a shelf. */
export const WOODEN = { ...MATERIAL, panel: WOOD.deep, raised: WOOD.body, line: WOOD.edge, rim: WOOD.top, dark: WOOD.shade };
