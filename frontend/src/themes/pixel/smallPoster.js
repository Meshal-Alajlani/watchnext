/** The poster in our pixels, cut like on the page. null while it has no picture. area: its size in our pixels */
export function smallPosterOf(picture, { width, height }) {
  const image = picture.querySelector('img');
  if (!image?.naturalWidth) return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const [shownWidth, shownHeight] = [image.naturalWidth * scale, image.naturalHeight * scale];
  canvas.getContext('2d').drawImage(image, (width - shownWidth) / 2, (height - shownHeight) / 2, shownWidth, shownHeight);
  return canvas;
}
