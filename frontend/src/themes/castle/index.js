import '../pixel/styles/index.css';
import { colorBrowserBar } from '../pixel/browserBar.js';
import { setVariables } from '../pixel/cssVariables.js';
import { endAll, followEach } from '../pixel/follow.js';
import { answerChanges } from '../pixel/moves/answers.js';
import { startPixels } from '../pixel/start.js';
import { FLOORS } from './colors.js';
import { lightTabs } from './details/candelabrum.js';
import { hangGallery } from './details/gallery.js';
import { fillVial } from './details/vial.js';
import { ICONS, LOGO } from './icons.js';
import { carryLight } from './light/candleLight.js';
import { Visitor } from './light/Visitor.js';
import { POWERS } from './moves/answers.js';
import { closeCloakOnClick } from './moves/cloakCloses.js';
import { comeOutOfMist } from './moves/mist.js';
import { openCrypt } from './rooms/crypt.js';
import { hangBats } from './rooms/sleepers.js';
import { vaultSigns } from './rooms/vault.js';
import { CastleScene } from './scene/CastleScene.js';
import { signs } from './signs.js';
import './styles/colors.css';
import './styles/navigation.css';
import './styles/cards.css';
import './styles/rooms.css';
import './styles/motion.css';

/** The rows with a vault above them, see grounds.css. */
const BELOW_A_VAULT = ['.HomeHero__heroWrap', '.MovieRow__row', '.Movie__facts'].map((before) => `${before} ~ .MovieRow__row`).join();

/**
 * Dracula's Castle: a dark place that the visitor walks down through with a candle, from the battlement to the crypt. What
 * lives there reacts to the light, and every answer to a title is one of the Count's powers.
 * @type {import('../ThemeSwitch.js').Look}
 */
export default { icons: ICONS, logo: LOGO, start };

function start(moments, tally) {
  const visitor = new Visitor();
  const endPixels = startPixels();
  const removeSigns = setVariables({ ...signs(), ...vaultSigns() });
  const scene = new CastleScene(visitor, tally);
  return endAll([
    followEach(BELOW_A_VAULT, (row) => hangBats(row, visitor)),
    followEach('.Layout__shell > footer', (footer) => openCrypt(footer, visitor)),
    followEach('.TabBar__bar', lightTabs),
    followEach('.HomeHero__hero', hangGallery),
    followEach('.HomeHero__heroPoster', comeOutOfMist),
    followEach('.ProgressLine__line', fillVial),
    followEach('.Layout__shell', (shell) => carryLight(shell, visitor)),
    answerChanges(moments, POWERS),
    closeCloakOnClick(),
    colorBrowserBar(FLOORS[0]),
    () => scene.end(),
    () => visitor.end(),
    removeSigns,
    endPixels,
  ]);
}
