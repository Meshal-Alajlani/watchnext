const LINE = '.WatchingCard__goOn .ProgressLine__line';

/** How far the user is in each show they are in the middle of, from 0 to 1. The page says it itself, on the line of each. */
export const showTimes = () =>
  [...document.querySelectorAll(LINE)].map(({ dataset: { count, done } }) => (Number(count) ? Number(done) / Number(count) : 0));
