import '../pixel/styles/index.css';
import { colorBrowserBar } from '../pixel/browserBar.js';
import { setVariables } from '../pixel/cssVariables.js';
import { endAll, followEach } from '../pixel/follow.js';
import { answerChanges } from '../pixel/moves/answers.js';
import { followPresses } from '../pixel/presses.js';
import { startPixels } from '../pixel/start.js';
import { DARK } from './colors.js';
import { threadFilm } from './details/filmStrip.js';
import { openStage } from './details/stage.js';
import { Hall } from './hall/Hall.js';
import { showTheEnd } from './hall/theEnd.js';
import { ICONS, LOGO } from './icons.js';
import { LIGHTS } from './moves/answers.js';
import { closeCurtainOnClick } from './moves/curtainCloses.js';
import { signs } from './signs.js';
import './styles/colors.css';
import './styles/navigation.css';
import './styles/buttons.css';
import './styles/cards.css';
import './styles/strips.css';
import './styles/motion.css';

/**
 * Projection Booth: you sit in the dark beside the projector, and what you choose is what gets the light. Every row of the
 * page is a strip of film.
 * @type {import('../ThemeSwitch.js').Look}
 */
export default { icons: ICONS, logo: LOGO, start };

function start({ moments }) {
  const endPixels = startPixels();
  const removeSigns = setVariables(signs());
  const hall = new Hall();
  return endAll([
    followEach('.Layout__shell > footer', showTheEnd),
    followEach('.HomeHero__hero', (hero) => openStage(hero, '.HomeHero__heroPoster')),
    followEach('.Tonight__card', (card) => openStage(card, '.Tonight__poster')),
    followEach('.ProgressLine__line', threadFilm),
    answerChanges(moments, LIGHTS),
    closeCurtainOnClick(),
    followPresses(() => hall.projectors, () => hall.run()),
    colorBrowserBar(DARK),
    () => hall.end(),
    removeSigns,
    endPixels,
  ]);
}
