import { boardUrl } from './boards.js';
import { mix } from './colors.js';
import { bothHalves, pictureUrl, rowsOf } from './letters.js';

const TICK = rowsOf('.wwwwwwwww. wwwwwww##ww wwwwww##www w##ww##wwww ww####wwwww www##wwwwww .wwwwwwwww.');
const FOCUS = bothHalves(rowsOf('####... ####... ##..... ##.#### ...#... ...#... ...#... ...#... ...#... ##.#### ##..... ####... ####...'), 1);

/**
 * @typedef {object} Material  what the boards and buttons of a theme are made of
 * @property {string} panel    of a board, and of the bars
 * @property {string} raised   of a button
 * @property {string} line     of an edge
 * @property {string} rim      of an edge that catches the light
 * @property {string} dark     of an edge in the shade
 * @property {{fill: string, top: string, side: string}} well  of a field to write in
 * @property {{fill: string, top: string, side: string, line: string}} warn  of a button that deletes
 * @property {string} light    of what is chosen: ticks, marks, and the place where the keyboard is
 * @property {string} litLine  the thin line inside of something chosen
 * @property {{rest: string, up: string, down: string}} main  of the most important button, also under the mouse and pressed
 * @property {string} like
 * @property {string} dislike
 * @property {{light: string, shade: string}} tints  what painted buttons turn into at their edges
 */

/**
 * The frames of everything, as CSS variables. styles/frames.css and styles/buttons.css put them on.
 * @param {Material} material
 */
export function framesOf(material) {
  const { panel, raised, line, rim, dark, well, light } = material;
  const edge = mix(panel, line, 0.7);
  return {
    'px-panel': panel,
    'px-raised': raised,
    'px-line': line,
    'px-rim': rim,
    'px-edge': edge,
    'px-up': mix(raised, line, 0.5),
    'px-light': light,
    'px-dark': dark,
    'px-board': boardUrl({ fill: panel, top: rim, side: edge, bottom: dark }, 3),
    'px-well': boardUrl({ ...well, bottom: line }),
    'px-tick': pictureUrl(TICK, { w: '#f1eee6', '#': '#10160f' }),
    'px-focus': pictureUrl(FOCUS, { '#': light }),
    ...plainButtons(material, edge),
    ...paintedButtons(material),
  };
}

/** At rest, under the mouse, pressed; and chosen, or dangerous. */
function plainButtons({ panel, raised, line, rim, dark, light, litLine, warn }, edge) {
  return {
    'px-sign': boardUrl({ fill: raised, top: mix(rim, raised, 0.2), side: line, bottom: dark, line: edge }),
    'px-sign-up': boardUrl({
      fill: mix(raised, line, 0.5),
      top: mix(rim, '#ffffff', 0.3),
      side: mix(line, '#ffffff', 0.15),
      bottom: dark,
      line: mix(line, '#ffffff', 0.08),
    }),
    'px-sign-down': boardUrl({ fill: mix(panel, raised, 0.4), top: dark, side: edge, bottom: line, line: edge }),
    'px-lit': boardUrl({ fill: mix(raised, line, 0.6), top: dark, side: light, bottom: light, line: litLine }),
    'px-warn': boardUrl({ ...warn, bottom: dark }),
  };
}

function paintedButtons({ main, like, dislike, tints }) {
  const lighter = (color, part) => mix(color, tints.light, part);
  const darker = (color, part) => mix(color, tints.shade, part);
  const painted = (color) =>
    boardUrl({ fill: color, top: lighter(color, 0.7), side: darker(color, 0.14), bottom: darker(color, 0.55), line: darker(color, 0.34) });
  // The light falls on the lower edge of what is pressed in.
  const pressed = (color) =>
    boardUrl({ fill: color, top: darker(color, 0.5), side: lighter(color, 0.4), bottom: lighter(color, 0.7), line: darker(color, 0.32) });
  return {
    'px-main': painted(main.rest),
    'px-main-up': painted(main.up),
    'px-main-down': pressed(main.down),
    'px-like': pressed(like),
    'px-dislike': pressed(dislike),
  };
}
