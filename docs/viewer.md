# The viewer

A static site that reads the generated records and shows them. No framework, no build step beyond `tools/build-site.mjs`, no paid tool, no outside files.

```
npm run build   # validates, generates, and writes dist/
npm run serve   # serves dist/ on http://127.0.0.1:4173 (local only)
```

The build refuses to run when the records fail validation. Nothing here deploys the site: putting `dist/` on ux.bawes.net is a separate step.

## What it shows

- **Explore**: the twelve areas A to L, with counts made from the records (never typed in), the status ladder (Discovered, Observed, Interactive, Checked, Verified live) and the flags (Missing, Stale, Approved exception, Unclassified). A record whose evidence is only written down is marked Unverified.
- **Try a journey**: step by step, with width, language, role and state controls where the pictures differ. **Today / Proposed / Candidate** switch lands on the same step, a step that moved, or says plainly that the step has no equal. Pictures carry their evidence label: CAPTURED, BUILT RENDER, RECONSTRUCTED or MOCK. Arrow keys move between steps.
- **Search** in ordinary words: every word must appear, a word may be the start of a longer one, accents are ignored.
- **See what changed** and the open queue, links to the one generated markdown export and the machine index.
- **Propose a change**: shows the exact public text first, warns about keys or real email addresses, then opens a prefilled GitHub issue. Nothing is sent from the page.

## Safe by construction

- Strict Content Security Policy (`default-src 'none'; script-src 'self' <Sentry hosts>; style-src 'self'; img-src 'self' data:`). No inline script and no inline style, which `tests/build-site.test.mjs` checks. The only outside file is the Sentry loader (see below).
- Record text is only ever put into the page with `textContent`. Markdown is turned into plain blocks, and a link is kept only when it is `https://` or an in-page `#/` route.
- `frame-ancestors` cannot be set in a meta tag. When the site is hosted, the host must send `Content-Security-Policy: ... frame-ancestors 'none'`, `X-Content-Type-Options: nosniff` and a referrer policy as response headers. `tools/serve.mjs` does this locally and is the reference.

## Error monitoring (Sentry)

The viewer reports its own runtime errors and traces to Sentry through the **Loader Script**, so the viewer stays free of a package or a build step.

- `site/sentry-config.js` loads first and defines `window.sentryOnLoad`; the loader in `index.html` then calls it. A script tag cannot hold the config because the policy forbids inline script.
- The key in the loader address is a public, send-only client key. It is meant to be in the repo.
- On: errors, tracing (all traces), logs. Off: session replay (also off in the project's loader settings), personal data.
- Before anything is sent: the user, cookies, headers and body are removed, every text in an error, trace (name, spans, breadcrumbs) or log loses any address query, a page route keeps only its first part (`#/search`, `#/r`, so neither what was searched for nor which record was opened is sent), and console and typed-input breadcrumbs are dropped. No tracing header is added to any request, since the viewer only talks to itself.
- The policy is opened only for Sentry: scripts from `js.sentry-cdn.com` and `browser.sentry-cdn.com`, connections to `o70039.ingest.us.sentry.io`. `index.html` and `tools/serve.mjs` carry the same policy, and a test checks that they match.
- Checked 5 Dec by typing made-up words into search and the Suggest form with a Sentry SDK pointed at a capture point: before this change the page address with the search words left in every navigation trace (`url.full`); after it, nothing typed, searched or opened appears in the errors, traces or logs sent. The check used the npm SDK, since the real loader is unreachable from the build sandbox. Free text inside an error message is not scanned, so the viewer must never put typed text in an error.
- If the loader is blocked (an ad blocker, no network) the viewer works the same and is simply not monitored.
- Whether Sentry's logs arrive depends on the loader bundle Sentry serves for this project. `enableLogs` is set, and it does nothing if the bundle has no logs support.

## Known gaps

- No text-size control yet, and no per-area export (only the one whole export).
- The related GitHub issues list is not built.
- The viewer was driven with a headless browser by hand; there is no browser test in CI yet. `tests/viewer-lib.test.mjs` covers the logic and `tests/build-site.test.mjs` the build.
