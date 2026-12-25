/** Gives the page these variables: { 'sign-up': 'url(...)' } becomes --sign-up. Returns how to take them away. */
export function setVariables(values) {
  const { style } = document.documentElement;
  const names = Object.keys(values).map((name) => `--${name}`);
  Object.values(values).forEach((value, i) => style.setProperty(names[i], value));
  return () => {
    names.forEach((name) => style.removeProperty(name));
    if (style.length === 0) document.documentElement.removeAttribute('style');
  };
}
