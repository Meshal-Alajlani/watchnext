const FIELD = '.SearchField__large input';

/** 0: nobody searches. 1: the user is in the field. 2: something is written in it. */
export function effortOfSearch() {
  const field = document.querySelector(FIELD);
  if (field?.value) return 2;
  return field && field === document.activeElement ? 1 : 0;
}

/** Calls onChange when it's another one than before. Returns how to stop it. */
export function followSearch(onChange) {
  let effort = effortOfSearch();
  const look = () => {
    const now = effortOfSearch();
    if (now === effort) return;
    effort = now;
    onChange();
  };
  const lookSoon = () => setTimeout(look); // while the field loses the focus, it still has it
  const events = ['input', 'focusin', 'focusout', 'click'];
  events.forEach((name) => document.addEventListener(name, lookSoon));
  return () => events.forEach((name) => document.removeEventListener(name, lookSoon));
}
