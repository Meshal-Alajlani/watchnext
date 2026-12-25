import '../pixel/styles/index.css';
import { colorBrowserBar } from '../pixel/browserBar.js';
import { setVariables } from '../pixel/cssVariables.js';
import { endAll, followEach } from '../pixel/follow.js';
import { answerChanges } from '../pixel/moves/answers.js';
import { startPixels } from '../pixel/start.js';
import { phaseNow } from './clock.js';
import { openPickHill } from './details/pickHill.js';
import { hangRope } from './details/seasonRope.js';
import { raiseRidge } from './details/tabRidge.js';
import { ICONS, LOGO } from './icons.js';
import { openEndOfPage } from './landscape/endOfPage.js';
import { forestSigns } from './landscape/forest.js';
import { Landscape } from './landscape/Landscape.js';
import { windMoves } from './moves/answers.js';
import { changeFilms } from './moves/tonight.js';
import { PALETTES } from './palettes.js';
import { signsFor } from './signs.js';
import './styles/colors.css';
import './styles/navigation.css';
import './styles/cards.css';
import './styles/ground.css';
import './styles/motion.css';

/**
 * Hill Drive-In: an open-air cinema on a mountainside. The sky follows the visitor's clock, the wind moves things, and
 * scrolling down is a walk down the hill.
 * @type {import('../ThemeSwitch.js').Look}
 */
export default { icons: ICONS, logo: LOGO, start };

function start({ moments }) {
  const endPixels = startPixels();
  let phase = phaseNow();
  let end = open(PALETTES[phase], moments);

  /** Somebody who comes back to the site in the evening finds the evening. */
  const onReturn = () => {
    if (document.hidden || phaseNow() === phase) return;
    end();
    phase = phaseNow();
    end = open(PALETTES[phase], moments);
  };
  document.addEventListener('visibilitychange', onReturn);
  return () => {
    document.removeEventListener('visibilitychange', onReturn);
    end();
    endPixels();
  };
}

/** Everything the theme consists of, at one time of day. */
function open(palette, moments) {
  const removeSigns = setVariables({ ...signsFor(palette), ...forestSigns(palette) });
  const landscape = new Landscape(palette);
  return endAll([
    removeSigns,
    colorBrowserBar(palette.sky.at(-1)),
    () => landscape.end(),
    followEach('.Layout__shell > footer', (footer) => openEndOfPage(footer, palette)),
    followEach('.TabBar__bar', (bar) => raiseRidge(bar, palette)),
    followEach('.HomeHero__hero', (hero) => openPickHill(hero, palette)),
    followEach('.ProgressLine__line', hangRope),
    answerChanges(moments, windMoves(palette)),
    changeFilms(landscape),
  ]);
}
