import { inkOf } from '../../pixel/colors.js';

/** One pine: shelves of branches that get wider towards the ground, with the light on their right. colors: [light, middle, dark] */
export function paintPine(sheet, x, y, height, random, colors) {
  const [light, middle, dark] = colors.map(inkOf);
  const shelf = height > 14 ? 4 : 3;
  sheet.box(x, y - 1, 1, 2, dark);
  for (let j = 0; j < height; j++) {
    const part = j / height;
    const inShelf = (j % shelf) / shelf;
    const right = Math.max(j ? 1 : 0, Math.round(part * height * 0.2 + inShelf * (1.4 + part * height * 0.13) - 0.3));
    const left = right + (random() < 0.25 ? 1 : 0);
    const lit = right - 1 - (j % shelf === shelf - 1 ? 1 : 0);
    for (let i = -left; i <= right; i++) {
      const ink = i > lit && j > 1 ? light : i > -left * 0.35 ? middle : dark;
      sheet.put(x + i, y - height - 1 + j, ink);
    }
  }
}
