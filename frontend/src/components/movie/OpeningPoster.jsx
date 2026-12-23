import { ViewTransition } from 'react';
import { Poster } from './Poster.jsx';

/**
 * A Poster that moves from its card to the title's page when the card is opened. React does that for two posters with
 * the same name, one leaving and one arriving. Only the opened card has the name, because a title can be on a page twice.
 * Going back has no animation: an iPhone's swipe has its own. Browsers without view transitions just open the page.
 * How it moves is in global.css.
 */
export function OpeningPoster({ item, opening, ...poster }) {
  return (
    <ViewTransition name={opening ? `poster-${item.id}` : 'auto'} default="none" share="auto">
      <Poster src={item.poster} title={item.title} {...poster} />
    </ViewTransition>
  );
}
