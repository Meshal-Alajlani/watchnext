import { inkOf, mix } from '../../pixel/colors.js';
import { bothHalves, rowsOf } from '../../pixel/letters.js';

export const CAR = { width: 22, height: 12 };

const CARS = [
  '.....oooooo ....ohhhhhh ...ohwwwwww ...obwwwwvv ..oowwwwvvw .ohhhhhhhhh ohbbbbbbbbb orrbbbbbbpp orrdbbbbbpp occcccccccc .oddddddddd .ttt.......',
  '...oooooooo ..ohhhhhhhh ..obbbbbbbb ..obwwwwwww ..obwwwwvvw ..obwwwvvww .ohbbbbbbbb .orbbbbbbpp .orbdbbbbpp .occccccccc ..odddddddd ..tt.......',
  '........... .....oooooo ....ohhhhhh ....obwwwww ....obwwwvv .oooooooooo ohhhhhhhhhh orbbbbbbbbb orbbddddddd obbbbbbbbpp occcccccccc .ttt.......',
].map((half) => bothHalves(rowsOf(half)));

// Light, middle, dark.
const PAINTS = [['#79c0b4', '#3f8f8d', '#28606b'], ['#e6b27c', '#bd6b4c', '#7e3f43'], ['#efe2c0', '#c4ad8c', '#86766f'], ['#8fb0e6', '#5273b4', '#364b85']];
const DIM = { night: 0.5, dawn: 0.28, day: 0, sunset: 0.3 };
const NIGHT = '#05070f';

/**
 * A parked car, seen from behind. In the dark only its edges catch the light of the screen.
 * @param {{kind: number, paint: number, brakes?: boolean}} car
 */
export function paintCar(sheet, x, y, { kind, paint, brakes = false }, palette) {
  const dim = DIM[palette.phase];
  const shade = palette.hill[3];
  const [light, body, dark] = PAINTS[paint].map((color, i) => mix(color, shade, i ? dim : dim * 0.35));
  if (brakes) {
    const glow = inkOf(mix('#c23a3a', shade, 0.45));
    sheet.box(x - 1, y + 6, 4, 5, glow);
    sheet.box(x + 19, y + 6, 4, 5, glow);
  }
  sheet.stamp(CARS[kind], x, y, {
    o: mix(dark, NIGHT, 0.6), // outline
    h: light,
    b: body,
    d: dark,
    w: mix(palette.sky[7], NIGHT, 0.35), // window
    v: mix(palette.sky[4], NIGHT, 0.1), // the sky in it
    r: brakes ? '#ff5a4d' : mix('#a83a3f', shade, dim),
    c: mix('#cfd3dc', shade, dim), // bumper
    p: mix('#f1e7c8', shade, dim), // plate
    t: '#07090f', // tyre
  });
}

/** The post beside a parking place, with the loudspeaker on it. */
export function paintSpeaker(sheet, x, y, palette) {
  const [, middle, dark] = palette.steel.map(inkOf);
  sheet.box(x + 1, y + 1, 1, 8, middle);
  sheet.box(x, y, 3, 3, dark);
}
