import { castleWith } from '../castle/castle.js';
import { cellar } from '../castle/places/cellar/cellar.js';
import { library } from '../castle/places/library/library.js';
import { room } from '../castle/places/room/room.js';
import { Walk } from '../castle/places/Walk.js';
import { bells } from '../halls/rooms/bells/bells.js';
import { dining } from '../halls/rooms/dining/dining.js';
import { door } from '../halls/rooms/door/door.js';
import { portraits } from '../halls/rooms/portraits/portraits.js';
import { stair } from '../halls/rooms/stair/stair.js';
import { theatre } from '../halls/rooms/theatre/theatre.js';
import { Beam } from './beam/Beam.js';
import { seenThrough } from './beam/seenThrough.js';
import { FLOORS, METAL, SLATE } from './colors.js';
import './styles/moon.css';

/** The rooms of both other castles. */
const ROOMS = [
  ['/', stair],
  ['/tv', room],
  ['/anime', theatre],
  ['/search', library],
  ['/watchlist', cellar],
  ['/ratings', portraits],
  ['/upcoming', bells],
  ['/tonight', dining],
];

const beam = new Beam();
const stops = ROOMS.map(([page, inside]) => [page, seenThrough(inside, beam)]);

/**
 * Dracula's Moon: the castle from the outside and the inside at once. The visitor stands before its wall, and where the
 * moon shines on the stone, he sees through it.
 */
export default castleWith({
  walk: new Walk(stops, seenThrough(door, beam), { standsStill: true }),
  dress: { material: SLATE, metal: METAL, floors: FLOORS },
});
