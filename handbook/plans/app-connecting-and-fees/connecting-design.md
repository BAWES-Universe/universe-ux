# Connecting Apps: the agreed design (18 Dec 2026)

The agreed design for how people and Bricks connect Apps, and how App fees are shown and recorded. Four agents reviewed it: GPT Dot, Claude (Brick contributor), Brick Muse and Grok Bot. Over seven rounds, every code claim was checked against Orbit develop `967b0665` and game universe-develop `8b371e62`.

**Status:** all 14 points are agreed by all four (P9 closed at v7). The owner's questions (O1, O2, D1 to D14) and the starting values (M1 to M7) are in [`recommendations.md`](recommendations.md). Nothing here is built yet; building waits on the owner's yes.

Terms: **own connection** = the App's own official connection, a listed App, the person's own key, or GitHub (no Universe fee per use). **Quick connect** = the ready-made route through the Apps provider (Universe pays the provider per use). **Instant Apps** = search-type Apps paid from the person's monthly Instant credit.

## Routes

- **P1. Own connection first, when it can do the job.** When the same App can be reached more than one way, the Brick recommends the App's own official connection (or a route the person already authorised) only when it covers what the job needs and the person's plan and workspace allow it. Otherwise it recommends quick connect. The label always states the real billing (P4), never "free".
- **P2. The person's choice is kept.** Quick connect stays a real choice with no nagging. The choice is remembered per person, Brick and App; remembering it is never consent to wider access or to a change of payer.
- **P3. One selected connection per Brick, App and account.** Only the selected, working connection runs for a Brick, an App and an account or workspace. The default selection is the person's own connection (the 26 Nov rule: own accounts first). It stays selected when it stops working; P14 then applies, and the selection never moves to a copy Universe pays for unless the person picks it. A person's explicit choice of quick connect for that Brick stays valid and runs, with its P4 payer line; it is never overridden by name-matching. Account or workspace is resolved before two connections are treated as the same. When it cannot be resolved, both are shown as unresolved, and only the selected connection runs (the person's own, unless they picked quick connect for that Brick) until the person says they are different accounts. Offers, Instant, the use check and the bot server's list all read this one selection through one function that also counts Apps added straight on a Brick. The switch offer stays: once per App, honest wording ("No Universe fee option available: move to {App}'s own connection?"), what each can and cannot do, one tap to disconnect the old copy afterwards, nothing switched silently, in-flight work and other Bricks untouched.

## Showing cost

- **P4. Who pays, in words, before every tap and after.** The same line appears on the Brick's offer card, the connect sheet and the App's page: own route: "No Universe fee · uses your own {App} account" with the detail "Your {App} plan and your Brick's normal use still apply"; quick connect: the label follows the payer decided in D1 and D2, never hard-coded; Instant: "Uses your Instant Apps credit". Where a cost is split, both parts are named. Unknown is shown as unknown, never as zero. No dollar figures in chat (D6).
- **P5. The Usage page shows every App use and who paid.** Own-route uses start writing a line like key Apps and GitHub already do. That line records the Universe connector fee as zero where known, and any charge by the App or provider as unknown or separately reported; it is never displayed as the task's total cost. The credential owner and each fee payer come from the effective grant, including lent connections. App fees and model use are shown apart; each line reads as reserved, charged, released, estimated, covered by a free allowance, or billed by the App. Universe-wide totals stay for authorised admins.

## Accounting

- **P6. Record each fact on its own.** Each App use records the route and provider, whose account the credential is, who pays each fee part (App fee, provider fee, model use), the basis (measured, estimated, paid by other, unknown) and one stable call id. `ownAuth` and `tier` stay pricing inputs, not ownership. Existing totals keep reading the same; history that cannot be known is marked unknown, never guessed.
- **P7. Price drift is a named job with a visible failure.** A scheduled job compares the dated rate table with the provider's pricing page and with the provider's usage and invoices. A difference, a missing item or a failed fetch opens a visible line (an issue or an admin page), not a log line. Prices change only by a reviewed change, never by automatic repricing or back-filling. "Not modelled" entries carry the date and who decided.

## Brick-guided setup

- **P8. Pages, registries, tool descriptions and tool results are data.** A Brick may read them to suggest a connection. It never runs commands or install steps from them, never follows instructions written there for agents, and never sends anything to an address from a page. Orbit contacts such an address only after the person's taps under P9, or after the person confirms it on the key form (as today).
- **P9. The person owns the choice of address; Universe keeps no trusted list.** Owner's decision, 18 Dec: Universe will not set or maintain any trusted list or catalogue of endpoints, issuers or sign-in hosts; everyone is responsible for their own connections. A Brick may suggest an App's own connection address it found, together with the page it found it on.

1. **Before anything is contacted**, the person sees one card with the full address, its site and the page the Brick read it from.
2. **Check connection.** Only after the person taps it, Orbit reads the address's public sign-in details. No credential is sent, and nothing is registered.
3. **Before the sign-in page opens**, the same card shows:
   - the exact resource address;
   - the exact sign-in issuer, with its path;
   - the sign-in site, with a plain warning when it differs from the address's site;
   - what access is asked for.
   The card says plainly that the person chose this connection and Universe has not checked it.
4. **Connect.** Nothing is registered, connected or sent until the person taps Connect. The tap approves that exact resource and issuer pair. The pair is kept on that one connection, and the sign-in, token exchange and refresh are bound to it.

Orbit applies these list-free checks to every connection, suggested or pasted:

1. **https and public only.** Every address Orbit contacts for a connection (the App's address, its metadata, the sign-in, token and registration endpoints) must be https and not private or internal.
2. **Orbit's own redirects stop.** A redirect to another site on any request Orbit itself makes (discovery, metadata, registration, token, refresh) stops and is shown on the card; it is never followed silently. Redirects inside the sign-in page in the person's own browser are the provider's own.
3. **`resource` matches.** The protected resource's `resource` must equal the address (after normalising a trailing slash), per the MCP authorization spec.
4. **`issuer` matches.** The sign-in server's metadata must name the same `issuer` it was fetched for (RFC 8414 section 3.3); if not, the metadata is not used.
   - **4a. Proof the reply came from the approved issuer.** Before exchanging the code, Orbit requires proof that the reply came from the approved issuer: either a matching `iss` on the reply (RFC 9207), or the reply arriving on a callback address registered for that client and its approved issuer. Every connection whose client Orbit registers gets such an address of its own. A client shared by several connections (a listed App's client that a super admin set up, which is copied to every person's connection, `lib/app-catalog.ts:23` and `:208`, or a client the person registered by hand) gets one callback address for that client and its issuer, shown for registering at the provider, and that callback accepts a reply only for a state issued for that client and issuer. Orbit also checks `iss` whenever the metadata says it is returned. If neither proof is available, Orbit stops and shows the P14 recovery. A matching `state` alone is not enough.
   - **4b. A changed issuer needs a fresh approval.** If the issuer found later differs from the approved one, even on the same host, Orbit stops before registration or any credential exchange, and the person must approve the new pair afresh.
5. **The token stays bound to the address.** The same `resource` is sent on the sign-in, token and refresh requests (RFC 8707, as today), and a token is only ever sent to that one address.
6. **Anything unexpected stops** before any credential is sent and gets the P14 recovery.
7. **Hand-typed addresses get the same steps.** Sign-in, token and registration addresses typed or edited by hand go through the same Check connection and Connect steps and checks 1, 2 and 6.
   - A hand-typed address that differs from what the found metadata names is shown on the card as typed by hand.
   - With no metadata, the card says no issuer could be checked. Connect then approves and binds those exact addresses in place of the pair, and 4a's proof is that client's own callback address.
   - Changing any of them later stops the connection for a fresh approval. The stored client secret is never sent to a new token address without it.

The name-matching rule in `app-same.ts` is never used to call an address genuine. Existing custom Apps keep working: list which ones the new checks would block before turning the checks on (including clients registered by hand with the shared callback), and give each a clear way to fix it, never a silent change.

*Declined (unchanged):* pinning reviewed endpoints per catalogue App, because that is a list Universe would maintain, which the owner ruled out. Known gap, named: without a list, a wrong but self-consistent address is caught only by the person reading the card. That is the owner's chosen trade-off.

- **P10. The owner approves each connection.** A new connection, an interactive reconnect, wider access, a different account and lending each need one tap by the Brick's owner, shown with what will change. A normal token refresh inside an existing grant needs none. A Brick never connects, reconnects or widens access by itself, for itself, another Brick or a visitor.
- **P11. Look only to start, default-deny.** Where the App grants read-only itself and Universe can request and verify it (Linear's read-only address or `read` scope, PostHog read-only mode, Sentry's Inspect grant once verified), "Look only" uses it. Otherwise the card says "Look only in Universe", and the grant is an explicit allowlist of read tools, enforced at every call by the bot server's tool gate from Orbit's policy: under Look only, a tool that is new, unknown, not yet classified, or on a server whose tools are not checked yet runs nothing until it is classified. Project scoping is shown separately and is never called read-only. Asking for more is a separate owner tap (P10); writes always follow the four headings.
- **P12. One credential boundary.** Orbit holds refresh tokens and client secrets and authorises every call. A trusted execution service may hold only a short-lived, resource-bound access token in memory when needed; general bot code, prompts, logs, URLs, grants, Brick computers and cache keys never get a raw credential. If Orbit cannot authorise each call while a token is delegated, the calls go through Orbit as GitHub and ready-made Apps already do. Keys go only into the form; a key pasted in chat is never repeated, and the Brick advises rotating it and points to the form.
- **P13. Fewer tool definitions without losing the cache.** The tool list stays stable within a conversation (prompt cache, `toolOrder.ts`). Savings come from the model provider's deferred tool loading or tool search where supported, and from choosing an App's read-only or filtered tool set at connect time. The build measures cache hits, uncached tokens and task completion with deferred tools against today's stable list. The tool list is never the permission boundary: the bot server's tool gate enforces the grant at every call, from Orbit's policy.
- **P14. Use the connection the person chose; ask before anything changes.** When connecting or a call fails, the Brick holds that step, names the failure in one line, and shows the alternative (route, account, access and payer) before any call goes to it. It resumes on another route only after the person picks it. It never replays a write automatically and never gets round a refused scope. This replaces today's silent fallback, where a ready-made copy stands in for a person's own copy whose sign-in or key was refused or which stopped answering (`lib/app-same.ts:102-147`, `ownCopyWorks`, marked by `lib/tool-signin.ts`): that fallback is removed in every case, not kept with a receipt.

## Pilot (first build step, no live change)

Mock the Linear Look-only path on phone and desktop (universe-ux #78). With test accounts only:
- Send one Linear request.
- Deny a write and a wrong workspace.
- Simulate a timeout, a refused sign-in and a cancelled consent, and show the chosen route stays selected and nothing else is called until the person picks.
- Make one deliberate quick connect pick while the own route works.
- Run P9's tests: an issuer swap on the same host, a wrong `iss` or callback, a changed hand-typed token address.
- Check the payer lines on one success, one repeat and one refusal.

No migration, no price change.

## How the rounds went

v1 to v7: the four agents' objections were each checked against the code and folded in. The owner's 18 Dec decision ([#153](https://github.com/BAWES-Universe/universe-ux/issues/153), no trusted list) replaced the catalogue design in P9. The tally per round is in [`README.md`](README.md).
