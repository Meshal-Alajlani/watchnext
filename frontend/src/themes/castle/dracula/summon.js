import { Appearance } from './Appearance.js';
import { Dracula } from './Dracula.js';
import { Flock } from './Flock.js';
import { Move } from './Move.js';
import { SECRET_MOVE, STANDING, STILL } from './states/names.js';
import { SecretMove } from './states/SecretMove.js';
import { ShyMove } from './states/ShyMove.js';
import { Standing } from './states/Standing.js';
import { Still } from './states/Still.js';

// How many breaths there are between two secret moves. His shadow can't wait so long.
const HIS_BREATHS = { fewest: 5, most: 8 };
const ITS_BREATHS = { fewest: 2, most: 4 };

/** Puts him together. Only this file knows which states there are. art: sheets and timings. */
export function summon(art, { isCalm = false, random = Math.random } = {}) {
  const flock = new Flock(art.bats, art.batSheet);
  const secret = new SecretMove(new Move(art.secret, art.secretTiming), burstOf(art.secretTiming), (late) => flock.release(late));
  return new Appearance(comeAs(art, secret, HIS_BREATHS, { isCalm, random }), flock);
}

/** Puts his shadow together: it moves when it wants, not when he does, and lets out no bats. art: see shadowsOf.js */
export function summonShadow(art, { isCalm = false, random = Math.random } = {}) {
  const secret = new ShyMove(new Move(art.secret, art.secretTiming), burstOf(art.secretTiming), () => {});
  return new Appearance(comeAs(art, secret, ITS_BREATHS, { isCalm, random }), new Flock([], art.batSheet));
}

function comeAs(art, secret, { fewest, most }, { isCalm, random }) {
  const breath = new Move(art.standing, art.standingTiming);
  const breathsUntilMove = () => fewest + Math.floor(random() * (most - fewest + 1));
  const states = {
    [STANDING]: new Standing(breath, breathsUntilMove),
    [SECRET_MOVE]: secret,
    [STILL]: new Still(breath),
  };
  return new Dracula(states, isCalm ? STILL : STANDING);
}

/** When the cape opens. */
const burstOf = ({ milliseconds, burst }) => milliseconds.slice(0, burst).reduce((sum, ms) => sum + ms, 0);
