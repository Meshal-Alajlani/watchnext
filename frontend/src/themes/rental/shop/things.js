import { rowsOf } from '../../pixel/letters.js';
import { DARK, LIGHT, PAPER, PLUM, RED, TEAL, WOOD } from '../colors.js';

// What stands on the counter.

const SET = rowsOf(`.........m..........m......... ..........m........m.......... ..........m........m.......... ...........m......m...........
  ............m....m............ ............dddddd............ kkttttttttttttttttttttttttttkk keeeeeeeeeeeeeeeeeeeeeeeeeeebk
  kebbbbbbbbbbbbbbbbbbbbbbbbbddk kebkkkkkkkkkkkkkkkkkkbbbbbbddk kebkk33333333333333kkbblllbddk kebk3211111222222223kbbllebddk
  kebk3111222222222223kbbllebddk kebk3122222c22222223kbbbbbbddk kebk3122222cc2222223kbbbbbbddk kebk3222222ccc222223kbbSSSbddk
  kebk3222222cc2222223kbbbbbbddk kebk3222222c22222223kbbSSSbddk kebk3222222222222223kbbbbbbddk kebkk33333333333333kkbbSSSbddk
  kebkkkkkkkkkkkkkkkkkkbbbbbbddk kebbbbbbbbbbbbbbbbbbbbbbbbbddk kedddddddddddddddddddddddddddk kkkkkkkkkkkkkkkkkkkkkkkkkkkkkk
  ....SSS...............SSS.....`);
const RETURNS = rowsOf(`.......kkkkkkkkkkk...... .......kmmmmmmmmmk...... .......kxxxxxxxxxk...... .......kxxpppppxxk...... .......kxxpppppxxk......
  kttttttttttttttttttttttk kebbkkkkkkkkkkkkkkkkbbdk kebbkkkkkkkkkkkkkkkkbbdk kebbllllllllllllllllbbdk kebbbbbbbbbbbbbbbbbbbbdk
  kebbbbbbbbbbbbbbbbbbbbdk kebbbSppppppppppppSbbbdk kebbbSppppppppppppSbbbdk kebbbSppRRRRRRRRppSbbbdk kebbbSppppppppppppSbbbdk
  kebbbSppqqqqqpppppSbbbdk kebbbSppppppppppppSbbbdk kebbbSSSSSSSSSSSSSSbbbdk kebbbbbbbbbbbbbbbbbbbbdk kddddddddddddddddddddddk
  kkkkkkkkkkkkkkkkkkkkkkkk`);
const PILE = rowsOf(`kxxxxxxxxxxxxxxxxxxxk.. kRRRppppppppppRRRRRRk.. kRRRppRRRRRpppRRRRRRk.. kRRRRRRRRRRRRRRRRRRRk.. kkk2222222222222222222k
  ..k333pppppppppp333333k ..k333pp33333ppp333333k ..k3333333333333333333k .keeeeeeeeeeeeeeeeeeekk .kbbbccccccccccbbbbbbk.
  .kbbbccbbbbbcccbbbbbbk. .kbbbbbbbbbbbbbbbbbbbk. .kkkkkkkkkkkkkkkkkkkkk.`);

const COLORS = {
  k: DARK, m: PLUM.dust, x: PLUM.body, S: WOOD.shade, d: WOOD.deep, b: WOOD.body, e: WOOD.edge, t: WOOD.top, l: LIGHT.body, c: LIGHT.core,
  p: PAPER.body, q: PAPER.shade, R: RED.shade, 1: TEAL.body, 2: TEAL.shade, 3: TEAL.deep,
};

const thing = (rows, colors = COLORS) => ({ rows, colors, width: rows[0].length, height: rows.length });

/** set: the small TV. returns: the box for tapes that come back, with the last one of the day half in it. */
export const THINGS = { set: thing(SET), returns: thing(RETURNS), pile: thing(PILE, { ...COLORS, x: '#a84f4e' }) };
/** The screen of the set, from the set's own corner. It shines when the lamps are off. */
export const SCREEN = { x: 4, y: 10, width: 16, height: 10 };

/** floor: the y of what it stands on */
export function paintThing(sheet, { kind, x }, floor) {
  const { rows, colors, height } = THINGS[kind];
  sheet.stamp(rows, x, floor - height, colors);
}
