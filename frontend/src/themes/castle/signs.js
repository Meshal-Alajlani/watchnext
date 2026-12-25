import { framesOf } from '../pixel/frames.js';
import { bothHalves, pictureUrl, rowsOf } from '../pixel/letters.js';
import { BAT, WINGS } from './bat.js';
import { BLOOD, BONE, DARK, EYES, FLAME } from './colors.js';

const WAX = { c: FLAME.core, f: FLAME.body, e: FLAME.edge, w: FLAME.wax, s: FLAME.waxShade };

const CANDLE = rowsOf('...... ...... ...... ..k... ..k... .wwss. .wwws. .wwws. .wwws. .wwws. .kkkk. kkkkkk');
const CANDLE_LIT = rowsOf('..f... ..ff.. .fcfe. .fcfe. ..e... .wwss. .wwws. .wwws. .wwws. .wwws. .kkkk. kkkkkk');
/** What the mouse carries. Its tip is where it points. */
const CURSOR = rowsOf('.k..... kfk.... kffk... kfcfk.. kfcfek. .kfffk. ..kkk.. ..kwsk. ..kwsk. ..kwsk. ..kwsk. ..kwsk. .kssssk ..kkkk.');
const CURSOR_LIT = rowsOf('.k..... kck.... kfck... kfcck.. kfccfk. kfcccfk kffccfk .kfffek ..kkkk. ..kwsk. ..kwsk. ..kwsk. .kssssk ..kkkk.');
const DROP = rowsOf('...b... ..bbb.. ..bbb.. ...b...');
const BITTEN = rowsOf('.d.....d. ddd...ddd ddd...ddd .b.....b. .b.....b. .b....... .b.......');
const PAIR_OF_EYES = rowsOf('ee....ee .eee.eee. ..ee.ee..');
const SCROLL = bothHalves(rowsOf('rR..... rRttttt rRfffff rRfffff rRfffff rRfffff rRfffff rRfffff rRfffff rRlllll rR.....'), 1);
const MERLONS = rowsOf('rrrrrrrrr..... ppppppppp..... ppppppppp..... pppppppppsssss pppppppppppppp');

/** Every picture the styles use, as CSS variables. @param {import('./castle.js').Dress} dress */
export function signs({ material, floors, metal }) {
  const { panel, rim } = material;
  return {
    ...framesOf(material),
    'px-banner': pictureUrl(SCROLL, { r: BLOOD.body, R: BLOOD.deep, t: rim, f: panel, l: DARK }),
    'px-mark': pictureUrl(DROP, { b: FLAME.body }),
    'px-sheet-edge': pictureUrl(MERLONS, { r: rim, s: rim, p: panel }),
    'ct-candle': pictureUrl(CANDLE, { ...WAX, k: metal }),
    'ct-candle-lit': pictureUrl(CANDLE_LIT, { ...WAX, k: metal }),
    'ct-cursor': pictureUrl(CURSOR, { ...WAX, k: DARK }),
    'ct-cursor-lit': pictureUrl(CURSOR_LIT, { ...WAX, k: DARK }),
    'ct-bitten': pictureUrl(BITTEN, { d: '#3a0610', b: BLOOD.bright }),
    'ct-eyes': pictureUrl(PAIR_OF_EYES, { e: EYES }),
    'ct-bat': pictureUrl(besideEachOther(WINGS), { '#': BONE, e: BLOOD.body }),
    ...Object.fromEntries(floors.map((color, i) => [`px-ground-${i}`, color])),
  };
}

/** The pictures of a movement in one row, for an animation in steps. */
const besideEachOther = (frames) => Array.from({ length: BAT.height }, (_, y) => frames.map((rows) => rows[y]).join('..'));
