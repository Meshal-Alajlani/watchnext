import { FLAME, MATERIAL } from '../castle/colors.js';
import { shadesOf } from '../castle/drawing/light.js';

// Inside the castle there is no moon, only candles: brown wood and old gold. Red is what cloth is made of.

/** Behind the rows, from the first one down to the crypt. */
export const FLOORS = ['#0d0806', '#100a07', '#120a08', '#120909', '#0e0608'];

/** What holds a candle. */
export const METAL = '#86602f';

/** What boards and buttons are made of, see pixel/frames.js. */
export const WOODEN = {
  ...MATERIAL,
  panel: '#19100b',
  raised: '#261810',
  line: '#4a3120',
  rim: '#8a6233',
  dark: '#070403',
  well: { fill: '#0c0705', top: '#040201', side: '#2c1d13' },
  litLine: '#7a5327',
  light: FLAME.body,
};

// From the dark to the full light of a candle.
export const WALL = shadesOf(['#110a07', '#20140e', '#3a2416']);
export const LINES = shadesOf(['#1a100b', '#30200f', '#5e3f20']); // the carving on the walls
export const PANEL = shadesOf(['#160d09', '#2b1a11', '#573520']);
export const GROOVE = shadesOf(['#0c0705', '#180e09', '#331e12']);
export const GILT_COLORS = ['#3f2a16', '#86602f', '#d8a656'];
export const GILT = shadesOf(GILT_COLORS);
export const GILT_SHADE = shadesOf(['#25180d', '#4f361a', '#8f6630']);
export const CLOTH = shadesOf(['#2f0a11', '#641521', '#a02530']);
export const CLOTH_SHADE = shadesOf(['#1c060b', '#420d17', '#711824']);
export const BOARDS = shadesOf(['#0f0906', '#22140d', '#452a18']);
export const NONE = shadesOf(FLOORS)[0];
