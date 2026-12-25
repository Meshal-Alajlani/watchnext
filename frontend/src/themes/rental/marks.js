import { rowsOf } from '../pixel/letters.js';
import { DARK, GREEN, RED } from './colors.js';

// What the two rubber stamps leave on a case: a round one with a thumb up, and a box with a thumb down. A little worn.

export const LIKE_MARK = rowsOf(`..........kk...kk.......... .........kggkkkggk......... ........kgggggggggk........ .....kkkgggggggggggkkk.....
  ....kggggxxxxxxxxxggggk.... ...kggggxxgggxgggxxggggk... ...kggxxggxxxxxxxggxxggk... ...kggxgxxxxxggxxxxgxggk... ..kggxgxxxxxxgggxxxxgxggk..
  .kggxxgxxxxxggggxxxxgxxggk. kgggxgxxxxxxgggxxxxxxgxggGk kgggxgxxggxgggggggxxxgxGgGk .kggxgxxggxgggxxxxxxxgxGgk. .kggxxxxggxgggggggxxxxxgGk.
  .kggxgxxggxggggxxxxxxgxgGk. kgggxxxxggxgggggggxxxgxggGk kggGxgxxggxggggxxxxxxgxGgGk .kGgxxgxggxggggggxxxgxxGgk. ..kggxxxxxxxxxxxxxxxgxggk..
  ...kGGxgxxxxxxxxxxxxxgGk... ...kggxxggxxxxxxxxgxxgGk... ...kgggGxxgggxgggxxgGggk... ....kGGggxxxxxxxxxGggGk.... .....kkkgggggggggggkkk.....
  ........kggggggggGk........ .........kggkkkggk......... ..........kk...kk..........`);
export const NO_MARK = rowsOf(`.kkkkkkkkkkkkkkkkkkkkkkkkk. krrrrrRRrrrrrrrrrrrRRRRrrrk krrrrrrrrrrrrrrrrrrrrrrrrrk krryyyyyyyyyyyyyyyyyyyyyrrk
  krryrrrrrrrrrrrrrrrrrrryrrk krryyyyyyyyyyyyyyyyyyyyyrrk krryyyyyyryrrrrrryyyyyyyrrk krryyyyyyryrrrrrryyyyyyyrrk krryyyyyyryrrrrrrryyyyyyrrk
  krryyyyyyryrrrrrryyyyyyyrrk krryyyyyyryrrrrrrryyyyyyrrk krryyyyyyyyyrryyyyyyyyyyrrk krryyyyyyyyyyryyyyyyyyyyrrk krryyyyyyyyyyrryyyyyyyyyrrk
  krryyyyyyyyyyyryyyyyyyyyrrk krryyyyyyyyyyyyyyyyyyyyyrrk krryrrrrrrrrrrrrrrrrrrryrrk krryyyyyyyyyyyyyyyyyyyyyrrk krrrrrrrrrrrrrrrrrrrrrrrrrk
  krrrrrrrrrrrrrrrrrrrrrrrrrk .kkkkkkkkkkkkkkkkkkkkkkkkk.`);
export const MARK_COLORS = { k: DARK, g: GREEN.body, G: GREEN.shade, x: GREEN.deep, r: RED.body, R: RED.shade, y: RED.deep };
