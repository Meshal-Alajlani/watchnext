/** Marks the page while it's scrolled to its top: there the bar has no background, so the sky goes on behind it. */
export function followPageTop() {
  const root = document.documentElement;
  const look = () => root.toggleAttribute('data-top', window.scrollY < 6);
  window.addEventListener('scroll', look, { passive: true });
  look();
  return () => {
    window.removeEventListener('scroll', look);
    root.removeAttribute('data-top');
  };
}
