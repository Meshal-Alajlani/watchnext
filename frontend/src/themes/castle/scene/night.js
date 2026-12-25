import { hasDot, randomFrom, wavesFrom } from '../../pixel/chance.js';
import { inkOf, mix } from '../../pixel/colors.js';
import { isInside } from '../../pixel/page.js';
import { PixelSheet } from '../../pixel/PixelSheet.js';
import { MOON, NIGHT } from '../colors.js';
import { isLit, moonPhase } from './moonPhase.js';

const HALO = [6, 15, 28]; // how far each ring of light reaches from the moon
const CRATERS = [[-0.3, -0.22, 0.24], [0.2, 0.05, 0.3], [0.45, 0.3, 0.2], [-0.12, 0.52, 0.18], [0.36, -0.5, 0.13], [-0.6, 0.24, 0.12]]; // x, y, radius

/** The sky with a few stars, and the moon as it is tonight. */
export function paintNight(plan) {
  const sheet = new PixelSheet(plan.width, plan.foot);
  paintSky(sheet, plan);
  scatterStars(sheet, plan);
  paintHalo(sheet, plan.moon);
  paintMoon(sheet, plan.moon, moonPhase());
  return sheet;
}

function paintSky(sheet, { wall }) {
  const inks = NIGHT.map(inkOf);
  for (let y = 0; y < sheet.height; y++) {
    const at = Math.min(inks.length - 1, (y / wall) ** 1.4 * (inks.length - 0.6));
    const band = Math.floor(at);
    for (let x = 0; x < sheet.width; x++) {
      const isNext = hasDot(x, y, (at - band - 0.55) * 2.2);
      sheet.put(x, y, inks[Math.min(inks.length - 1, band + (isNext ? 1 : 0))]);
    }
  }
}

function scatterStars(sheet, { width, wall, moon, quiet }) {
  const random = randomFrom(77);
  const inks = ['#5d4e78', '#8f7f9f', '#3a2f4c'].map(inkOf);
  for (let n = 0; n < (width * wall) / 620; n++) {
    const [x, y, kind] = [Math.floor(random() * width), Math.floor(random() * wall * 0.8), Math.floor(random() * 3)];
    if (Math.hypot(x - moon.x, y - moon.y) < moon.radius + 12 || isInside(quiet, x, y)) continue;
    sheet.put(x, y, inks[kind]);
  }
}

function paintHalo(sheet, { x: middleX, y: middleY, radius }) {
  const reach = radius + HALO.at(-1);
  const inks = [0.55, 0.32, 0.16].map((part) => inkOf(mix(NIGHT[3], MOON.glow, part + 0.2)));
  eachAround(sheet, middleX, middleY, reach, (x, y, distance) => {
    const ring = HALO.findIndex((far) => distance - radius < far);
    if (ring < 0) return;
    const inner = ring ? HALO[ring - 1] : 0;
    const part = (distance - radius - inner) / (HALO[ring] - inner);
    if (hasDot(x, y, 0.85 - ring * 0.22 - part * 0.3)) sheet.put(x, y, inks[ring]);
  });
}

function paintMoon(sheet, { x: middleX, y: middleY, radius }, phase) {
  const inks = Object.fromEntries(Object.entries(MOON).map(([name, color]) => [name, inkOf(color)]));
  const waves = [wavesFrom(4), wavesFrom(8)];
  eachAround(sheet, middleX, middleY, radius, (x, y, distance) => {
    const [dx, dy] = [x - middleX, y - middleY];
    const halfRow = Math.sqrt(radius * radius - dy * dy);
    if (!isLit(phase, dx + (hasDot(x, y, 0.5) ? 1 : -1), halfRow)) {
      sheet.put(x, y, distance > radius - 1.2 ? inks.glow : inks.dark);
      return;
    }
    const rough = (waves[0](x / 5 + y / 11) + waves[1](y / 4 - x / 13)) / 2;
    const isSpot = CRATERS.some(([cx, cy, size]) => Math.hypot(dx / radius - cx, dy / radius - cy) < size + (rough - 0.5) * 0.45);
    const shade = (dx + dy) / radius / 2 + distance / radius; // the light comes from the upper left
    if (shade > 1.32 || (shade > 1.12 && hasDot(x, y, 0.5))) sheet.put(x, y, inks.edge);
    else if (isSpot) sheet.put(x, y, inks.spots);
    else if (dx + dy < -radius * (1.02 - rough * 0.3)) sheet.put(x, y, inks.light);
    else sheet.put(x, y, inks.body);
  });
}

function eachAround(sheet, middleX, middleY, radius, paint) {
  for (let y = Math.max(0, middleY - radius); y <= Math.min(sheet.height - 1, middleY + radius); y++) {
    for (let x = Math.max(0, middleX - radius); x <= Math.min(sheet.width - 1, middleX + radius); x++) {
      const distance = Math.hypot(x - middleX, y - middleY);
      if (distance < radius + 0.4) paint(x, y, distance);
    }
  }
}
