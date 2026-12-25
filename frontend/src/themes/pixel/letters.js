// Drawing with letters. A picture is a list of rows like '..##..', where every letter is a color of `colors` and '.' is empty.

/**
 * @typedef {object} Drawing
 * @property {number} width
 * @property {number} height
 * @property {{shape: string, color: string|null}[]} paths  one SVG path for each color. null: the color of the text
 */

/** @returns {Drawing} '#' takes the color of the text when `colors` doesn't say otherwise. */
export function drawingOf(rows, colors = { '#': null }) {
  const shapes = new Map(); // letter => its path
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; ) {
      const letter = row[x];
      const length = runLength(row, x);
      if (letter in colors) shapes.set(letter, `${shapes.get(letter) ?? ''}M${x} ${y}h${length}v1h-${length}z`);
      x += length;
    }
  });
  const paths = [...shapes].map(([letter, shape]) => ({ shape, color: colors[letter] }));
  return { width: Math.max(...rows.map((row) => row.length)), height: rows.length, paths };
}

/** The picture for CSS: url("..."). One of our pixels is two of the screen's. */
export function pictureUrl(rows, colors) {
  const { width, height, paths } = drawingOf(rows, colors);
  const shapes = paths.map(({ shape, color }) => `<path fill='${color}' d='${shape}'/>`).join('');
  const size = `width='${width * 2}' height='${height * 2}' viewBox='0 0 ${width} ${height}'`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' ${size} shape-rendering='crispEdges'>${shapes}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

/** The picture as a small canvas, to draw it onto another one. */
export function spriteOf(rows, colors) {
  const sprite = document.createElement('canvas');
  sprite.width = Math.max(...rows.map((row) => row.length));
  sprite.height = rows.length;
  const pen = sprite.getContext('2d');
  rows.forEach((row, y) => {
    [...row].forEach((letter, x) => {
      if (!colors[letter]) return;
      pen.fillStyle = colors[letter];
      pen.fillRect(x, y, 1, 1);
    });
  });
  return sprite;
}

export function flippedSprite(sprite) {
  const flipped = document.createElement('canvas');
  flipped.width = sprite.width;
  flipped.height = sprite.height;
  const pen = flipped.getContext('2d');
  pen.translate(sprite.width, 0);
  pen.scale(-1, 1);
  pen.drawImage(sprite, 0, 0);
  return flipped;
}

/** 'ab cd' is the short way to write the rows ['ab', 'cd']. */
export const rowsOf = (text) => text.trim().split(/\s+/);

export const mirrored = (rows) => rows.map((row) => [...row].reverse().join(''));

/** An even picture from its left half. shared: how many columns in the middle belong to both halves. */
export const bothHalves = (rows, shared = 0) => rows.map((row) => row + [...row].reverse().slice(shared).join(''));

/** How often the letter at x is repeated from there on. */
function runLength(row, x) {
  let length = 1;
  while (row[x + length] === row[x]) length++;
  return length;
}
