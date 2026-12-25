/** The browser's own bar above the page takes this color, on phones that do that. Returns how to give the old one back. */
export function colorBrowserBar(color) {
  const meta = document.querySelector('meta[name="theme-color"]');
  if (!meta) return () => {};
  const before = meta.content;
  meta.content = color;
  return () => {
    meta.content = before;
  };
}
