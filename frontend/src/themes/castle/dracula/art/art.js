import batSheet from './bats.png';
import { BATS } from './batsInCape.js';
import secret from './secret.png';
import standing from './standing.png';
import { SECRET_MOVE, STANDING } from './timings.js';

let art = null;

/** His pictures, with how long each of them stays. They are loaded once, and only when somebody wants to see him. */
export function loadArt() {
  art ??= load().catch((error) => {
    art = null; // the next one may try again
    throw error;
  });
  return art;
}

async function load() {
  const [standingSheet, secretSheet, bats] = await Promise.all([standing, secret, batSheet].map(pictureOf));
  return { standing: standingSheet, standingTiming: STANDING, secret: secretSheet, secretTiming: SECRET_MOVE, batSheet: bats, bats: BATS };
}

async function pictureOf(url) {
  const picture = new Image();
  picture.src = url;
  await picture.decode();
  return picture;
}
