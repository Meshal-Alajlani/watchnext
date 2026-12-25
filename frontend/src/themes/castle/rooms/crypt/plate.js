import { rowsOf } from '../../../pixel/letters.js';

const LETTERS = {
  A: '.##. #..# #### #..# #..#', C: '.### #... #... #... .###', D: '###. #..# #..# #..# ###.', E: '### #.. ##. #.. ###',
  F: '### #.. ##. #.. #..', G: '.### #... #.## #..# .###', H: '#..# #..# #### #..# #..#', I: '# # # # #', K: '#..# #.#. ##.. #.#. #..#',
  L: '#.. #.. #.. #.. ###', M: '#...# ##.## #.#.# #...# #...#', N: '#...# ##..# #.#.# #..## #...#', O: '.##. #..# #..# #..# .##.',
  P: '###. #..# ###. #... #...', R: '###. #..# ###. #.#. #..#', S: '.### #... .##. ...# ###.', T: '### .#. .#. .#. .#.',
  U: '#..# #..# #..# #..# .##.', W: '#...# #...# #.#.# ##.## #...#', Y: '#.# #.# .#. .#. .#.', ' ': '.. .. .. .. ..',
};

/** Words in small capitals, as rows to stamp on a sheet. Only the letters above exist. */
export function engraved(text) {
  const letters = [...text].map((letter) => rowsOf(LETTERS[letter]));
  return Array.from({ length: 5 }, (_, row) => letters.map((letter) => letter[row]).join('.'));
}
