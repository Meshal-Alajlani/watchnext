import { useEffect } from 'react';

/** The mouse wheel moves a row sideways. Only for rows in a panel: on a page, it would stop the page from scrolling. */
export function useSidewaysWheel(ref, enabled) {
  useEffect(() => {
    const row = ref.current;
    if (!enabled) return undefined;
    const onWheel = (event) => {
      if (row.scrollWidth <= row.clientWidth || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      event.preventDefault();
      row.scrollLeft += event.deltaY;
    };
    row.addEventListener('wheel', onWheel, { passive: false }); // React's own onWheel can't stop the page
    return () => row.removeEventListener('wheel', onWheel);
  }, [ref, enabled]);
}
