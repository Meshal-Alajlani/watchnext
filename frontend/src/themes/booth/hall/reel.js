import { BEAM, DARK, METAL } from '../colors.js';

const HOLES = 3;
const TURNS = 4; // positions, until a hole is where the next one was

export const reelSize = (radius) => radius * 2 + 1;

/** A film reel in one of four positions. One can look through its three holes. */
export function paintReel(brush, left, top, radius, turn) {
  const size = reelSize(radius);
  const holes = Array.from({ length: HOLES }, (_, i) => {
    const angle = ((i * TURNS + (turn % TURNS)) / (HOLES * TURNS)) * Math.PI * 2 - Math.PI / 2;
    return { x: Math.cos(angle) * radius * 0.55, y: Math.sin(angle) * radius * 0.55 };
  });
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const [x, y] = [i - radius, j - radius];
      const isOpen = holes.some((hole) => Math.hypot(x - hole.x, y - hole.y) < radius * 0.27 + 0.3);
      const color = colorAt(x, y, radius, isOpen);
      if (color) brush(color, left + i, top + j);
    }
  }
}

function colorAt(x, y, radius, isOpen) {
  const distance = Math.hypot(x, y);
  if (distance > radius + 0.35) return null;
  if (distance < radius * 0.2) return distance < 1 ? BEAM.core : BEAM.body;
  if (distance < radius * 0.2 + 1) return DARK;
  if (isOpen) return null;
  if (distance > radius - 0.7) return x + y < 0 ? METAL.light : METAL.edge;
  if (distance > radius - 1.7) return METAL.shade;
  return x + y < -radius * 0.35 ? METAL.edge : METAL.body; // the light comes from the upper left
}
