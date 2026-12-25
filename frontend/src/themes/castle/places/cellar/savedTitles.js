const CHIP = '.FilterChips__chip';

/**
 * What the watchlist holds. The page says it itself, on the chips above the list: "All 15", "Movies 6", ...
 * @returns {{kinds: number[], chosen: number}}  how many movies, TV shows and anime. chosen: which of them are shown now, -1 for all
 */
export function savedTitles() {
  const chips = [...document.querySelectorAll(`main ${CHIP}`)];
  const kinds = chips.slice(1).map((chip) => Number(chip.querySelector('.FilterChips__count')?.textContent ?? 0));
  return { kinds, chosen: chips.findIndex((chip) => chip.ariaPressed === 'true') - 1 };
}

/** Calls onChange when something was saved, taken away or chosen. Returns how to stop it. */
export function followSaved(onChange) {
  let known = JSON.stringify(savedTitles());
  const look = () => {
    const now = JSON.stringify(savedTitles());
    if (now === known) return;
    known = now;
    onChange();
  };
  const watcher = new MutationObserver(look);
  watcher.observe(document.querySelector('main'), { childList: true, subtree: true, characterData: true, attributeFilter: ['aria-pressed'] });
  return () => watcher.disconnect();
}
