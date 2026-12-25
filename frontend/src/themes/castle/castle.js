import '../pixel/styles/index.css';
import { colorBrowserBar } from '../pixel/browserBar.js';
import { setVariables } from '../pixel/cssVariables.js';
import { endAll, followEach } from '../pixel/follow.js';
import { answerChanges } from '../pixel/moves/answers.js';
import { startPixels } from '../pixel/start.js';
import { FLOORS, MATERIAL } from './colors.js';
import { CountsHours } from './CountsHours.js';
import { lightTabs } from './details/candelabrum.js';
import { hangGallery } from './details/gallery.js';
import { fillVial } from './details/vial.js';
import { ICONS, LOGO } from './icons.js';
import { carryLight } from './light/candleLight.js';
import { Visitor } from './light/Visitor.js';
import { POWERS } from './moves/answers.js';
import { closeCloakOnClick } from './moves/cloakCloses.js';
import { comeOutOfMist } from './moves/mist.js';
import { stripSigns } from './rooms/between.js';
import { openCrypt } from './rooms/crypt/crypt.js';
import { settleAbove } from './rooms/sleepers.js';
import { CastleScene } from './scene/CastleScene.js';
import { signs } from './signs.js';
import './styles/colors.css';
import './styles/navigation.css';
import './styles/cards.css';
import './styles/rooms.css';
import './styles/crypt.css';
import './styles/motion.css';

/** The rows with something between them and what's above, see grounds.css. */
const LOWER_ROWS = ['.HomeHero__heroWrap', '.MovieRow__row', '.Movie__facts'].map((before) => `${before} ~ .MovieRow__row`).join();

/**
 * The colors of a castle.
 * @typedef {object} Dress
 * @property {import('../pixel/frames.js').Material} material  of boards and buttons
 * @property {string} metal  of what holds a candle
 * @property {string[]} floors  behind the rows, from the first one down to the crypt
 */
/** @type {Dress} */
const PLUM = { material: MATERIAL, metal: '#6a5a86', floors: FLOORS };

/**
 * A theme in Dracula's castle: a dark place that the visitor walks down through with a candle, down to the crypt at the
 * end. What lives there reacts to the light, and every answer to a title is one of the Count's powers. The themes differ
 * in the places on the way and in their colors.
 * @param {object} castle
 * @param {import('./places/Walk.js').Walk} castle.walk
 * @param {Dress} [castle.dress]
 * @param {import('./opening/opening.js').Opening} [castle.opening]  how titles open. Without it, like everywhere on the site
 * @returns {import('../ThemeSwitch.js').Look}
 */
export const castleWith = ({ walk, dress = PLUM, opening = null }) => ({
  icons: ICONS,
  logo: LOGO,
  hasSpeed: Boolean(opening?.works()),
  start: (app) => endAll([start(walk, dress, app), opening?.start(app, dress) ?? (() => {})]),
});

function start(walk, dress, { moments, tally }) {
  const betweens = [...new Set(walk.places.map((place) => place.between))];
  const visitor = new Visitor();
  const hours = new CountsHours();
  const endPixels = startPixels();
  const removeSigns = setVariables({ ...signs(dress), ...stripSigns(betweens, dress.floors) });
  const scene = new CastleScene(walk, visitor, tally, hours);
  return endAll([
    followEach(LOWER_ROWS, (row) => settleBetween(row, visitor, walk)),
    followEach('.Layout__shell > footer', (footer) => openCrypt(footer, visitor, hours)),
    followEach('.TabBar__bar', (bar) => lightTabs(bar, dress)),
    followEach('.HomeHero__hero', hangGallery),
    followEach('.HomeHero__heroPoster', comeOutOfMist),
    followEach('.ProgressLine__line', (line) => fillVial(line, dress)),
    followEach('.Layout__shell', (shell) => carryLight(shell, visitor, () => walk.here().place.wall)),
    answerChanges(moments, POWERS),
    closeCloakOnClick(),
    colorBrowserBar(dress.floors[0]),
    () => scene.end(),
    () => visitor.end(),
    removeSigns,
    endPixels,
  ]);
}

/** Puts what belongs to the page's place above a row. */
function settleBetween(row, visitor, walk) {
  const { name, sleepers } = walk.here().place.between;
  row.dataset.between = name;
  return endAll([settleAbove(row, visitor, sleepers), () => delete row.dataset.between]);
}
