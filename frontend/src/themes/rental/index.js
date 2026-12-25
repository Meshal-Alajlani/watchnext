import '../pixel/styles/index.css';
import { colorBrowserBar } from '../pixel/browserBar.js';
import { setVariables } from '../pixel/cssVariables.js';
import { endAll, followEach } from '../pixel/follow.js';
import { answerChanges } from '../pixel/moves/answers.js';
import { startPixels } from '../pixel/start.js';
import { WALLS } from './colors.js';
import { openDisplay, openTonight } from './details/display.js';
import { fillRentalCard } from './details/rentalCard.js';
import { hangTabLamp } from './details/tabLamp.js';
import { ICONS, LOGO } from './icons.js';
import { HANDS } from './moves/answers.js';
import { switchLampsOnClick } from './moves/switchLamps.js';
import { openBackDoor } from './shop/backDoor.js';
import { Shop } from './shop/Shop.js';
import { signs } from './signs.js';
import './styles/colors.css';
import './styles/navigation.css';
import './styles/cards.css';
import './styles/shelves.css';
import './styles/motion.css';

/**
 * Night Rental: a small video shop after closing time, while it rains outside. Every row of the page is a shelf with
 * tapes, and every answer to a title is something that the hands of the shop do with it.
 * @type {import('../ThemeSwitch.js').Look}
 */
export default { icons: ICONS, logo: LOGO, start };

function start({ moments }) {
  const endPixels = startPixels();
  const removeSigns = setVariables(signs());
  const shop = new Shop();
  return endAll([
    followEach('.Layout__shell > footer', openBackDoor),
    followEach('.TabBar__bar', hangTabLamp),
    followEach('.HomeHero__hero', openDisplay),
    followEach('.Tonight__card', openTonight),
    followEach('.ProgressLine__line', fillRentalCard),
    answerChanges(moments, HANDS),
    switchLampsOnClick(shop),
    colorBrowserBar(WALLS.plaster[0]),
    () => shop.end(),
    removeSigns,
    endPixels,
  ]);
}
