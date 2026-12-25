// What the published site may load and talk to. Everything else is blocked by the browser. So even if somebody managed to
// get their own code into a page, it wouldn't run, and it couldn't send anything to them.
// Something new, like another API or a reCAPTCHA for the sign-in, has to be added here first.

const policy = (apiUrl, signInUrl) => ({
  'default-src': ["'none'"],
  'script-src': ["'self'", 'https://apis.google.com'], // the second one opens Google's sign-in window
  'style-src': ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'], // React writes styles while it animates
  'font-src': ["'self'", 'https://fonts.gstatic.com'], // the themes have their own letters
  'img-src': ["'self'", 'data:', 'https:'], // posters come from several websites
  'connect-src': [new URL(apiUrl).origin, 'https://identitytoolkit.googleapis.com', 'https://securetoken.googleapis.com'],
  'frame-src': [signInUrl],
  'base-uri': ["'none'"],
  'form-action': ["'self'"],
});

/** Vite plugin: puts the policy into index.html. Only when building, because the dev server needs code of its own in the page. */
export function contentSecurityPolicy({ apiUrl, signInUrl }) {
  const content = Object.entries(policy(apiUrl, signInUrl))
    .map(([what, from]) => `${what} ${from.join(' ')}`)
    .join('; ');
  return {
    name: 'content-security-policy',
    apply: 'build',
    transformIndexHtml: (html) =>
      html.replace('<meta charset="UTF-8" />', (charset) => `${charset}\n    <meta http-equiv="Content-Security-Policy" content="${content}" />`),
  };
}
