const NAME = 'castle:curtains';

// How the visitor left the curtains. It stays on the device, and where nothing may be kept, they are open.

export function areCurtainsClosed() {
  try {
    return window.localStorage.getItem(NAME) === 'closed';
  } catch {
    return false;
  }
}

export function keepCurtains(isClosed) {
  try {
    if (isClosed) window.localStorage.setItem(NAME, 'closed');
    else window.localStorage.removeItem(NAME);
  } catch {
    // blocked by the browser's privacy settings
  }
}
