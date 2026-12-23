import { useEffect, useRef } from 'react';

/** Ctrl+Z (⌘Z on a Mac) calls `undo` while there is something to undo (null: nothing). In a text field the key keeps its own meaning. */
export function useUndoKey(undo) {
  const latest = useRef(undo);
  useEffect(() => {
    latest.current = undo;
  });

  const active = undo !== null;
  useEffect(() => {
    if (!active) return undefined;
    const onKeyDown = (event) => {
      const pressed = (event.ctrlKey || event.metaKey) && !event.shiftKey && !event.altKey && isZ(event);
      if (!pressed || event.target.closest?.('input, textarea')) return;
      event.preventDefault();
      latest.current();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [active]);
}

/** On an Arabic keyboard, for example, the Z key types another letter. Then the key's place counts. */
function isZ({ key, code }) {
  return /^[a-z]$/i.test(key) ? key.toLowerCase() === 'z' : code === 'KeyZ';
}
