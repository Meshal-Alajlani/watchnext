// The API answers searches of 2 to 100 characters (see ItemsController::search on the server).
export const MIN_QUERY_LENGTH = 2;
export const MAX_QUERY_LENGTH = 100;

export function searchPath(query) {
  return `/search?q=${encodeURIComponent(query)}`;
}

/** "the godfather 1972" => "the godfather". Null when there is no year at the end, or nothing else. */
export function withoutYear(query) {
  return /^(.*\S)\s+\(?(?:19|20)\d\d\)?$/.exec(query)?.[1] ?? null;
}
