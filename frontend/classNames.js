import { basename, resolve } from 'node:path';

const files = new Map(); // short name => the file it belongs to

/**
 * The class names the browser sees: `.card` in MovieCard.module.css becomes "MovieCard__card". A theme styles the site
 * from outside with these names, so they have to stay the same from build to build. Two files with the same name would
 * mix up their styles, so that stops the build.
 */
export function readableClassName(name, path) {
  const file = resolve(path.split('?')[0]); // the same file may be written with / or with \
  const short = basename(file, '.module.css');
  if (files.has(short) && files.get(short) !== file) throw new Error(`Two style files are called ${short}: ${files.get(short)} and ${file}`);
  files.set(short, file);
  return `${short}__${name}`;
}
