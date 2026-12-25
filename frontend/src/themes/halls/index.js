import { castleWith } from '../castle/castle.js';
import { withPowers } from '../castle/opening/opening.js';
import { Walk } from '../castle/places/Walk.js';
import { FLOORS, METAL, WOODEN } from './colors.js';
import { bells } from './rooms/bells/bells.js';
import { clocks } from './rooms/clocks/clocks.js';
import { dining } from './rooms/dining/dining.js';
import { door } from './rooms/door/door.js';
import { maps } from './rooms/maps/maps.js';
import { portraits } from './rooms/portraits/portraits.js';
import { stair } from './rooms/stair/stair.js';
import { theatre } from './rooms/theatre/theatre.js';
import { treasury } from './rooms/treasury/treasury.js';
import './styles/halls.css';

const STOPS = [
  ['/', stair],
  ['/tv', clocks],
  ['/anime', theatre],
  ['/search', maps],
  ['/watchlist', treasury],
  ['/ratings', portraits],
  ['/upcoming', bells],
  ['/tonight', dining],
];

/** Dracula's Halls: the same castle from the inside, by candlelight. Every page is another room. */
export default castleWith({
  walk: new Walk(STOPS, door),
  dress: { material: WOODEN, metal: METAL, floors: FLOORS },
  opening: withPowers,
});
