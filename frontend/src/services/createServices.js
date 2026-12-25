import { config } from '../config.js';
import { firebaseConfig } from '../firebaseConfig.js';
import { ThemeSwitch } from '../themes/ThemeSwitch.js';
import { HttpClient } from './api/HttpClient.js';
import { RestMovieApi } from './api/RestMovieApi.js';
import { FirebaseAuthService } from './auth/FirebaseAuthService.js';
import { QueryCache } from './cache/QueryCache.js';
import { Moments } from './events/Moments.js';
import { Tally } from './events/Tally.js';
import { DeviceChoice } from './memory/DeviceChoice.js';
import { DeviceMemory } from './memory/DeviceMemory.js';
import { PageMemory } from './memory/PageMemory.js';
import { RecentSearches } from './memory/RecentSearches.js';
import { Speed } from './memory/Speed.js';

/**
 * Composition root: the one place that chooses the concrete classes and connects them.
 * The rest of the app receives these through React context (dependency injection),
 * so swapping an implementation, like another sign-in provider or a fake API for tests,
 * only changes this file.
 */
export function createServices() {
  const auth = new FirebaseAuthService(firebaseConfig);
  const http = new HttpClient(config.apiUrl, (forceRefresh) => auth.getToken(forceRefresh));
  const api = new RestMovieApi(http);
  const device = new DeviceMemory(storage('localStorage'));
  const cache = new QueryCache(device, ['feed', 'watching']);
  const moments = new Moments();
  const tally = new Tally();
  const speed = new Speed(new DeviceChoice(storage('localStorage'), 'speed'));
  const themes = new ThemeSwitch(new DeviceChoice(storage('localStorage'), 'theme'), { moments, tally, speed });
  emptyForTheNextUser(auth, cache, device);
  return Object.freeze({ auth, api, cache, device, moments, tally, speed, themes, memory: createMemory(), searches: new RecentSearches(device) });
}

/** What one user saw is never shown to the next one. */
function emptyForTheNextUser(auth, cache, device) {
  let first = true; // the first requests waited for the sign-in, so their answers already belong to this user
  auth.onUserChanged((user) => {
    const changed = user?.id !== device.user?.id;
    if (changed && (!first || device.user)) cache.clear();
    device.setUser(user);
    first = false;
  });
}

/** The app moves the page itself, and the memory is saved whenever the tab may be closed. */
function createMemory() {
  const memory = new PageMemory(storage('sessionStorage'));
  // The first page of every visit has the same place name. What an earlier visit left there doesn't count.
  if (window.history.state === null) memory.forget('default');
  window.history.scrollRestoration = 'manual';
  window.addEventListener('pagehide', () => memory.save());
  document.addEventListener('visibilitychange', () => document.hidden && memory.save());
  return memory;
}

/** @param {'localStorage'|'sessionStorage'} name  the first one stays on the device, the second one lives with the tab */
function storage(name) {
  try {
    return window[name];
  } catch {
    return null; // blocked by the browser's privacy settings
  }
}
