// The ONE place that says how the site is served: the security policy, the common response headers and the content types.
// tools/serve.mjs (local) and the build's dist/_headers (Cloudflare Pages) both read it, so they cannot drift apart.
// site/index.html carries the same policy in a meta tag (without frame-ancestors, which a meta tag cannot set);
// tests/headers.test.mjs checks that the two match.

// Directives that also work in a meta tag. Opened only for the Sentry loader and Sentry's ingest address.
export const CSP_META = "default-src 'none'; script-src 'self' https://js.sentry-cdn.com https://browser.sentry-cdn.com; style-src 'self'; img-src 'self' data:; connect-src 'self' https://o70039.ingest.us.sentry.io; base-uri 'none'; form-action 'none'";
// The full policy, as a response header. frame-ancestors only works as a header.
export const CSP = `${CSP_META}; frame-ancestors 'none'`;

// Sent on every response, the 404 page included. [name, value] pairs, in this order.
export const COMMON_HEADERS = [
  ['Content-Security-Policy', CSP],
  ['X-Content-Type-Options', 'nosniff'],
  ['Referrer-Policy', 'no-referrer'],
  ['X-Frame-Options', 'DENY'],
  ['Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()'],
  ['Cross-Origin-Opener-Policy', 'same-origin'],
];

// Only over HTTPS: the host sends it, the local server (plain HTTP) never does.
export const HSTS_HEADER = ['Strict-Transport-Security', 'max-age=31536000'];

export const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

// Where a host's own defaults are not enough for us (Cloudflare Pages guesses the rest from the extension).
const TYPE_RULES = [
  ['/*.js', '.js'],
  ['/*.mjs', '.mjs'],
  ['/data/export.md', '.md'],
];

/** The text of dist/_headers (Cloudflare Pages format). */
export function buildHeadersFile() {
  const lines = ['/*', ...[...COMMON_HEADERS, HSTS_HEADER].map(([k, v]) => `  ${k}: ${v}`)];
  for (const [path, ext] of TYPE_RULES) lines.push(path, `  Content-Type: ${CONTENT_TYPES[ext]}`);
  return lines.join('\n') + '\n';
}

// Cloudflare Pages limits: at most 100 rules, and every line under 2,000 characters.
export const HEADERS_MAX_RULES = 100;
export const HEADERS_MAX_LINE = 2000;

/** Problems with a `_headers` text against the host's limits (empty when it is fine). */
export function checkHeadersFile(text) {
  const problems = [];
  const lines = text.split('\n');
  const rules = lines.filter((l) => l !== '' && !/^\s/.test(l) && !l.startsWith('#')).length;
  if (rules > HEADERS_MAX_RULES) problems.push(`_headers has ${rules} rules; the host allows ${HEADERS_MAX_RULES}`);
  for (const l of lines) if (l.length >= HEADERS_MAX_LINE) problems.push(`_headers has a line of ${l.length} characters; the host needs under ${HEADERS_MAX_LINE}`);
  return problems;
}
