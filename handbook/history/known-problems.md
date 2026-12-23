# Known problems carried in Claude notes (imported digest)

**Revision 1 · 15 December 2026 · exported by the Claude seat under universe-ux #76 (item P7, batch 4). Label: `imported from Claude notes`.**
**Historical digest. It is not an issue list and not a build queue.** Each row comes from one Claude working note (5 Oct to 7 Dec 2026). The "GitHub on 15 Dec" column is an **as-of snapshot**, read with the GitHub API on 15 Dec 2026 at about 23:00Z and says only open or closed, and merged or not. It does **not** say whether a fix is released or verified. For rows that name an issue number, I identified the repository from the note's wording, so check it before acting.

**How to use it.** Every row is `single source` (one note) unless the last column names a second source. A claimant opens (or reuses) a real issue in the right repo, links it here, and works it by the guide's claim process (`handbook/how-we-work.md`, section 4). Security problems are not listed: details of an unpatched security problem stay private by the owner's rule (see `handbook/owner-directions.md`).

**Why a digest and not new issues.** Most rows already have an issue. For the rest, filing outward on stale information would add noise. Where a row has no issue, the last column says "none found".

## A. Problems recorded as open at the time

| # | Problem (paraphrase) | First noted | Repo and issue | GitHub on 15 Dec | Notes |
|---|---|---|---|---|---|
| P-01 | The help text for "Stage" and "Audience" settings does not explain the chat switch. | Nov | game #1089 | open issue | Mock clash noted 21 Nov: "Public" help text differs between mocks. |
| P-02 | The artifact byline credits only the Brick, not the person who asked for it. | Nov | game #1816 | open issue | The byline had no owner pick. |
| P-03 | The artifact window does not say whose page it is. | Nov | game #1817 | open issue | Same: no owner pick recorded. |
| P-04 | The artifact card in chat blends into the message. | Oct | game #1494 | open issue | "No approval found" per the 19 Nov note. |
| P-05 | Old images pile up in the package list for both repos. A pruning workflow cannot run on pull requests in this repo setup. | Oct to Dec | game #741 | open issue | Orbit #741 is a different, closed roles PR: the number clash is in the notes. |
| P-06 | "Meeting zones and linking two spaces like a walkie-talkie" was approved in October with no build. | Oct | game #750 | open issue | Never given a slot (25 Oct, 19 Nov notes). |
| P-07 | Orbit universe cards keep their planet with no "By owner" line; and a clear path to your own universe from Orbit. | Oct | Orbit #309, #310 | both open issues | "Approved, no build" in three notes (25 Oct, 28 Oct, 19 Nov). |
| P-08 | Computers: the job prompt tells the agent that git works as the person, while the git relay prompt is still open. | Nov | game #2079 | open PR, not merged | The relay itself (Orbit) merged per the 19 Nov note. |
| P-09 | A pusher fix: ask Orbit again with a renewed token when it answers "could not verify". The error had fired about 195 times in a week at the time. | 26 Oct | game #1315 | open PR, not merged | The owner approved shipping it on 26 Oct (see the decisions digest, A11). The PR is still open. |
| P-10 | Chat details (Pinned, Media, links and files) stack. | Oct | game #1424 | open issue | Mock approved 26 Oct; build stack named in the notes; release state not read. |
| P-11 | Brick 15 to 17 (other people using your apps through your Brick; quests led by a Brick; templates and finding Bricks). | 12 Nov | game #2006, #2007, #2008 | open issues | 14 Nov note: zero PRs or threads then. Not re-checked for PRs. |
| P-12 | Artifact Publish button ("Published · Version N"), a durable "was published" record and publish times were approved on 31 Oct with no issue and no model, per a 19 Nov note. | 31 Oct | no canonical issue found. Related prior work: [Orbit #1089](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1089), "Publish round 2" | Orbit #1089 is **merged** (9 Dec) | Partial prior work only. Whether it covers the button, the record and the timestamps is **unconfirmed** until someone matches them against the PR. |
| P-13 | A "New Bricks per hour" guard was in the mocks with no issue. | 19 Nov | none found | n/a | Single source. |
| P-14 | Brick map sprite sheet, hop and extensible Bricks collection was mocked and liked on 6 Nov, never built, and nobody noticed. | 19 Nov | none found | n/a | Another thread was said to be building it on 19 Nov. Not re-checked. |
| P-15 | Orbit container healthcheck cannot run because the image has no `curl`. "Healthy" is not proof. | 7 Dec | none found | n/a | Follow-up named in the note, not a blocker. See `handbook/engineering/branches-and-release.md`. That page is added by PR #103 and is pending there until #103 merges, so merge #103 first. |
| P-16 | The pool-metering code uses one global lock and a 10-connection database pool, so long row waits can stall metering for everyone. | 26 Nov | none found | n/a | A review lesson, not a known bug: see `handbook/engineering/orbit-review-lessons.md`. That page is added by PR #103 and is pending there until #103 merges, so merge #103 first. |
| P-17 | One recorded CodeRabbit "learning" says not to require a production drain for older holds. The agent reversed and fixed that code and never retracted the learning. | 26 Nov | Orbit #961 | not read | Recommended: ask CodeRabbit to drop it. Not agreed. |

## B. Rows that look fixed now (kept so nobody re-files them)

| # | Problem as noted | GitHub on 15 Dec |
|---|---|---|
| F-01 | Analytics sent AI input and output text, and identified players by email. The owner decided on 5 Nov that no content is sent. Game #1842 and #1843 and Orbit #831 were open, then conflicted. | All three are **merged** (14 and 15 Nov). Whether prod behaves as intended is not verified here. |
| F-02 | Claude keys were offered in Orbit while the game threw "not yet implemented" (game #1170 built, never sent). | Described as a fix in notes of 28 Oct. Whether it reached prod is not read here. The earlier question "why was it never sent" led to the "built, not shipped" rule (decisions digest, C2). |
| F-03 | A key rename was missing from Orbit AI keys (Orbit #633). | Orbit #633 is a **closed issue**. The 28 Oct note says its work became Orbit PR #681. |
| F-04 | Profile links should open in the game's Open here window (Orbit #550, game #1270 and #1273). | Orbit #550 is a closed issue (completed). The 14 Nov note says the earlier memory line "approved, not built" was stale. |
| F-05 | Real computers on the provider (Orbit #946, game #2043) had no builder on 14 Nov. | Both PRs are **merged**. Release and verification are not read here. |
| F-06 | "Pause now" for Instant Apps, Apps and computers (Orbit #984). | Orbit #984 is a **closed, unmerged** PR. The 19 Nov note says it was folded into Orbit #981. Not re-checked. |

## C. Pre-release audit of 0.5.0 (16 Nov): withheld

An independent read-only audit of the 0.5.0 release PRs listed 11 findings, rated from High to Info. This digest **does not list any of them**. A public scan is not a confidentiality review, and several findings touch access, tokens, limits and internal endpoints. The audit's non-security items are not cleared for this repository.

What this export can say safely: the findings were handed to the release owners in November, none was marked fixed in the note at the time it was written, and whether each is fixed now was not read. A person with access to the private audit should clear each finding, one by one, before it is restated here.

## D. Process problems the notes name as causes

These are patterns that caused missed work. The remedies below are historical, so do not treat X-03 or X-04 as current deadlines or rules. The guide sets no hour or day deadlines for people. The wait for a health reply before a claim can be transferred is a machine setting, not a deadline for people (see [settings](../settings.md)). For current process rules, see [the guide](../how-we-work.md).

| # | Pattern | Seen | Remedy that was set |
|---|---|---|---|
| X-01 | "After v0.3.0" became a parking lot: about ten green, review-clean PRs had no dev turn. | 5 Oct | One list of deferred work with an owner. |
| X-02 | A thread goes quiet once its PR is green, so its step 2 and follow-up promises have no owner. | 5 Oct | Leftover steps go on the list with an owner when the thread finishes. |
| X-03 | A clean, built PR sat unsent through release freezes because nobody owned the restart. | 28 Oct | Every built item has an open PR the same hour. One live "built, not shipped" list. |
| X-04 | A mock was liked and then paused or replaced by a newer mock that left it out, with no issue to hold it. | 19 Nov | Every liked mock gets an issue the same day. |
| X-05 | A plan was built from the build queue and memory instead of from re-reading what had been discussed. | 25 Oct | Check any plan against the roadmap and the agreed list before sending. |

## What was left out

- All security notes (private until fixed). All 11 findings of the 0.5.0 audit (section C).
- Chat text, mood, tester names, real account details, money figures.
- Claude-side links, session ids, folder paths.
- Open problems that were already filed under the open-collaboration work (#85 to #94 Muse intake, #60, #61, #41 to #44, game #2247 to #2259, Orbit #1112 to #1121). Those are tracked on GitHub and in `handbook/plans/backlog-and-future-plans.md` section 7b, so repeating them here would double-count.
