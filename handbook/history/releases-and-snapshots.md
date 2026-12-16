# Releases and snapshots, 24 Sep to 11 Dec 2026 (imported history)

**Revision 1 · 15 December 2026 · exported by the Claude seat under universe-ux #76 (item P7, batch 7). Label: `imported from Claude notes`.**
**Historical, dated, and mostly superseded.** Release dates in section A come from the GitHub releases of the game and Orbit repos, read on 15 Dec 2026 about 23:00Z. That is a **second source** for the dates only. A GitHub release means a tag was published (links in the table). It does not show a deployment, a health check or a person's verification. Everything marked "per the note" is single source.

For what each release contained, use the changelog in each repo (`CHANGELOG.md`, Keep a Changelog style). This file does not copy change lists, because the changelog is the source and a copy would go stale.

## A. Release timeline (GitHub release dates)

| Release | Game repo | Orbit repo | Notes |
|---|---|---|---|
| 0.3.0 | [8 Oct](https://github.com/BAWES-Universe/workadventure-universe/releases/tag/v0.3.0) | [8 Oct](https://github.com/BAWES-Universe/workadventure-universe-admin/releases/tag/v0.3.0) | GitHub shows both tags published on 8 Oct. The note reports it shipped to production; that is unverified here. |
| 0.3.x | [v0.3.14](https://github.com/BAWES-Universe/workadventure-universe/releases/tag/v0.3.14) on 19 Oct to [v0.3.31](https://github.com/BAWES-Universe/workadventure-universe/releases/tag/v0.3.31) on 1 Nov | [v0.3.23](https://github.com/BAWES-Universe/workadventure-universe-admin/releases/tag/v0.3.23) on 24 Oct to [v0.3.44](https://github.com/BAWES-Universe/workadventure-universe-admin/releases/tag/v0.3.44) on 9 Nov | GitHub releases were published on many days. Late October had one on most days in each repo. |
| 0.4.0 | [6 Nov](https://github.com/BAWES-Universe/workadventure-universe/releases/tag/v0.4.0) | no 0.4 tag | The game repo also has 0.4.1 and 0.4.2 on 8 Nov and 0.4.3 on 10 Nov. Orbit's tags go from 0.3.44 (9 Nov) to 0.5.0. |
| 0.5.0 | [24 Nov](https://github.com/BAWES-Universe/workadventure-universe/releases/tag/v0.5.0) | [24 Nov](https://github.com/BAWES-Universe/workadventure-universe-admin/releases/tag/v0.5.0) | The note says the owner said on 12 Nov that 0.5 must include everything agreed. The note also says the first production build of the game failed twice for memory, then passed (see `handbook/engineering/branches-and-release.md`, PR #103). |
| 0.5.1, 0.5.2, 0.5.3 | [27 Nov](https://github.com/BAWES-Universe/workadventure-universe/releases/tag/v0.5.1) ([0.5.2](https://github.com/BAWES-Universe/workadventure-universe/releases/tag/v0.5.2), [0.5.3](https://github.com/BAWES-Universe/workadventure-universe/releases/tag/v0.5.3)) | [27 Nov](https://github.com/BAWES-Universe/workadventure-universe-admin/releases/tag/v0.5.1) ([0.5.2](https://github.com/BAWES-Universe/workadventure-universe-admin/releases/tag/v0.5.2), [0.5.3](https://github.com/BAWES-Universe/workadventure-universe-admin/releases/tag/v0.5.3)) | Three tags in one day in each repo. |
| 0.5.4 | [4 Dec](https://github.com/BAWES-Universe/workadventure-universe/releases/tag/v0.5.4) | [4 Dec](https://github.com/BAWES-Universe/workadventure-universe-admin/releases/tag/v0.5.4) | The note reports a server check passed on both. Notes only: no receipt is linked here. |
| 0.5.5 | [8 Dec](https://github.com/BAWES-Universe/workadventure-universe/releases/tag/v0.5.5) | [7 Dec](https://github.com/BAWES-Universe/workadventure-universe-admin/releases/tag/v0.5.5) | Orbit first. The note reports a deploy check passed on both. Notes only. |
| 0.5.6 | [10 Dec](https://github.com/BAWES-Universe/workadventure-universe/releases/tag/v0.5.6) | [9 Dec](https://github.com/BAWES-Universe/workadventure-universe-admin/releases/tag/v0.5.6) | The note says Publish round 2 and a server check passed on both. Notes only. |
| 0.5.7 | [11 Dec](https://github.com/BAWES-Universe/workadventure-universe/releases/tag/v0.5.7) | [11 Dec](https://github.com/BAWES-Universe/workadventure-universe-admin/releases/tag/v0.5.7) | Tags published on 11 Dec. The notes record the merges to the production branches. Deployment was not read here. |

**Reading the table.** A date is a GitHub release date, which is checkable. Any "check passed" or "shipped" statement is what a Claude note reported at the time and is not linked to a receipt. This digest has no deployment receipts, so it cannot show that anything was live on a given day.

Rules that held across these releases (see the guide for the current wording): Orbit before game; a release PR for the game is over the review bot's 100-file cap, so review-only slices are used; CodeRabbit on the final head; the owner merges.

## B. Audits and snapshots in the notes

The notes keep 50 dated snapshots. Most are superseded. The ones with lasting value are digested elsewhere. Use this table to find them.

| Date | Snapshot | Where it is digested |
|---|---|---|
| 5 Oct | Sweep of approved or promised but unowned work | `known-problems.md` section D (PR #100) |
| 10 Oct | "Where things stand" decisions page and removals | `decisions-with-owner-words.md` B1 (PR #99) |
| 25 Oct | Completeness audit after caching, push and fair usage were missing from the plan | decisions digest C1 (PR #99) |
| 26 Oct | Pending decisions index and the 12 answers | decisions digest A (PR #99) |
| 28 Oct | Built-not-shipped audit | decisions digest C2, `known-problems.md` D (PR #99, #100) |
| 29 Oct | Approval audit of 33 PRs | The audit itself is not exported. The owner calls from the same day are in decisions digest B8, B9 (PR #99), but they are separate calls, not the audit's result. |
| 14 Nov | Agreed-vs-built audit | decisions digest B2, B3, C3; `known-problems.md` (PR #99, #100) |
| 16 Nov | Independent audit of the 0.5.0 release PRs | The findings are withheld. `known-problems.md` section C only records that the audit happened. |
| 19 Nov | Mocks-vs-built audit | `known-problems.md` A (PR #100) |
| 21 Nov | Ledger of everything agreed, by release | Not exported as its own digest. The related 14 Nov rule that every yes gets a GitHub home is decisions digest C3 (PR #99). The ledger idea became a pinned issue plan (not verified). |
| 10 Dec | Process consensus final, open-collaboration rounds | the guide and `handbook/owner-directions.md` (merged) |

**Not exported as individual files** (about 39 more dated snapshots: dev-desk status pages, batch feedback rounds, consensus files for earlier releases, outside-agent audit rounds, billing consensus threads, planning pages). They are superseded, their facts are in the digests above or in GitHub, and rewriting each would add history nobody uses. Their names are in the private inventory, and any one can be exported on request.

## C. What the history shows (observations, not decisions)

- Late October had a tag almost every day in each repo. The 0.5.x tags run 24 Nov, 27 Nov (three), 4 Dec, 7 to 8 Dec, 9 to 10 Dec and 11 Dec, so the pace dropped from daily to every few days while the releases got larger.
- Each audit in October and November was triggered by the owner finding something missing. Four causes recur (see `known-problems.md` D): a green PR with no slot, a leftover step with no owner, a liked mock with no issue, and a plan built without re-reading what was discussed.
- The rules that grew out of this (every built item gets an open PR the same hour; every liked mock gets an issue the same day; a "to be started" label is not an owner) were early proposals from those audits. The guide sets no hour or day deadlines for people, so do not apply them as current rules. For current process rules, see [the guide](../how-we-work.md).

## What was left out

- Change lists per release (the changelogs have them).
- Security rounds and notes (private until fixed).
- Access and infrastructure details; a public-safe summary is not written yet.
- Chat text, mood, tester names, account details, money figures.
- Claude-side links, session ids, folder paths.
