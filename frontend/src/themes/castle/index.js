import { castleWith } from './castle.js';
import { withPowers } from './opening/opening.js';
import { cellar } from './places/cellar/cellar.js';
import { front } from './places/front/front.js';
import { gate } from './places/gate/gate.js';
import { library } from './places/library/library.js';
import { roof } from './places/roof/roof.js';
import { room } from './places/room/room.js';
import { Walk } from './places/Walk.js';

const STOPS = [
  ['/', room],
  ['/tv', gate],
  ['/anime', roof],
  ['/search', library],
  ['/watchlist', cellar],
];

/** Dracula's Castle: his room, and around it the gate, the roofs, the library and the cellar. */
export default castleWith({ walk: new Walk(STOPS, front), opening: withPowers });
