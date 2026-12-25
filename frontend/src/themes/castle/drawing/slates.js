const SLATE = { width: 6, height: 4 };

/** Slates like scales, one row over the other. @returns {'edge'|'body'} */
export function slateAt(x, y) {
  const row = Math.floor(y / SLATE.height);
  const along = (((x + (row & 1 ? SLATE.width / 2 : 0)) % SLATE.width) + SLATE.width) % SLATE.width;
  const down = ((y % SLATE.height) + SLATE.height) % SLATE.height;
  const isCorner = along === 0 || along === SLATE.width - 1;
  return down === (isCorner ? 2 : 3) ? 'edge' : 'body';
}
