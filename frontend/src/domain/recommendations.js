// From this many likes, the server builds the "Picked for you" row.
// Keep in sync with Taste::FULL_AT on the server.
export const PICKS_UNLOCK_AT = 5;

// Labels shown next to row titles, by where the row came from.
export const ROW_BADGES = {
  model: { label: 'For you', icon: 'sparkles' },
  new: null,
  filter: null, // picks of one kind, such as anime films: their titles already say "for you"
  rule: null, // series and director rows explain themselves in their titles
  popularity: null,
};
