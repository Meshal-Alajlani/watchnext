/**
 * The sign-in page, set to bring the user back to `path` afterwards.
 * @param {'rate'|'save'|'place'|'page'} [reason]  what they wanted to do. LoginPage says it.
 */
export function loginPath(path, reason) {
  return `/login?next=${encodeURIComponent(path)}${reason ? `&for=${reason}` : ''}`;
}

/** Only allow returning to pages on this site, so a link can't send people to another website. */
export function safeNextPath(value, fallback = '/') {
  return typeof value === 'string' && /^\/(?![/\\])/.test(value) ? value : fallback;
}
