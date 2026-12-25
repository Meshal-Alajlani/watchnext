/** Where a place of the scene is in the window right now. The page may be scrolled. @param {import('../../pixel/page.js').Area} area */
export function inWindow(area) {
  const scrolled = Math.round(window.scrollY / 2);
  return { ...area, y: area.y - scrolled, bottom: area.bottom - scrolled };
}
