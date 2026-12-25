import boothPreview from './previews/booth.png';
import castlePreview from './previews/castle.png';
import driveinPreview from './previews/drivein.png';
import hallsPreview from './previews/halls.png';
import moonPreview from './previews/moon.png';
import originalPreview from './previews/original.svg';
import rentalPreview from './previews/rental.png';

/** How the site looks without a theme. */
export const ORIGINAL = {
  id: 'original',
  name: 'Original',
  about: 'Dark, calm and simple.',
  preview: originalPreview,
  load: null,
};

/**
 * Every look the user can choose. A new theme is one more entry here and a folder of its own; nothing else changes.
 * preview: a picture of 128 x 80, or of half that size for pixel art.
 * load: fetches the theme's code and styles, so only who chose it downloads them. What it gives is described in ThemeSwitch.
 */
export const THEMES = [
  ORIGINAL,
  {
    id: 'drivein',
    name: 'Hill Drive-In',
    about: 'Pixel art cinema in the mountains. The sky follows your clock.',
    preview: driveinPreview,
    load: () => import('./drivein/index.js'),
  },
  {
    id: 'castle',
    name: "Dracula's Castle",
    about: 'Pixel art, dark and quiet. You carry the candle.',
    preview: castlePreview,
    load: () => import('./castle/index.js'),
  },
  {
    id: 'castle-halls',
    name: "Dracula's Halls",
    about: 'Pixel art inside the castle, by candlelight. Someone else lives in the mirror.',
    preview: hallsPreview,
    load: () => import('./halls/index.js'),
  },
  {
    id: 'castle-moon',
    name: "Dracula's Moon",
    about: 'Pixel art outside the castle. Where the moon shines on its wall, you see the room behind it.',
    preview: moonPreview,
    load: () => import('./moon/index.js'),
  },
  {
    id: 'rental',
    name: 'Night Rental',
    about: 'Pixel art video shop on a rainy night. Every row is a shelf of tapes.',
    preview: rentalPreview,
    load: () => import('./rental/index.js'),
  },
  {
    id: 'booth',
    name: 'Projection Booth',
    about: 'Pixel art cinema in the dark. What you choose gets the light.',
    preview: boothPreview,
    load: () => import('./booth/index.js'),
  },
];

/** The theme with this id. The original one when there is none, for example when it was removed since the last visit. */
export const findTheme = (id) => THEMES.find((theme) => theme.id === id) ?? ORIGINAL;
