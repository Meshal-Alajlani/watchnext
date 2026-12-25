const SHADOW = [5, 3, 8]; // like everything black in the castle
const EYES = [[208, 1, 20], [252, 71, 50]]; // only his eyes have these two colors

const made = new WeakMap(); // from his pictures to those of his shadow, so they are made only once

/** His pictures as a shadow sees them: his outline filled with black, and in it his eyes. The timings stay the same. */
export function shadowsOf(art) {
  if (!made.has(art)) made.set(art, { ...art, standing: shadowOf(art.standing), secret: shadowOf(art.secret) });
  return made.get(art);
}

function shadowOf(sheet) {
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [sheet.width, sheet.height];
  const pen = canvas.getContext('2d');
  pen.drawImage(sheet, 0, 0);
  const picture = pen.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = picture;
  for (let i = 0; i < data.length; i += 4) {
    const isEye = EYES.some((eye) => eye.every((part, k) => data[i + k] === part));
    if (data[i + 3] && !isEye) data.set(SHADOW, i);
  }
  pen.putImageData(picture, 0, 0);
  return canvas;
}
