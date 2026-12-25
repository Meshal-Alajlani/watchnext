import { randomFrom } from '../../../pixel/chance.js';
import { inkOf } from '../../../pixel/colors.js';

const [BARK, LIGHT, TWIG] = ['#0b060d', '#8c2f42', '#2a1622'].map(inkOf);
const UP = -Math.PI / 2;

/** A bare, twisted tree. Its branches reach before the moon, and that side of it has the light. */
export function paintTree(sheet, { tree, moon, isWide }) {
  const random = randomFrom(isWide ? 31 : 36);
  const lean = Math.sign(moon.x - tree.x) || -1;
  const grow = ({ x, y, way, length, thick, forks }) => {
    let [atX, atY, angle] = [x, y, way];
    const bend = (random() - 0.5) * 0.09;
    for (let i = 0; i < length; i++) {
      angle += bend + (random() - 0.5) * 0.34;
      if (thick < 3) angle += Math.sin(angle) > 0.1 ? -0.12 * Math.sign(Math.cos(angle) || 1) : 0; // twigs don't hang down
      atX += Math.cos(angle);
      atY += Math.sin(angle);
      const wide = Math.max(1, Math.round(thick * (1 - (i / length) * 0.4)));
      const left = Math.round(atX - wide / 2);
      const isBeforeMoon = Math.hypot(atX - moon.x, atY - moon.y) < moon.radius;
      sheet.box(left, Math.round(atY), wide, 1, wide === 1 && !isBeforeMoon ? TWIG : BARK);
      if (wide > 1) sheet.put(lean < 0 ? left : left + wide - 1, Math.round(atY), LIGHT);
      if (forks > 0 && thick < 5 && random() < 0.07) grow({ x: atX, y: atY, way: angle + (random() < 0.5 ? -1 : 1) * 0.9, length: length * 0.4, thick: 1, forks: 0 });
    }
    if (forks === 0) return;
    const spread = 0.42 + random() * 0.4;
    for (const side of [-1, 1]) {
      grow({ x: atX, y: atY, way: angle + side * spread + lean * side * 0.1, length: length * (0.66 + random() * 0.2), thick: thick * 0.62, forks: forks - 1 });
    }
  };
  grow({ x: tree.x, y: tree.y + 2, way: UP + lean * 0.16, length: isWide ? 26 : 25, thick: isWide ? 9 : 8, forks: 4 });
  for (const [x, wide] of [[-9, 17], [-7, 13], [-5, 10], [-5, 9]].entries()) sheet.box(tree.x + wide[0], tree.y - x, wide[1], 1, BARK); // its roots
}
