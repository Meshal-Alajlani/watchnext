/**
 * The sign-in page, set to bring the user back to `path` afterwards.
 * @param {'rate'|'save'|'place'|'page'} [reason]  what they wanted to do. LoginPage says it.
 */
export function loginPath(path, reason) {
  return `/login?next=${encodeURIComponent(path)}${reason ? `&for=${reason}` : ''}`;
}

const HERE = 'https://here.invalid'; // stands for this site; no real address

/**
 * Only allow returning to pages on this site, so a link can't send people to another website. The browser's own reading
 * of the address counts: "//evil.com" and "/<tab>/evil.com" look like pages, but they are other websites.
 */
export function safeNextPath(value, fallback = '/') {
  if (typeof value !== 'string' || !value.startsWith('/')) return fallback;
  try {
    const { origin, pathname, search, hash } = new URL(value, HERE);
    return origin === HERE && !pathname.startsWith('//') ? pathname + search + hash : fallback;
  } catch {
    return fallback; // not an address at all
  }
}
