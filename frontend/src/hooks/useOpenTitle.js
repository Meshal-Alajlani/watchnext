import { useState } from 'react';
import { useServices } from '../context/services/ServicesContext.js';
import { queries } from '../services/cache/queries.js';

/**
 * Opens a title's page from its card. `link` goes on every <Link> or <Button> that opens it. It takes the card along, so
 * the page has something to show at once, and asks for the rest right away: the page itself could only do that after the
 * poster has moved. `opening` goes to the card's OpeningPoster, which then moves to the page.
 */
export function useOpenTitle(item) {
  const { api, cache, moments } = useServices();
  const [opening, setOpening] = useState(false);

  const onClick = (event) => {
    if (opensNewTab(event)) return;
    if (opening) event.preventDefault(); // the second tap of a double one: the page is on its way
    setOpening(true);
    const { key, ask } = queries.title(item.id);
    cache.need(key, () => ask(api)).catch(() => {}); // the page asks again, and shows what went wrong
    if (!opening) moments.tell('open', { item, link: event.currentTarget });
  };
  return { opening, link: { to: `/movie/${item.id}`, state: { card: item }, onClick } };
}

function opensNewTab({ button, metaKey, ctrlKey, shiftKey, altKey }) {
  return button !== 0 || metaKey || ctrlKey || shiftKey || altKey;
}
