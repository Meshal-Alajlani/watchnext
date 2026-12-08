import { config } from './config.js';

// Parts of the site that differ between the normal and the classroom version.
export const features = Object.freeze({
  // The Hide 18+ switch and every mention of it. Not shown in the classroom version,
  // where 18+ movies never appear in the first place.
  matureSetting: !config.classroom,
});
