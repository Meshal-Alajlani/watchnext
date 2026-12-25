import { brushInside } from '../../pixel/brush.js';
import { hasDot, randomFrom } from '../../pixel/chance.js';
import { DARK, LIGHT, RED, TEAL, WOOD } from '../colors.js';

const NIGHT = { sky: '#161d38', low: '#27305a', glow: '#45406b', far: '#212a4a', house: '#0f1426', roof: '#2c365c', road: '#1c2444', curb: '#4b5a86' };
const ROAD = 7;
const WITH_SHOP = 70; // from this width there is room for the shop across the road

/** The street outside: far houses, a shop that is still lit, a street lamp, and wet asphalt. */
export function paintStreet(anyBrush, area, seed = 5) {
  const brush = brushInside(area, anyBrush);
  const random = randomFrom(seed);
  const between = (from, to) => from + Math.floor(random() * (to - from));
  const { x, y, width, height } = area;
  const road = y + height - ROAD;
  paintSky(brush, area, road);
  paintFarHouses(brush, area, road, between);
  paintHouses(brush, area, road, between, random);
  if (width > WITH_SHOP) paintLitShop(brush, x + Math.round(width * 0.18), road);
  brush(NIGHT.road, x, road, width, ROAD);
  brush(NIGHT.curb, x, road, width);
  for (let i = 0; i < width / 12; i++) brush(NIGHT.roof, x + between(0, width - 9), road + between(3, 6), between(4, 9));
  if (width > WITH_SHOP) paintReflection(brush, x + Math.round(width * 0.18), road);
  paintStreetLamp(brush, x + Math.round(width * (width > WITH_SHOP ? 0.74 : 0.4)), y + Math.min(12, Math.round(height * 0.3)), road);
}

function paintSky(brush, { x, y, width, height }, road) {
  brush(NIGHT.sky, x, y, width, height);
  for (const [from, color] of [[0.35, NIGHT.low], [0.6, NIGHT.glow]]) {
    const top = y + Math.round(height * from);
    brush(color, x, top, width, road - top);
  }
}

function paintFarHouses(brush, { x, width, height }, road, between) {
  for (let at = x - between(0, 6); at < x + width; ) {
    const wide = between(7, 14);
    const high = between(height * 0.36, height * 0.56);
    brush(NIGHT.far, at, road - high, wide, high);
    at += wide;
  }
}

function paintHouses(brush, { x, width, height }, road, between, random) {
  for (let at = x - between(2, 8); at < x + width; ) {
    const wide = between(14, 22);
    const top = road - between(height * 0.22, height * 0.38);
    brush(NIGHT.house, at, top, wide, road - top);
    brush(NIGHT.roof, at, top, wide);
    for (let floor = top + 3; floor < road - 3; floor += 4) {
      const first = between(0, 3);
      for (let i = first; i <= first + between(0, 3) && i * 3 + 4 < wide; i++) {
        brush(random() < 0.7 ? WOOD.top : TEAL.shade, at + 2 + i * 3, floor, 2, 2);
      }
    }
    at += wide + between(0, 7);
  }
}

function paintLitShop(brush, x, road) {
  brush(NIGHT.house, x, road - 12, 28, 12);
  for (let i = 0; i < 30; i++) brush(i % 4 < 2 ? RED.body : TEAL.body, x - 1 + i, road - 11, 1, i % 4 < 2 ? 3 : 2); // its awning
  brush(WOOD.edge, x + 2, road - 7, 15, 6);
  brush(LIGHT.body, x + 3, road - 6, 13, 4);
  brush(WOOD.body, x + 5, road - 4, 3, 2);
  brush(WOOD.body, x + 11, road - 5, 2, 3);
  brush(WOOD.body, x + 20, road - 7, 6, 7);
  brush(LIGHT.body, x + 21, road - 6, 4, 3);
}

function paintReflection(brush, x, road) {
  brush(WOOD.edge, x + 4, road + 2, 11);
  brush(WOOD.body, x + 6, road + 4, 8);
}

/** With a ring of light around it, because of the rain. */
function paintStreetLamp(brush, x, y, road) {
  for (let j = -5; j <= 6; j++) {
    for (let i = -6; i <= 6; i++) {
      const distance = Math.hypot(i, j);
      if (distance < 2.9) brush(WOOD.top, x + i, y + j);
      else if (distance < 4.6 || (distance < 5.6 && hasDot(x + i, y + j, 0.5))) brush('#7a5a62', x + i, y + j);
    }
  }
  brush(DARK, x + 4, y - 2, 1, road - y + 2);
  brush(DARK, x + 3, road - 1, 3);
  brush(DARK, x - 2, y - 3, 6);
  brush(LIGHT.core, x - 1, y - 2, 3, 2);
  brush(LIGHT.body, x - 2, road + 1, 5);
  brush(WOOD.top, x - 1, road + 3, 4);
}
