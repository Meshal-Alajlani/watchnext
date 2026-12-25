import { partsOf, within } from './cells.js';

/** @typedef {'joint'|'stone'|'edge'|'sign'} Part  from what hardly takes the light to what takes the most */
/** What is at a pixel of the wall behind the page. Only the light of the candle shows it. @typedef {(x: number, y: number) => Part} Wall */

const CELL = { width: 118, height: 76 }; // one of the pictures in each part of the wall of this size

/** Decorator pattern: any wall, with these pictures here and there. '#' is the picture, '-' a plain place behind it. @param {string[][]} pictures @param {Wall} wall @returns {Wall} */
export function withHidden(pictures, wall) {
  const hiddenAt = partsOf(CELL, (random) => {
    const rows = pictures[Math.floor(random() * pictures.length)];
    return { rows, left: Math.floor(random() * (CELL.width - rows[0].length)), top: Math.floor(random() * (CELL.height - rows.length)) };
  });
  return (x, y) => {
    const { rows, left, top } = hiddenAt(x, y);
    const letter = rows[within(y, CELL.height) - top]?.[within(x, CELL.width) - left];
    if (letter === '#') return 'sign';
    return letter === '-' ? 'joint' : wall(x, y);
  };
}
