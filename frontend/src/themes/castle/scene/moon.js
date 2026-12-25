import { DRACULA } from '../dracula/size.js';

/** @typedef {{x: number, y: number, radius: number}} Moon */

/**
 * Where the moon stands. It's the same spot on almost every page, so on the way from one to the next only the ground changes.
 * @returns {Moon}
 */
export function moonOver({ width, isWide, quiet }, wall) {
  const radius = Math.min(isWide ? 32 : 24, Math.round(wall * 0.36));
  if (!isWide) return { x: width - DRACULA.right, y: Math.min(wall - 40, 46), radius }; // where he has room before it
  const free = Math.max(...quiet.map((area) => area.right).filter((right) => right < width * 0.7)) + radius + 22;
  return { x: Math.max(Math.round(width * 0.46), free), y: wall - radius - 8, radius };
}
