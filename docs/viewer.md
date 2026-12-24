# The viewer

A static site that reads the generated records and shows them. No framework, no build step beyond `tools/build-site.mjs`, no paid tool, no outside files.

```
npm run build   # validates, generates, and writes dist/
npm run serve   # serves dist/ on http://127.0.0.1:4173 (local only)
```

The build refuses to run when the records fail validation. Nothing here deploys the site: putting `dist/` on ux.bawes.net is a separate step.

## The look

Universe's own look, as in Orbit's light theme and on bawes.net: a light ground, Universe ink (#14121e) for text and behind every screen picture, the Universe logo, Space Grotesk headings and Inter text (served from this site; see `docs/third-party.md`), and the Universe gradient only on the main action. Pictures carry a phone or desktop frame from their `device`.

## What it shows

- **Home**: journeys with pictures first, as a gallery (a Proposed journey shows its Today picture beside it), then the four doors and the twelve parts. The counts are under Details.
- **Side by side**: a journey with a counterpart shows Today beside Proposed at the same step (the default on a wide screen). A step that moved shows the step it moved to; a step with no equal says why.
- **Suggest a change on this step** sits under every step.

- **Explore**: the twelve areas A to L, with counts made from the records (never typed in), the status ladder (Discovered, Observed, Interactive, Checked, Verified live) and the flags (Missing, Stale, Approved exception, Unclassified). A record whose evidence is only written down is marked Unverified.
- **Try a journey**: step by step, with width, language, role and state controls where the pictures differ. **Today / Proposed / Candidate** switch lands on the same step, a step that moved, or says plainly that the step has no equal. Pictures carry their evidence label: CAPTURED, BUILT RENDER, RECONSTRUCTED or MOCK. Arrow keys move between steps.
- **Search** in ordinary words: every word must appear, a word may be the start of a longer one, accents are ignored.
- **What's new** (`#/changes`): what waits for a yes and what is being drawn, from the status board, then the pictured journeys on this site by day. A link to the open queue sits under the page; the footer links the one generated markdown export and the machine index.
- **Text size**: Normal, Large or Larger (A, A+, A++) in the top bar (each button has a spoken name and `aria-pressed`), remembered on the device (`localStorage` key `ux-text-size`). Every text size in `site/style.css` is multiplied by `--ts`; pictures, phone frames and the drawn Q-20 panels keep their size. If the browser refuses storage, the size holds for that visit only.
- **Propose a change**: shows the exact public text first, warns about keys or real email addresses, then opens a prefilled GitHub issue. Nothing is sent from the page.

## Status board

`#/status` shows the board kept in `status/` (how to keep it current: [`status/README.md`](../status/README.md)). One row per item Khalid asked for, Discover first, then areas A to L, with each part's pictures gathered in one place. Filters: `state=`, `area=`, `unclaimed=1` (no owner and no live PR, queued or not), `lost=1` (unclaimed and not queued), and `view=pictures` (which pictured journeys are current or outdated; an outdated journey also says so above its pictures).

- Pull request state is never typed. `tools/build-site.mjs` reads the public GitHub API at every build (`tools/lib/status-github.mjs`: the PR lists, then the version tags on each production branch) and writes `data/status-github.json`. The page shows GitHub's state for rows with PRs and marks a row whose written state disagrees. The read is best effort: if GitHub cannot be reached the build still succeeds and the page says the rows show their written state. `--no-sync` or `UX_STATUS_SYNC=off` skips it; `--github <file>` uses a saved read (save one without `--work-only`, which leaves out the pictures What's new needs, so rows could be missing from that page); one made by an older reader (`reader` mark) is not trusted for merged PRs.
- The page only fetches its own files (`connect-src 'self'`); GitHub is read at build time, not by the visitor's browser.
- The logic is `site/status-lib.mjs` (pure, tested in `tests/status-board.test.mjs`).

## Compare the options (Q-20)

`#/compare/Q-20` shows the proposal for "wide window on Bricks and Goals" as one permanent page: **Today**, **List with detail** and **One column**, side by side when there is room (two across or stacked on a smaller screen) or one at a time (`layout=today|list-detail|one-column|all`).

- Same sample data and starting state in every panel. A width control (minus/plus one pixel, a number box, a slider and presets 360, 480, 669, 670, 671, 900, 1200) and a reset. Query: `w=` width, `lang=en|ar`, `start=chat|none`.
- The journey from the advisory review is playable: two similarly named Bricks, an unsent draft, an active call, the Goals shortcut, Back, a resize across 669/670/671, a saved Goals link and Arabic right-to-left. A list of checks says which are **measured** (goal reached, resize, Back) and which hold **by the sample** (draft, call, selection are kept by construction, not proven).
- Honest labels: the strip above each panel says **Sample data**; Today is "partly captured" (only the empty placeholder beside Bricks and Goals is confirmed in game code; Today with a chat open is marked ASSUMED); the other two are "Simulated proposal". These are drawn with plain page elements, not the real components, because the real ones cannot run in this site. The 670 px breakpoint is an assumption from the review. A "What this page cannot show" list is on the page.
- Feedback on a step builds a prefilled GitHub issue with the same public-text preview and warnings as the Suggest form. Nothing is sent from the page.
- The state logic is in `site/compare-lib.mjs` (pure, tested); the page is `site/compare.js`. Panels scale down to fit a phone.
- To open it before the site is hosted: `npm run build && npm run serve`, then http://127.0.0.1:4173/#/compare/Q-20. The local server only listens on 127.0.0.1, so a phone needs the hosted site or a tunnel to that port.

## Safe by construction

- Strict Content Security Policy (`default-src 'none'; script-src 'self' <Sentry hosts>; style-src 'self'; font-src 'self'; img-src 'self' data:`). No inline script and no inline style, which `tests/build-site.test.mjs` checks. The only outside file is the Sentry loader (see below).
- Record text is only ever put into the page with `textContent`. Markdown is turned into plain blocks, and a link is kept only when it is `https://` or an in-page `#/` route.
- `frame-ancestors` cannot be set in a meta tag, so it goes in the response headers. One file, `tools/lib/policy.mjs`, holds the policy, the common headers and the content types. Cloudflare Pages reads `_headers` from the build (`dist/_headers`, written from that file; at most 100 rules, every line under 2,000 characters). Content-type rules name exact files (the site's `.js`/`.mjs` files and `data/export.md`), never a glob like `/*.js`, because a host matches rules on the requested path and a glob would give a missing script address's HTML 404 page a JavaScript type. `tools/serve.mjs` sends the same policy locally, on every response including 404s (no HSTS, because it is plain HTTP). A test checks that the page's meta policy is the same policy without `frame-ancestors`.
- `site/404.html` is a plain page with no script or style of its own. A top-level `404.html` makes Cloudflare Pages answer unknown addresses with a real 404 instead of the home page.
- Held-back evidence (`public: no`) inside a public record is reduced to the fixed text "Evidence held back" (never its own label) before anything is generated: its label, source, note, revision, date, version, picture path and any nested field are dropped, and a picture named only by held-back evidence is not copied. `tests/headers.test.mjs` plants markers to prove it.

## Error monitoring (Sentry)

The viewer reports its own runtime errors and traces to Sentry through the **Loader Script**, so the viewer stays free of a package or a build step.

- **Telemetry is on** (`TELEMETRY_ON = true`, Khalid's decision 6 Dec 2026; it shipped off at launch under hosting plan v2.1, H8). `site/sentry-config.js` defines `window.sentryOnLoad`, then adds the Sentry loader script only when `shouldLoadTelemetry(location.hostname, location.protocol, TELEMETRY_ON, checkFlag)` is true: host exactly `ux.bawes.net`, protocol `https:`, and either `TELEMETRY_ON` is true or `localStorage.getItem('ux-telemetry-check') === '1'` (the check flag, for trying it on the live site before the switch). `index.html` has no loader tag. A script tag cannot hold the config because the policy forbids inline script.
- The key in the loader address is a public, send-only client key. It is meant to be in the repo.
- On: errors, tracing (all traces), logs. Off: session replay (also off in the project's loader settings), personal data.
- Traces need the loader's tracing bundle, which Sentry serves only when **Tracing** is on in the project's Loader Script settings. With that bundle `sentryOnLoad` adds `browserTracingIntegration` itself, so every page load and route change sends a trace. With an errors-only bundle the function is missing, nothing is added, and no traces are sent. The live Sentry check after a deploy (Hermes file `hermes-ux-sentry-check.md`) confirms which bundle loads and that a page visit sends a trace.
- Before anything is sent: the user, cookies, headers and body are removed, every text in an error, trace (name, spans, breadcrumbs) or log loses any address query, a page route keeps only its first part (`#/search`, `#/r`, so neither what was searched for nor which record was opened is sent), and console and typed-input breadcrumbs are dropped. No tracing header is added to any request, since the viewer only talks to itself.
- The policy is opened only for Sentry: scripts from `js.sentry-cdn.com` and `browser.sentry-cdn.com`, connections to `o70039.ingest.us.sentry.io`. `index.html` (meta tag), `tools/serve.mjs` and `dist/_headers` all take the same policy from `tools/lib/policy.mjs`, and a test checks that they match.
- Checked 5 Dec by typing made-up words into search and the Suggest form with a Sentry SDK pointed at a capture point: before this change the page address with the search words left in every navigation trace (`url.full`); after it, nothing typed, searched or opened appears in the errors, traces or logs sent. The check used the npm SDK, since the real loader is unreachable from the build sandbox. Free text inside an error message is not scanned, so the viewer must never put typed text in an error.
- If the loader is blocked (an ad blocker, no network) the viewer works the same and is simply not monitored.
- Whether Sentry's logs arrive depends on the loader bundle Sentry serves for this project. `enableLogs` is set, and it does nothing if the bundle has no logs support.

## Known gaps

- No per-area export yet (only the one whole export).
- The related GitHub issues list is not built.
- The viewer was driven with a headless browser by hand; there is no browser test in CI yet. `tests/viewer-lib.test.mjs` covers the logic and `tests/build-site.test.mjs` the build.
