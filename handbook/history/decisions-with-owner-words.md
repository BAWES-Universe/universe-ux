# Decisions the owner gave in his own words (imported digest)

**Revision 1 · 15 December 2026 · exported by the Claude seat under universe-ux #76 (item P7, batch 3). Label: `imported from Claude notes`.**
**Historical digest, not a set of approvals.** Each row comes from one Claude working note written 10 Oct to 19 Nov 2026 (A, B1 and B4 to B10 and C1 and C2 from October notes, B2, B3 and C3 from 14 Nov notes, C4 from a 19 Nov audit note); the 5 Oct row is from an earlier note. The owner's remarks are **paraphrased**, not quoted. The issue and PR numbers belong to the game and Orbit repos and are quoted from the notes. This export did not re-read them on GitHub, so nothing here is "verified". Where a row needs to bind anyone today, the owner must say so on a `decision` issue (guide section 5).

**Why a digest and not one issue per row.** These calls are two to three months old, most are already built or superseded, and filing about forty retroactive `decision` issues would flood the queue. Any row a claimant wants to rely on can be promoted to a real `decision` issue by asking the owner once. The current standing directions are in [`handbook/owner-directions.md`](../owner-directions.md) (D-01 to D-49), which this digest does not repeat.

**The "State per note" and "Build" cells repeat what a note said at the time. They are not receipts. Do not copy one out as current proof of a build, release or deployment.**

**Columns.** *Authority* = who said it (always the owner here). *Decision issue* = a `decision` issue in this repo (none exists for these rows). *Corroboration* = a second source found in this export (none, for every row; each is `single source`). *State* = what the note says happened, not what GitHub shows today.

## A. Answers to the 12 open questions (26 Oct 2026, note "pending decisions index")

The owner answered a list of waiting questions one by one on 26 Oct, early morning Kuwait time. Each answer was posted as a comment on the named issue, per the note.

| # | What was decided (paraphrase) | Where it was recorded | Decision issue | Corroboration | State per note |
|---|---|---|---|---|---|
| A1 | Guest sign-in popup, third mock: approved. | Game #990 | none | single source | Build handed to the dev desk |
| A2 | Model labels: approved as recommended. | Orbit #575 | none | single source | Build owner named by the coordinator |
| A3 | Fair usage rules and one shared guest pool per Brick: approved. A per-connection guest cap was rejected. The numbers are the owner's to set. | Game #1159 | none | single source | Build after the bot release with AI keys |
| A4 | The "Read about" links for AI keys, widened scope: approved as recommended. | Orbit #550 | none | single source | Built with profile links after the release window (#1270, #1273) |
| A5 | Cost fix: approved, building into develop with caching stage 4. His addition: build a realistic pricing setup that covers all cases, including off-peak hours for one low-cost provider. An outside PR (#1191) was closed with thanks. | Game #1173 | none | single source | Build thread started by the coordinator |
| A6 | Prompt caching stage 5 (cache markers for one model family): approved. | Game #975 | none | single source | Goes in PR #1170 |
| A7 | A note records a discussion about hidden bot data and who may read it. The access detail is withheld here. The note records a **hard condition: no regressions**, shown by tests plus a read-only check before release. | Orbit #444 | none | single source | The note records the condition. Whether it was met is not established here |
| A8 | Same discussion as A7, about hiding bot data. The access detail is withheld here. | Orbit #493 | none | single source | One build thread for #444 and #493. Both are closed Orbit issues. A later note says they shipped through release PR #1464, but #1464 is a **game**-repo release PR (merged 27 Oct), so the link to these Orbit issues is unconfirmed and deployment is unverified |
| A9 | Plain-words rewording of the bot data-gap issues and doc headings: approved and done. | 15 issues and PRs; docs PR #1416 | none | single source | Done 26 Oct |
| A10 | Close duplicates: Orbit #604, game #629, #639, Orbit #247. | Closed on the owner's word | none | single source | Done 26 Oct |
| A11 | Keep game #1315 and ship it (an error that fired about 195 times in a week). General rule he added: found issues get fixed, not parked. | Game #1315 | none | single source | Build thread started |
| A12 | Pins, media and artifacts in chat details: mock approved 26 Oct. | Game #1424 | none | single source | The note records later PRs (#1432 and the chat details stack); whether they merged or were released was not read here |

He also wanted one question or mock at a time, each mock with a Problem, Question and Recommended block at the top.

## B. Other recorded calls, with dates

| # | Date | What was decided (paraphrase) | Decision issue | Corroboration | State per note |
|---|---|---|---|---|---|
| B1 | 10 Oct | Remove the friend "house rules" (Ring became Invite). Remove the video length badge because it adds a third-party dependency. | none | single source | Stated as removed in the 10 Oct decisions page |
| B2 | 14 Nov | Visiting Bricks stay **on** for existing universes too (the host switch stays). The call default stays as built. | none | single source | Owner threads named; migration default recorded |
| B3 | 14 Nov | Phone checks: the owner tests on production later, with no paid device cloud. No 0.5.0 release without desktop watch and take-over working. "We cannot cap third parties" is no excuse: Universe caps all of its own spend. | none | single source | The note records no result for the phone checks, and this export did not establish whether the 0.5.0 condition was met. Release dates are in the release history digest (PR #102) |
| B4 | 27 Oct | One repo's deploy must **not** pause the other repo's progress. Gate only his production merge (Orbit before game), never develop merges or release preparation. | none | single source | Working rule at the time; the current process is the guide |
| B5 | 28 Oct | No hotfix for the bot page freeze. The fix ships in the next game release. | none | single source | Done as stated |
| B6 | 28 Oct | A note records a small limit for "files in one artifact". The value is the owner's to set and is not restated here. | none | single source | Orbit issue #696, mock first |
| B7 | 28 Oct | Close #1208 (a pin dropdown). The pin dropdown is removed by #1503. | none | single source | Closed as not planned |
| B8 | 29 Oct | Audio picks B and steps C were chosen. For voice-note behaviour he picked the recommended option B. | none | single source | The note says it was built in #1583 and #1596 and merged by him on 29 Oct. Not re-checked, and no deployment receipt |
| B9 | 29 Oct | **Rule:** any line or element a builder adds on its own goes to him as its own one-line question. A blanket "approved" on a mock does not cover extras. | none | single source | Related to D-13 (a tweak changes only what was asked) in `handbook/owner-directions.md` |
| B10 | 5 Oct | Early-October rule: nothing built waits for a ship slot, and an open issue or security hole never blocks a feature deploy. (Superseded where the current guide differs.) | none | single source | History only |

## C. Rules that came out of audits (the owner's complaint, then the rule)

These are rules the owner asked for after finding something missing. The notes are the origin. The hour and day limits in C2 to C4 are **historical**: the current process does not run on hours or days, so do not apply them as deadlines. For the rules that apply today, see [the guide](../how-we-work.md) and [owner directions](../owner-directions.md).

| # | Date | What happened | Rule that followed (paraphrase; hour and day limits are historical) |
|---|---|---|---|
| C1 | 25 Oct | The release order sent three times left out prompt caching, push and fair usage, all of which had been mocked and discussed. | Before any plan or order goes out, check it against the roadmap and the agreed list. A new ask gets a slot or an explicit "no slot" flag the same turn. |
| C2 | 28 Oct | A fix for Claude-model keys had been built and reported clean on 26 Oct but never sent or queued, and the owner found the break himself. | Every built item gets an open PR the same hour, even during a freeze. One live "built, not shipped" list. Held PRs are re-sent when develop unfreezes. |
| C3 | 14 Nov | Agreed work for 0.5.0 had no builder or issue. | A "to be started" label is not an owner. A yes gets a GitHub home within the hour. Nothing is dropped without his quoted word. |
| C4 | 19 Nov | A map sprite mock he liked on 6 Nov was never built and nobody noticed. | Every mock he likes gets an issue the same day. Before a release, compare the mock's part list with merged PRs. |

## What was left out

- Any decision about money amounts, access, keys or settings: those stay with the owner and are not restated as approvals here.
- Approvals that rest on a remark in chat the note only summarises. They are not listed unless the note names where it was recorded.
- Chat text and mood. The owner's remarks are paraphrased and no emotional state is recorded.
- Tester names and real account details.
