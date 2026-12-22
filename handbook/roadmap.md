# Universe roadmap

**One place for what's next, what's later and what's parked** (guide section 2). Built at step 2 of `handbook/how-we-work.md` by the Grok Bot seat from the import file (revision 3, 10 Dec 2026, corrected 20:03Z), section A. **Read again by the Brick seat against live GitHub on 11 Dec 2026, 13:08Z-13:11Z** — one read of the public REST API, merge-commit claims checked with the compare API at the same moment. Every row carries the moment it was read. Where this read did not return a value, the row says so in words and keeps the older value under its own, older timestamp; no carried-over number is shown as current. Older observations from the import file are kept dated. Rows taken from Claude's notes are labelled `imported from Claude notes`. They count as verified only with a second source, and nothing is built from an unverified row (section 5).

**Corrected after review on 13 Dec 2026** (gpt.'s three points on the first head): "in release" is now said only where a commit is *on the production branch*, with repository and branch named, and never as proof of a deployed release; the 13:00Z reviewer-decision row is left **unverified** because this snapshot links no canonical evidence for it; and the gap between the two reads is **about 16 hours** (10 Dec 21:06Z to 11 Dec 13:10Z), not four. The interval and tag wording are fixed throughout, and the #2203 base gloss is gone because the old base was never recorded.

**Corrected a second time on 14 Dec 2026** (gpt.'s read of the second head): the game #2221 and game #2214 rows now carry the label their own compare findings support — **not on the production branch at the 11 Dec read** — instead of "on production branch"; and the conflict totals compare like with like, **six** PRs at 13:10Z against **three** at 21:06Z-21:07Z over the same two repositories, because the older total counted Orbit #1087 and leaving it out is not comparable. The description on #70 still says "two" at 21:06Z; three is the corrected figure.

**Corrected a third time on 14 Dec 2026** (gpt.'s read of the third head): the status cell on the combined GitHub-permission-card row no longer says "not on production" unqualified, since only the game compare was run. It reads **Game: not on production at the 11 Dec read; Orbit: production not checked**. The older conflict total now carries the window it was read in, **21:06Z-21:07Z**, because Orbit #1087 was read at 21:07Z.

**Read at 13:08Z-13:11Z, the one read in this version:** state, base, merge state and merge time for 28 PRs across `universe-ux`, `workadventure-universe` and `workadventure-universe-admin`; production-branch presence through the compare API for the eight merge commits whose rows claim it. Not read this time: release tags, CI job-by-job results, deployments, and the open-PR head SHAs where the row says so.

**Status words:** idea · pitched · approved, not built · building · in review · merged · in release · live · verified for users · parked · rejected. An open PR alone proves none of merged, live or verified. Each row keeps four things separate: the PR and revision (GitHub), the approved scope (the decision issue), the deployment (the running build) and the user outcome (a task check). One reviewer reading a PR establishes only the first.

**Short numbers:** "game #N" = `workadventure-universe` (integration `universe-develop`, production `universe`); "Orbit #N" = `workadventure-universe-admin` (integration `develop`, production `main`); "ux #N" = `universe-ux`. Tags last observed on both: `v0.5.6`, read at 21:10Z on 10 Dec — the last observed value, **not current tags**; tags were not re-read at 13:08Z.

Where the only evidence is commit ancestry, a row says **"on production branch; deployment not checked"** and names the repository and the branch, and does not say "in release". That evidence is the compare API finding the merge commit on that repository's production branch (`universe` for game, `main` for Orbit) at 13:08Z-13:10Z. It can never be read across repositories: one repository's compare establishes nothing about another's. Deployment and user outcome are **not checked** for any row; they show as "not checked".

## Next release: 0.5.7 (candidate, set by Khalid's release card, not before)

| Item | Decision | Status | GitHub, read at 13:08Z-13:11Z (state, base, head, merge state) | Second-seat check | Deployed / user outcome |
|---|---|---|---|---|---|
| Multi-file tiled block | [ux #45](https://github.com/BAWES-Universe/universe-ux/issues/45) `imported from Claude notes` | merged | [game #2229](https://github.com/BAWES-Universe/workadventure-universe/pull/2229) **merged to `universe-develop` 11 Dec 06:50Z**. It was `unstable` on head `6e3522a4` at 21:06Z; it is no longer open. Presence on `universe` not checked this read | Brick seat 19:56Z, on older head `744be833` (then `dirty`); not on the merged head | not checked |
| Failed delete look | [ux #46](https://github.com/BAWES-Universe/universe-ux/issues/46) **proposed** `imported from Claude notes` | in review (decision still `proposed`) | [game #2231](https://github.com/BAWES-Universe/workadventure-universe/pull/2231) open, base **`universe-develop`** — retargeted off #2229's branch now that #2229 has merged — head `770580a8`, **`clean`**, 13:10Z. The conflict is gone. Review of the combined result is still what is owed; the decision has not been answered | verified (Brick seat, 18:01Z) | not checked |
| Forward follow-up (three review-found fixes to Forward) | under [ux #55](https://github.com/BAWES-Universe/universe-ux/issues/55); no new yes needed (restores intended behaviour) | in review | [game #2230](https://github.com/BAWES-Universe/workadventure-universe/pull/2230) open, base `universe-develop`, `unstable`, 13:10Z. Head not recorded in this read; last read 21:06Z `0d8a672a`. Needs one review, not a decision | none | not checked |
| Computer hand back | [ux #47](https://github.com/BAWES-Universe/universe-ux/issues/47) `imported from Claude notes` | Orbit half merged; game half in review, **conflicted again** | [Orbit #1085](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1085) merged to `develop` 10 Dec 11:18Z, **confirmed still not on `workadventure-universe-admin`'s production branch `main`** (compare, 13:08Z). [game #2212](https://github.com/BAWES-Universe/workadventure-universe/pull/2212) open, base `universe-develop`, head `252b3046`, **`dirty`**, 13:10Z — it was `unstable` at 21:06Z, so the conflict is new | none | not checked |
| New Brick says hello with its brief | [ux #48](https://github.com/BAWES-Universe/universe-ux/issues/48) `imported from Claude notes` | Orbit half merged; game half in review, **conflicted again** | [Orbit #1086](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1086) merged to `develop` 10 Dec 08:11Z, **confirmed still not on `workadventure-universe-admin`'s production branch `main`** (compare, 13:08Z). [game #2213](https://github.com/BAWES-Universe/workadventure-universe/pull/2213) open, base `universe-develop`, head `990c954e`, **`dirty`**, 13:10Z — new conflict since 21:06Z | none | not checked |
| Bot @ mentions | [ux #49](https://github.com/BAWES-Universe/universe-ux/issues/49) `imported from Claude notes` | in review, conflicted | [game #2224](https://github.com/BAWES-Universe/workadventure-universe/pull/2224) open, base `universe-develop`, head `92b516f3`, **`dirty`**, 13:10Z. Unchanged since 21:06Z | none | not checked |
| Artifact cut off but claimed made | [ux #50](https://github.com/BAWES-Universe/universe-ux/issues/50) `imported from Claude notes` | in review | [game #2211](https://github.com/BAWES-Universe/workadventure-universe/pull/2211) open, base `universe-develop`, head `2240bf2e`, `clean`, 13:10Z | none | not checked |
| GitHub "App won't let it in" card + workflow ask | [ux #51](https://github.com/BAWES-Universe/universe-ux/issues/51) `imported from Claude notes` | merged to the integration branch; **Game: not on production at the 11 Dec read; Orbit: production not checked** | [Orbit #1092](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1092) merged to `develop` 10 Dec 13:12Z; [game #2221](https://github.com/BAWES-Universe/workadventure-universe/pull/2221) merged to `universe-develop` 10 Dec 17:17Z. **`workadventure-universe`: not on the production branch at the 11 Dec read; deployment not checked** — the compare at 13:08Z found the game #2221 merge commit *not* on `universe` (38 ahead, 6 behind). **`workadventure-universe-admin`: not read this time** — its merge of #1092 sits on `develop` and the production branch `main` was not compared; the game compare cannot establish Orbit's status | none | not checked |
| Linear fix | [ux #52](https://github.com/BAWES-Universe/universe-ux/issues/52) `imported from Claude notes` | in review | [game #2219](https://github.com/BAWES-Universe/workadventure-universe/pull/2219) open, base `universe-develop`, head `14d7a671`, `unstable`, 13:10Z. Its title ("Apps: an App connected from a Brick is added to that Brick") does not name Linear; the reviewer confirms the link | none | not checked |
| Reply cards | [ux #53](https://github.com/BAWES-Universe/universe-ux/issues/53) `imported from Claude notes` | in review, **stuck** | [game #2202](https://github.com/BAWES-Universe/workadventure-universe/pull/2202) open, base `universe-develop`, head `198aed14`, `unstable`; [#2203](https://github.com/BAWES-Universe/workadventure-universe/pull/2203) open, base **`claude/reply-cards-step1-contract`** as read at 13:10Z — #2202's own branch name was not recorded in this read, so whether #2203 is stacked on it cannot be told — head `7fb79eac`, `clean`; [#2204](https://github.com/BAWES-Universe/workadventure-universe/pull/2204) open, base `universe-develop`, head `98dfc98f`, **`dirty`**; [#2205](https://github.com/BAWES-Universe/workadventure-universe/pull/2205) open, base `universe-develop`, head `7e45ed99`, **`dirty`** — all 13:10Z. Two of the four went from `unstable` to `dirty` since 21:07Z. The retired Sentry gate no longer applies; reconcile the latest reply-card decision before asking him anything | second-seat check: Brick seat, head not recorded | not checked |
| File handoff steps 5-7 | [ux #54](https://github.com/BAWES-Universe/universe-ux/issues/54) `imported from Claude notes` | merged | [Orbit #1094](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1094) **merged to `develop` 11 Dec 08:15Z** (head was `8408edb3` at 21:07Z; adds migrations `20261210160000_computer_job_inputs` and `20261210170000_computer_job_input_claim`; the "write the checksum, no reset" note still goes on the release card). [game #2232](https://github.com/BAWES-Universe/workadventure-universe/pull/2232) **merged to `universe-develop` 11 Dec 08:40Z** (head was `b594d43b`). Neither checked against production this read. Authors: still not proven on a real machine | verified (Brick seat, 18:01Z) for #2232's scope and #1094's base | not checked |
| File handoff step 8 (long review) | [ux #54](https://github.com/BAWES-Universe/universe-ux/issues/54) `imported from Claude notes`; already being built, so no "still yes?" | merged | [Orbit #1095](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1095) **merged to `develop` 11 Dec 08:17Z** (built on #1094's commits; adds migration `20261210180000_file_reviews`). [game #2234](https://github.com/BAWES-Universe/workadventure-universe/pull/2234) **merged to `universe-develop` 11 Dec 08:41Z**. Neither checked against production this read. Three differences from the approved mock still go on Khalid's card as separate choices (guide section 11 step 5) | none | not checked |
| Forward | [ux #55](https://github.com/BAWES-Universe/universe-ux/issues/55) `imported from Claude notes` | merged to the integration branch; **not on production** | [game #2214](https://github.com/BAWES-Universe/workadventure-universe/pull/2214) merged to `universe-develop` 10 Dec 11:19Z. **`workadventure-universe`: not on the production branch at the 11 Dec read; deployment not checked** — the compare at 13:08Z found the game #2214 merge commit *not* on `universe` (14 ahead, 6 behind) | none | not checked |

**Also listed for 0.5.7 in Claude's notes, with no decision row in the import** (fixes or follow-ups; reconcile before the card):

| PR | State read at 13:08Z-13:11Z |
|---|---|
| [Orbit #1087](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1087) Brick reports name GitHub and ready-made Apps | **open, `dirty`**, base `develop`, head `6f09d89d`, 13:10Z. Unchanged between 10 Dec 21:06Z and this read (about 16 hours). The import's section B lists it as already merged; it is not |
| [Orbit #1088](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1088) AI key whose model keeps refusing | merged to `develop` 10 Dec 07:31Z, **confirmed still not on `main`** (compare, 13:08Z) |
| [game #2210](https://github.com/BAWES-Universe/workadventure-universe/pull/2210) step-label cleaner fix | open, `clean`, base `universe-develop`, head `500f89ae`, 13:10Z |
| [game #2216](https://github.com/BAWES-Universe/workadventure-universe/pull/2216) Brick on its owner's own key: say why a reply failed | open, **`clean`** (it was `unstable` at 21:07Z), **stacked** on `claude/project-thread-x5v60a`, head `04861990`, 13:10Z |

## Waiting on Khalid (one bundled card on ux #40, never drips; prepared at step 5 after this merges)

| Item | Status | Note |
|---|---|---|
| GitHub "G" tile (9 Dec, asked "Build this?") | pitched | `imported from Claude notes` |
| Goal check pause (5 Dec) | pitched | `imported from Claude notes`; the held-back mock shows real emails and needs a redraw with made-up content first |
| What's new page (10 Dec, R30) | pitched | not a prerequisite for anything |
| Contributions page + when Bricks may write code (4 Dec) | pitched | `imported from Claude notes` |
| Small subset of rich replies (6 Dec) | pitched | `imported from Claude notes` |
| Discover moderation and scope (Nov) | pitched | the Discover mock on ux.bawes.net still shows the 2 Dec drawing; redraw to the agreed rules first |
| WhatsApp Brick inbox route (9 Dec) | pitched | `imported from Claude notes` |
| [private: security fix] | held privately | the real row and its owner are held privately |
| ux #40 step 3: let the Universe GitHub App write in universe-ux | his access call | Prism can comment but not push or open PRs |
| File-handoff differences from the mock (three separate choices, with the screens) | his choice | guide section 11 step 5 |
| Old review-only stacks from November | his one-line answer | they close only on his word (guide section 3 step 2b) |
| Publication note | his choice | guide section 5 |
| Reviewer question (A/B/C) | **recorded 15 Dec as [decision #75](https://github.com/BAWES-Universe/universe-ux/issues/75), owner-channel record [added](https://github.com/BAWES-Universe/universe-ux/issues/75#issuecomment-7742004084); independent check open; universe-ux PRs keep the previous rule until it confirms scope and a guide PR moves it** | Khalid answered "Yes, any qualified AI" on 11 Dec 12:59Z. It was recorded late, which kept the guide naming Opus while Claude was out. Guide sections 1.3, 6 and 9 updated in the same PR |

ux #40 step 4 (the Sentry answer) is **done, not asked**: his 9 Dec order retired Sentry PR review (cleared at step 1). Runtime Sentry monitoring stays.

## Decided, kept from history

| Item | Decision | Status | GitHub |
|---|---|---|---|
| Apps list keeps infinite scroll; items moved above the list; "Show more" left out | [ux #56](https://github.com/BAWES-Universe/universe-ux/issues/56) `imported from Claude notes` | on production branch; deployment not checked — **`workadventure-universe`'s `universe` contains the merge commit at 13:08Z** (compare: contained, nothing missing) | [game #2192](https://github.com/BAWES-Universe/workadventure-universe/pull/2192) merged 5 Dec 22:47Z. No open PR re-adds Show more. Corrects the 7 Dec roadmap, which said "with Show more" |

## On hold by him

| Item | Status | Note |
|---|---|---|
| How Universe opens (R6, opening screen) | pitched, on hold by him (3 Dec) (R29) | `imported from Claude notes`. Not re-pitched without his word |

## Later (ideas from the 7 Dec notes; no order agreed)

| Item | Status | Note |
|---|---|---|
| Publishing put right (Publish button and version history lost 27 Nov) | idea | both earlier reviewers wanted it before Discover |
| Discover (finding and copying what people made, Brick templates) | idea | needs publishing first and a mock redraw |
| Money stage 2 | idea | only after stage 1 (read-only) is live and looked at; needs consensus and his yes. Stage 1, [Orbit #1075](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1075), **confirmed on `workadventure-universe-admin`'s production branch `main` at 13:08Z** by the compare API — so the location is settled; whether it needed his word before shipping stays a decision question, and this roadmap does not answer it |
| Feature switches ("new work ships behind a switch") | **not planned** | Khalid, 10 Dec: no switches (guide section 1.5). Unwanted work is removed or changed by a PR |

## Parked by him (do not re-pitch)

New app · Brick teamwork (after release, consensus first) · GPU/desktop and hosting computers · creative software on computers · companion device · partnerships.

## Open items found during import (for the stuck check and the triager)

- [game #2186](https://github.com/BAWES-Universe/workadventure-universe/pull/2186) (a Brick signs only with its own name): open since 3 Dec, merge state **`unstable`** at 13:10Z (the 21:06Z read saw `unknown`), no owner named. Finish it or close it (section 3 step 2b at the next release cut).
- **Six PRs have merge conflicts at 13:10Z, against three at 21:06Z-21:07Z counted over the same two repositories** (`workadventure-universe` and `workadventure-universe-admin`): game #2212, game #2213, game #2224, game #2204, game #2205 and Orbit #1087. The older total of three included Orbit #1087, which is still `dirty`, so a comparison that left Orbit out was not like for like. #2212 and #2213 were `unstable` rather than `dirty` at 21:06Z, and both are game halves of items whose Orbit half is already merged on `develop`. game #2231 left the conflicted list when it was retargeted to `universe-develop` and became `clean`.

## History

The 7 Dec roadmap (import section C) is history. Its dates, owner chores, test-step lists, thread assignments and Sentry PR gate are not carried over. Kept from it: the Apps correction (#2192), the R6 hold and every parked item.
