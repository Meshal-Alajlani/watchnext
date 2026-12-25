import { inkOf, mix } from '../../pixel/colors.js';
import { rowsOf } from '../../pixel/letters.js';

const THREE = rowsOf('.###. #...# ....# ..##. ....# #...# .###.');
const FRAME = 2; // the edge around the picture

/** Steel posts from under a board down to the grass, with the light on their right. */
export function paintPosts(sheet, places, y, foot, width, palette) {
  const [light, middle, dark] = palette.steel.map(inkOf);
  for (const x of places) {
    sheet.box(x, y, width, foot - y, middle);
    sheet.box(x + width - 1, y, 1, foot - y, light);
    sheet.box(x, y, width, 2, dark);
  }
}

/** The big screen on its posts, still without a picture. */
export function paintScreen(sheet, { x, y, width, height }, foot, palette) {
  const [light, middle, dark] = palette.steel.map(inkOf);
  const [, cream, , frame] = palette.screen.map(inkOf);
  paintPosts(sheet, [x + 5, x + width - 8], y + height, foot, 3, palette);
  if (foot - y - height > 8) paintBraces(sheet, { x, y: y + height, width, height: foot - y - height }, dark);
  sheet.box(x, y, width, height, dark);
  sheet.box(x + 1, y - 1, width - 2, 1, light);
  sheet.box(x + width - 1, y + 1, 1, height - 2, middle);
  sheet.box(x + 1, y + 1, width - 2, height - 2, frame);
  sheet.box(x + FRAME, y + FRAME, width - 2 * FRAME, height - 2 * FRAME, cream);
  const paintFront = palette.isLit ? paintCountdown : paintPanels;
  paintFront(sheet, { x, y, width, height }, palette);
}

/** Two thin bars that cross between the posts. */
function paintBraces(sheet, { x, y, width, height }, ink) {
  const across = width - 16;
  for (let i = 0; i < across; i++) {
    const down = Math.round((i / across) * (height - 1));
    sheet.put(x + 8 + i, y + down, ink);
    sheet.put(x + width - 9 - i, y + down, ink);
  }
}

/** Off, by day: you see the panels it's made of. */
function paintPanels(sheet, { x, y, width, height }, palette) {
  const [white, , tan] = palette.screen.map(inkOf);
  const seam = inkOf(mix(palette.screen[1], palette.screen[2], 0.45));
  sheet.box(x + 2, y + 2, width - 4, 1, white);
  sheet.box(x + width - 5, y + 2, 3, height - 4, white);
  sheet.box(x + 2, y + height - 4, width - 4, 2, seam);
  for (const part of [0.27, 0.5, 0.73]) sheet.box(x + Math.round(width * part), y + 3, 1, height - 7, seam);
  sheet.box(x + 2, y + height - 3, width - 4, 1, tan);
}

/** On: the countdown before a film. */
function paintCountdown(sheet, { x, y, width, height }, palette) {
  const [white, cream, tan] = palette.screen.map(inkOf);
  const [middleX, middleY] = [x + (width >> 1), y + (height >> 1)];
  const radius = (height >> 1) - 4;
  sheet.box(x + 2, middleY, width - 4, 1, tan);
  sheet.box(middleX, y + 2, 1, height - 4, tan);
  for (let j = -radius; j <= radius; j++) {
    for (let i = -radius; i <= radius; i++) {
      const distance = Math.hypot(i, j);
      if (distance > radius + 0.4) continue;
      const isSwept = i > 0 && j < 0;
      sheet.put(middleX + i, middleY + j, distance > radius - 0.8 ? tan : isSwept ? cream : white);
    }
  }
  sheet.stamp(THREE, middleX - 2, middleY - 3, { '#': palette.screen[3] });
}

/** Light with hard edges around a screen, and on the grass before it. It goes behind what is already on the canvas. */
export function drawGlow(pen, { x, y, width, height }, ground, color, isFlash = false) {
  pen.globalCompositeOperation = 'destination-over';
  pen.fillStyle = color;
  for (const [out, strength] of [[10, 0.1], [5, 0.16]]) {
    pen.globalAlpha = strength + (isFlash ? 0.05 : 0);
    for (let j = -out; j < height + out; j++) {
      const cut = Math.max(0, out - Math.min(j + out, height + out - 1 - j));
      pen.fillRect(x - out + cut, y + j, width + 2 * (out - cut), 1);
    }
  }
  pen.globalAlpha = 0.13;
  for (let j = 0; j < 12; j++) pen.fillRect(x - 2 - (j >> 1) * 5, ground + j, width + 4 + (j >> 1) * 10, 1);
  pen.globalAlpha = 1;
  pen.globalCompositeOperation = 'source-over';
}
