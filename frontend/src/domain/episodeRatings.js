// The IMDb ratings of a show's episodes. An episode is { number, rating }; its rating is null when too few people voted.

/** From the best to the weakest: every rating belongs to the first band it reaches. */
export const BANDS = [
  { name: 'great', from: 9 },
  { name: 'good', from: 8 },
  { name: 'fine', from: 7 },
  { name: 'weak', from: 6 },
  { name: 'poor', from: 0 },
];

const TOGETHER = 100; // episodes shown at once; One Piece has over a thousand in one season

/** The name of a rating's band, or "unrated". */
export function bandOf(rating) {
  return rating === null ? 'unrated' : BANDS.find((band) => rating >= band.from).name;
}

/** A long season in parts: [{ label: '1–100', episodes }, { label: '101–200', episodes }]. A normal one is a single part. */
export function inParts(episodes) {
  const parts = [];
  for (const episode of episodes) {
    const part = Math.floor((episode.number - 1) / TOGETHER);
    (parts[part] ??= []).push(episode);
  }
  return parts.filter(Boolean).map((part) => ({ label: partName(part[0].number, part.at(-1).number), episodes: part }));
}

function partName(first, last) {
  return first === last ? String(first) : `${first}–${last}`;
}

/** The part that holds an episode, by its place in the list. The first one when it's null, the last one when it's too new. */
export function partWith(parts, number) {
  const found = parts.findIndex(({ episodes }) => number <= episodes.at(-1).number);
  return found === -1 ? parts.length - 1 : found;
}

/** The season with this number, or the last one before it: the newest has no ratings yet. The first one when it's null. */
export function seasonNear(rated, number) {
  return rated.findLast(({ season }) => season <= number) ?? rated[0];
}

/**
 * The number of the episode the user is on in this season, or null. Also null when IMDb doesn't have as many seasons as
 * we do: it cut the show up in another way, so the same number could be another episode.
 */
export function episodeImOn({ seasons, episodeRatings }, { mySeason, myEpisode }, season) {
  const countedAlike = episodeRatings.at(-1).season === seasons?.latest?.season;
  return countedAlike && season === mySeason ? myEpisode : null;
}

/** "Average 9.3 · Best: episode 16 (9.8)". Without the best one when only one episode is rated. */
export function seasonSummary(episodes) {
  const rated = episodes.filter((episode) => episode.rating !== null);
  const average = rated.reduce((sum, episode) => sum + episode.rating, 0) / rated.length;
  const best = rated.reduce((top, episode) => (episode.rating > top.rating ? episode : top));
  const text = `Average ${average.toFixed(1)}`;
  return rated.length > 1 ? `${text} · Best: episode ${best.number} (${best.rating.toFixed(1)})` : text;
}
