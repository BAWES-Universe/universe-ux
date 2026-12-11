# Universe roadmap

**One place for what's next, what's later and what's parked** (guide section 2). Built at step 2 of `handbook/how-we-work.md` by the Grok Bot seat from the import file (revision 3, 10 Dec 2026, corrected 20:03Z), section A, **reconciled against live GitHub on 10 Dec 2026, 21:06Z-21:10Z**. Every state below is what the importer read itself at that time. Older observations from the import file are kept dated. Rows taken from Claude's notes are labelled `imported from Claude notes`. They count as verified only with a second source, and nothing is built from an unverified row (section 5).

**Status words:** idea · pitched · approved, not built · building · in review · merged · in release · live · verified for users · parked · rejected. An open PR alone proves none of merged, live or verified. Each row keeps four things separate: the PR and revision (GitHub), the approved scope (the decision issue), the deployment (the running build) and the user outcome (a task check). One reviewer reading a PR establishes only the first.

**Short numbers:** "game #N" = `workadventure-universe` (integration `universe-develop`, production `universe`); "Orbit #N" = `workadventure-universe-admin` (integration `develop`, production `main`); "ux #N" = `universe-ux`. Current release tags on both: `v0.5.6`.

"In release" below means the importer found the merge commit on the production branch (compare API, 21:10Z). Deployment and user outcome are **not checked** for any row; they show as "not checked".

## Next release: 0.5.7 (candidate, set by Khalid's release card, not before)

| Item | Decision | Status | GitHub, read by the importer (state, base, head, checked at) | Second-seat check | Deployed / user outcome |
|---|---|---|---|---|---|
| Multi-file tiled block | [ux #45](https://github.com/BAWES-Universe/universe-ux/issues/45) `imported from Claude notes` | in review | [game #2229](https://github.com/BAWES-Universe/workadventure-universe/pull/2229) open, base `universe-develop`, head `6e3522a4`, `unstable` (checks running), 21:06Z. Not merged. The builder of #2229 owns any conflict work | Brick seat 19:56Z, on older head `744be833` (then `dirty`); not on the current head | not checked |
| Failed delete look | [ux #46](https://github.com/BAWES-Universe/universe-ux/issues/46) **proposed** `imported from Claude notes` | in review (decision still `proposed`) | [game #2231](https://github.com/BAWES-Universe/workadventure-universe/pull/2231) open, **stacked**: base `claude/project-thread-wwdlm6` (#2229's branch), head `8b4b94e7`, **`dirty`** (merge conflict), 21:06Z. Not ready: rebase, retarget after #2229 merges, review the combined result. Author: mock not compared, no real-server run | verified (Brick seat, 18:01Z) | not checked |
| Forward follow-up (three review-found fixes to Forward) | under [ux #55](https://github.com/BAWES-Universe/universe-ux/issues/55); no new yes needed (restores intended behaviour) | in review | [game #2230](https://github.com/BAWES-Universe/workadventure-universe/pull/2230) open, base `universe-develop`, head `0d8a672a`, `unstable`, 21:06Z. Needs one review, not a decision | none | not checked |
| Computer hand back | [ux #47](https://github.com/BAWES-Universe/universe-ux/issues/47) `imported from Claude notes` | Orbit half merged; game half in review | [Orbit #1085](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1085) merged to `develop` 10 Dec 11:18Z, not on `main` (21:10Z). [game #2212](https://github.com/BAWES-Universe/workadventure-universe/pull/2212) open, base `universe-develop`, head `252b3046`, `unstable`, 21:06Z | none | not checked |
| New Brick says hello with its brief | [ux #48](https://github.com/BAWES-Universe/universe-ux/issues/48) `imported from Claude notes` | Orbit half merged; game half in review | [Orbit #1086](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1086) merged to `develop` 10 Dec 08:11Z, not on `main` (21:10Z). [game #2213](https://github.com/BAWES-Universe/workadventure-universe/pull/2213) open, base `universe-develop`, head `990c954e`, `unstable`, 21:06Z | none | not checked |
| Bot @ mentions | [ux #49](https://github.com/BAWES-Universe/universe-ux/issues/49) `imported from Claude notes` | in review | [game #2224](https://github.com/BAWES-Universe/workadventure-universe/pull/2224) open, base `universe-develop`, head `92b516f3`, **`dirty`** (merge conflict), 21:06Z | none | not checked |
| Artifact cut off but claimed made | [ux #50](https://github.com/BAWES-Universe/universe-ux/issues/50) `imported from Claude notes` | in review | [game #2211](https://github.com/BAWES-Universe/workadventure-universe/pull/2211) open, base `universe-develop`, head `2240bf2e`, `clean`, 21:06Z | none | not checked |
| GitHub "App won't let it in" card + workflow ask | [ux #51](https://github.com/BAWES-Universe/universe-ux/issues/51) `imported from Claude notes` | merged | [Orbit #1092](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1092) merged to `develop` 10 Dec 13:12Z; [game #2221](https://github.com/BAWES-Universe/workadventure-universe/pull/2221) merged to `universe-develop` 10 Dec 17:17Z. Neither on production (21:10Z) | none | not checked |
| Linear fix | [ux #52](https://github.com/BAWES-Universe/universe-ux/issues/52) `imported from Claude notes` | in review | [game #2219](https://github.com/BAWES-Universe/workadventure-universe/pull/2219) open, base `universe-develop`, head `14d7a671`, `unstable`, 21:06Z. Its title ("Apps: an App connected from a Brick is added to that Brick") does not name Linear; the reviewer confirms the link | none | not checked |
| Reply cards | [ux #53](https://github.com/BAWES-Universe/universe-ux/issues/53) `imported from Claude notes` | in review, **stuck** | [game #2202](https://github.com/BAWES-Universe/workadventure-universe/pull/2202) head `198aed14`; [#2203](https://github.com/BAWES-Universe/workadventure-universe/pull/2203) head `b188661a`, stacked on #2202's branch; [#2204](https://github.com/BAWES-Universe/workadventure-universe/pull/2204) head `98dfc98f`; [#2205](https://github.com/BAWES-Universe/workadventure-universe/pull/2205) head `7e45ed99`. All open, `unstable`, 21:06Z-21:07Z. The retired Sentry gate no longer applies; reconcile the latest reply-card decision before asking him anything | second-seat check: Brick seat, head not recorded | not checked |
| File handoff steps 5-7 | [ux #54](https://github.com/BAWES-Universe/universe-ux/issues/54) `imported from Claude notes` | in review | [Orbit #1094](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1094) open, base `develop`, head **`8408edb3`**, `unstable`, 21:07Z (merge first; adds migrations `20261210160000_computer_job_inputs` and `20261210170000_computer_job_input_claim`; the "write the checksum, no reset" note goes on the release card). [game #2232](https://github.com/BAWES-Universe/workadventure-universe/pull/2232) open, base `universe-develop`, head **`b594d43b`**, `unstable`, 21:07Z. Authors: not proven on a real machine yet | verified (Brick seat, 18:01Z) for #2232's scope and #1094's base | not checked |
| File handoff step 8 (long review) | [ux #54](https://github.com/BAWES-Universe/universe-ux/issues/54) `imported from Claude notes`; already being built, so no "still yes?" | in review | [Orbit #1095](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1095) open, base `develop`, head **`11f22279`**, `unstable`, 21:07Z (built on #1094's commits; adds migration `20261210180000_file_reviews`). [game #2234](https://github.com/BAWES-Universe/workadventure-universe/pull/2234) open, base `universe-develop`, head **`b7fc15ac`**, `unstable`, 21:07Z. Three differences from the approved mock go on Khalid's card as separate choices (guide section 11 step 5) | none | not checked |
| Forward | [ux #55](https://github.com/BAWES-Universe/universe-ux/issues/55) `imported from Claude notes` | merged | [game #2214](https://github.com/BAWES-Universe/workadventure-universe/pull/2214) merged to `universe-develop` 10 Dec 11:19Z, not on `universe` (21:10Z) | none | not checked |

**Also listed for 0.5.7 in Claude's notes, with no decision row in the import** (fixes or follow-ups; reconcile before the card):

| PR | State read by the importer |
|---|---|
| [Orbit #1087](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1087) Brick reports name GitHub and ready-made Apps | **open, `dirty`**, base `develop`, head `6f09d89d`, 21:07Z. The import's section B lists it as already merged; it is not |
| [Orbit #1088](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1088) AI key whose model keeps refusing | merged to `develop` 10 Dec 07:31Z, not on `main` (21:10Z) |
| [game #2210](https://github.com/BAWES-Universe/workadventure-universe/pull/2210) step-label cleaner fix | open, `clean`, base `universe-develop`, head `500f89ae`, 21:07Z |
| [game #2216](https://github.com/BAWES-Universe/workadventure-universe/pull/2216) Brick on its owner's own key: say why a reply failed | open, `unstable`, **stacked** on `claude/project-thread-x5v60a`, head `2dd60def`, 21:07Z |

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
| Reviewer question (A/B/C) | his choice | guide section 12 |

ux #40 step 4 (the Sentry answer) is **done, not asked**: his 9 Dec order retired Sentry PR review (cleared at step 1). Runtime Sentry monitoring stays.

## Decided, kept from history

| Item | Decision | Status | GitHub |
|---|---|---|---|
| Apps list keeps infinite scroll; items moved above the list; "Show more" left out | [ux #56](https://github.com/BAWES-Universe/universe-ux/issues/56) `imported from Claude notes` | in release (on `universe`, 21:10Z); deployment not checked | [game #2192](https://github.com/BAWES-Universe/workadventure-universe/pull/2192) merged 5 Dec 22:47Z. No open PR re-adds Show more. Corrects the 7 Dec roadmap, which said "with Show more" |

## On hold by him

| Item | Status | Note |
|---|---|---|
| How Universe opens (R6, opening screen) | pitched, on hold by him (3 Dec) (R29) | `imported from Claude notes`. Not re-pitched without his word |

## Later (ideas from the 7 Dec notes; no order agreed)

| Item | Status | Note |
|---|---|---|
| Publishing put right (Publish button and version history lost 27 Nov) | idea | both earlier reviewers wanted it before Discover |
| Discover (finding and copying what people made, Brick templates) | idea | needs publishing first and a mock redraw |
| Money stage 2 | idea | only after stage 1 (read-only) is live and looked at; needs consensus and his yes. Stage 1, [Orbit #1075](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1075), is on `main` (21:10Z) |
| Feature switches ("new work ships behind a switch") | idea | guide section 1.5: no switch system exists yet |

## Parked by him (do not re-pitch)

New app · Brick teamwork (after release, consensus first) · GPU/desktop and hosting computers · creative software on computers · companion device · partnerships.

## Open items found during import (for the stuck check and the triager)

- [game #2186](https://github.com/BAWES-Universe/workadventure-universe/pull/2186) (a Brick signs only with its own name): open since 3 Dec, mergeable state `unknown`, no owner named. Finish it or close it (section 3 step 2b at the next release cut).
- Two PRs have merge conflicts: game #2224 and game #2231 (and Orbit #1087).

## History

The 7 Dec roadmap (import section C) is history. Its dates, owner chores, test-step lists, thread assignments and Sentry PR gate are not carried over. Kept from it: the Apps correction (#2192), the R6 hold and every parked item.
