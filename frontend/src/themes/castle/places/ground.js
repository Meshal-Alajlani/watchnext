/** Where what stands in front begins: below the words, with a little of it left before the scene ends. */
export function groundBelow({ foot, words }, high = 9) {
  const under = Math.max(0, ...words.map((area) => area.bottom));
  return Math.min(under + 7, foot - high);
}

/** Where the words of the page end on the right: from there on there is room for something high. */
export const besideWords = ({ words }) => Math.max(0, ...words.map((area) => area.right));
