/**
 * Something a pixel theme draws itself. By default one of its pixels is two of the screen's, like everything else in
 * these themes, so it stays sharp and on the same grid.
 * drawing: { width, height, paths: [{ shape, color }] }. Without a color it takes the color of the text.
 */
export function PixelDrawing({ drawing, width = drawing.width * 2, height = drawing.height * 2, className }) {
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${drawing.width} ${drawing.height}`}
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      className={className}
    >
      {drawing.paths.map(({ shape, color }) => (
        <path key={color ?? 'text'} d={shape} fill={color ?? undefined} />
      ))}
    </svg>
  );
}
