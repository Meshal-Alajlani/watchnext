import { ViewTransition } from 'react';
import { useServices } from '../../context/services/ServicesContext.js';
import { Poster } from './Poster.jsx';

/**
 * A Poster that moves from its card to the title's page when the card is opened. React does that for two posters with
 * the same name, one leaving and one arriving. Only the opened card has the name, because a title can be on a page twice.
 * Going back has no animation: an iPhone's swipe has its own. Browsers without view transitions just open the page.
 * How it moves is in global.css. A theme can do it in its own way: it hears when the page is there.
 */
export function OpeningPoster({ item, opening, ...poster }) {
  const { moments } = useServices();
  const onShare = () => moments.tell('opened', { item }); // React only calls the one that leaves

  return (
    <ViewTransition name={opening ? `poster-${item.id}` : 'auto'} default="none" share="auto" onShare={onShare}>
      <Poster src={item.poster} title={item.title} {...poster} />
    </ViewTransition>
  );
}
