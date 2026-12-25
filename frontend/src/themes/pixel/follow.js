// Themes draw on what the app shows, so they have to notice when it changes. Everything here returns how to stop it.

/** Calls start(element) for everything that matches the selector, now and later. start may return how to end it. */
export function followEach(selector, start) {
  const ends = new Map(); // element => how to end it
  const look = () => {
    document.querySelectorAll(selector).forEach((element) => {
      if (!ends.has(element)) ends.set(element, start(element) ?? (() => {}));
    });
    ends.forEach((end, element) => {
      if (element.isConnected) return;
      ends.delete(element);
      end();
    });
  };
  const watcher = new MutationObserver(look);
  watcher.observe(document.body, { childList: true, subtree: true });
  look();
  return () => {
    watcher.disconnect();
    ends.forEach((end) => end());
  };
}

/** Calls onChange when one of these attributes changes in the element or inside of it, and onResize when its size does. */
export function followElement(element, attributes, onChange, onResize = onChange) {
  const changes = new MutationObserver(onChange);
  changes.observe(element, { attributes: true, subtree: true, childList: true, attributeFilter: attributes });
  const size = new ResizeObserver(onResize);
  size.observe(element);
  return () => {
    changes.disconnect();
    size.disconnect();
  };
}

/** Several things that were started, ended together. */
export const endAll = (ends) => () => ends.forEach((end) => end());
