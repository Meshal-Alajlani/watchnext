/**
 * Uses the font of index.html as soon as it's here. Until then it's marked as "for printing", so the first picture never
 * waits for it. This is a file and not an onload in the HTML, because the page's security policy allows no code there.
 */
export function showFont() {
  const link = document.getElementById('font');
  const show = () => (link.media = 'all');
  if (link.sheet) show();
  else link.addEventListener('load', show, { once: true });
}
