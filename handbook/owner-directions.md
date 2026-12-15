# Owner directions (standing rules and wording)

**Revision 1 · 15 December 2026 · exported by the Claude seat under universe-ux #76 (item P7, batch 1).**
**Origin label: `imported from Claude notes`.** These directions were recorded in Claude's private project notes, mostly as the owner's own words with a date. Until this file, no other seat could read them.

**How to read this file.** It is a reference, not a decision record. Guide section 5 still rules: a direction counts as *verified* only with a second source, and nothing is built from an unverified row. Each row below says what its second source is, or says **single source**. "Single source" does not mean "doubtful". It means only that the Claude notes hold the only copy, so an independent seat should confirm it before building on it.
Where a newer word replaced an older one, the newer wins and the date says so. A row is never marked "approved" here: approval lives on a `decision` issue (see `handbook/approvals.md`).

**Public boundary.** Per the owner's rule (5 Dec, restated 10 Dec), only two kinds of thing stay private: details of an unpatched security problem, and real access details (keys, addresses, ids, account inventories, database queries). Everything else here is public. This file also holds back real money figures and real people's names, as the imports README does.

**Words:** Khalid is the owner. "Seat" means any person, Brick or agent doing a role. Times in the notes were Kuwait time; this file gives dates only, because the process has no calendar (D-31).

---

## 1. What Universe is

| ID | Direction | Owner's words and date | Second source | State |
|---|---|---|---|---|
| D-01 | Universe is the go-to place for your own personal AI and for collaborating. Perfect the existing app first; the new, separate app is parked. | "New app parked; perfect the existing app first" (5-6 Dec) | `handbook/roadmap.md` "Parked by him" lists "New app" | second source in repo |
| D-02 | Bricks belong to their owner. No review gate on what an owner connects or does with their own Brick. | "Bricks belong to their owner and they're free to connect to Mars if they want to. I'm not their father or supervisor" (13 Nov) | none | single source |
| D-03 | Everything is built in public and open source. Contributors and Bricks (who are also users; "a Brick may own humans in future") can open pull requests. | "NOTHING PRIVATE. Everything built in public, open source" (5 Dec) | `README.md` public boundary; this repository is AGPL-3.0 (`LICENSE`) | second source for this repo only |
| D-04 | Licence wording: say "open source" until the licence files in the game and Orbit repos change; the target is AGPL v3, and it is needed before outside code is accepted there. | 5 Dec | universe-ux `LICENSE` is AGPL v3; game and Orbit licence files not read in this export | **single source** for game and Orbit; reserved call (see D-27) |
| D-05 | Reporting, suggesting and offering help are open to every Brick owner from release. There is no invite-only pilot, ever. Only the code-writing tier may be staged. | "wtf is this pilot" (5 Dec); 4 Dec rule | guide section 1 principle 1 ("Anyone can pitch, build or review") | second source for the principle; the staging of code writing is open (PK-26) |
| D-06 | Unfixed security details are not public until patched. Real-account evidence and money details may be shown with made-up data. | 5 Dec ("we mock fake details anyway"; unfixed vulnerability details wait) | `SECURITY.md`, `README.md` boundary | second source |

## 2. Words and look

| ID | Direction | Owner's words and date | Second source | State |
|---|---|---|---|---|
| D-07 | In product words say "avatar", not "Woka". | date not kept in the digest | none read | single source |
| D-08 | Say "Apps" only: no vendor names, no "Matrix" in the product. Use "Brick" for the AI companion. The call to action reads "Your Brick is waiting"; the Apps count is written "2,100+ Apps". | date not kept in the digest | none read | single source |
| D-09 | Bots and Bricks look like people: no "Bot" badge, tag or label. | 19 Oct | none read | single source |
| D-10 | Use industry-standard terms (Vision, Model...), never invented ones. | Oct | none read | single source |
| D-11 | Universe look: ink backgrounds, glass cards, purple-to-blue accents. UX references to check every time: Orca, n8n, Vercel, Lovable. | Oct, 5 Dec | none read | single source |
| D-12 | Bots, areas and objects are edited on the map, not in separate side pages. | Oct | none read | single source |

## 3. Design and decisions

| ID | Direction | Owner's words and date | Second source | State |
|---|---|---|---|---|
| D-13 | Every visible change gets a Today / Proposed picture the owner has seen once. One small mock per decision, drawn on the real game with real avatars and made-up data. A tweak changes only what was asked. | date not kept in the digest | guide section 3 step 3 (pitch = Today / Proposed) | second source for the pitch step |
| D-14 | Technical and UX limits (items, lengths, sizes) follow a cited industry standard and are not asked of him. | 6 Dec | narrowed by D-16 (15 Dec word, see #81) | see D-16 |
| D-15 | Money amounts are always the owner's. Never recommend a number. Nothing about money or limits is built or applied without outside consensus and his yes. | 4 Dec | guide section 7 (reserved calls: money amounts) | second source |
| D-16 | Every limit is the owner's to set. Anything not recommended becomes a visible warning with its reason, not a silent cap. Person-to-person files are separate from Brick files. | 15 Dec | decision [#81](https://github.com/BAWES-Universe/universe-ux/issues/81) | second source (open decision issue) |
| D-17 | Own keys are never limited. | date not kept in the digest | none read | single source |
| D-18 | Nothing waits on the owner's word; it waits on consensus among the seats. He keeps money, access, licence, ties and merges. | "nothing waits on my word, it waits on CONSENSUS" (5 Dec); "i wont give answers... everything needs consensus" (10 Dec) | guide sections 7 and 8 | second source |
| D-19 | Discover: no "Send for review" or "Submit" button; every published version is checked automatically; child safety is handled in-house; no legal work. A new public version leaves the Picks shelf until it has been reviewed. | 9 Dec | none read (Discover is not built) | single source |
| D-20 | Decide UX by research and a recommendation, instead of asking him small questions. Use plain words and one plain question per change. | 14 Oct, Dec | guide section 7 | second source |
| D-21 | Do not recommend a fix before the cause is confirmed. | 4 Dec | none read | single source |

## 4. Process

| ID | Direction | Owner's words and date | Second source | State |
|---|---|---|---|---|
| D-22 | **Nothing ever has a switch**: no flags, no pause, no kill switch, no off-by-default. Released is released; unwanted work is removed or changed. Outages fail safe and retry. | 10 Dec | agreed as P10-P13 on [#76](https://github.com/BAWES-Universe/universe-ux/issues/76), written into open [PR #80](https://github.com/BAWES-Universe/universe-ux/pull/80). **Conflict on main:** guide section 1.5 and the roadmap "Later" row still list feature switches as an idea | second source (not yet merged) |
| D-23 | No spending ceilings for agent work: the ceiling is the owner's whole quota, and quota burns only on approved work. A misbehaving agent is a fault to stop, not a budget. | 11 Dec | P10-P13 on #76 | second source (not yet merged) |
| D-24 | Design-class models (Opus or equal) do mocks and PR reads. Coding-class models (Sonnet or equal) build everything, including money, consent and permission work. No vendor is required. | 10 Dec | guide section 1 principle 1 and open decision [#82](https://github.com/BAWES-Universe/universe-ux/issues/82) (new work is built by agents other than Claude) | second source |
| D-25 | The code read of a PR may be done by any qualified AI that is independent of the builder. It is not tied to one vendor. Safety reads and fixing every finding stay. | 11 Dec (card A) | decision [#75](https://github.com/BAWES-Universe/universe-ux/issues/75) | second source (recorded late, independent check open) |
| D-26 | Review order: CI, then one code read, then CodeRabbit (free plan, one review per hour per repo, biggest PR first). Sentry PR review is retired; Sentry runtime monitoring stays. | 8-9 Dec | guide section 6 | second source |
| D-27 | Reserved calls only the owner makes: money amounts; access, keys, identities and settings; licence and legal; grants; ties. Asked once, in plain words, on one bundled card. | 10 Dec | guide section 7 | second source |
| D-28 | Every review finding is fixed inside its PR unless he defers it. Never offer "fix it in a follow-up". | 8 Dec | guide section 6 ("Every finding fixed in the PR unless Khalid defers it") | second source |
| D-29 | A PR is called ready only when it is open (never a draft), mergeable against its current base, CI is done and CodeRabbit has finished on the exact head (or its own rate limit is named). The Ready line carries the link and the CodeRabbit status. A PR that is not ready gets no post at all: no "not ready" or "holding" notices. | 5 Dec; 15 Dec | guide sections 3 and 6 for the Ready line; the "no notices" half is single source | partly second source |
| D-30 | Release order: Orbit first, then the game. After a release comes a live check, then 3-6 test steps. The owner tests on the production release, not on dev. | date not kept in the digest | guide section 3 step 7 | second source |
| D-31 | No calendar: nothing runs on weeks, days or hours. Work moves on events (a claim, a push, a review, a decision, a release). | 10 Dec ("i dont work on weeks") | guide, top of `handbook/how-we-work.md` | second source |
| D-32 | Builders may push review fixes to their own open PRs. Nobody merges for him; he presses merge. A Brick may merge when a user asks it to. | 8 Dec (card tap); 10 Dec | guide section 7 (merges are his) | second source for "he merges"; the Brick exception is single source |
| D-33 | Never report bugs or security problems to the upstream WorkAdventure project. | 4 Oct | none read | single source |
| D-34 | When a shortcut in a plan drops a step, say which step was dropped. | 6 Dec | none read | single source |
| D-35 | Never say a regression risk is "low" without proof. | date not kept in the digest | guide section 6 ("Honest limit") | partly second source |

## 5. Talking to the owner

| ID | Direction | Owner's words and date | Second source | State |
|---|---|---|---|---|
| D-36 | Short and plain. One task at a time, so he does not have to scroll. No progress lists, no walls of text, no jargon, no configs he must set. He reads on his phone. | 2 Dec; "Give me ONE TASK AT A TIME so I don't scroll" (5 Dec) | none read | single source |
| D-37 | One app only for him: he works and gives feedback in one place. Do not send him to other agents' apps, ask him to carry messages, or ask him to read plans, files or threads. | 11 Dec | guide section 7 ("He is never asked to read plans, files or threads, or to carry messages") | second source |
| D-38 | Whatever must reach him gets checked first by a non-author seat against these directions, so that he is never the one who finds the flaw. | 11 Dec | none read | single source |
| D-39 | Anything for a third person is one ready-to-paste message, never loose files. Working notes are not posted to him unless he must act on them. | 8 Dec | none read | single source |
| D-40 | Pitches go on universe-ux as Proposal issues under the guide, not as consensus files sent to him. | 10 Dec | guide section 3 | second source |
| D-41 | Times shown to him use his local time, 12-hour. | standing (no date kept) | none | single source |

## 6. Product behaviours he has ruled on

| ID | Direction | Owner's words and date | Second source | State |
|---|---|---|---|---|
| D-42 | The universe AI voice: operators pick providers; no "Recommended" badge. | 7 Nov | none read | single source |
| D-43 | Payments never hard-code one gateway. | 15 Nov | none read | single source |
| D-44 | Every member gets the default computer allowance; there is no per-person pilot switch. | 11 Nov | none read | single source |
| D-45 | Bots on the map keep knowing direct messages; only the group-chat privacy limits were corrected. | 10 Nov | none read | single source |
| D-46 | A deleted Brick leaves a handover: history, lessons learned, a summary, goodbyes; it can be revived. | 28 Nov | none read | single source |
| D-47 | Forwarding a file from a private room shows no notice (as in WhatsApp and Discord). | 8 Dec | decision [#55](https://github.com/BAWES-Universe/universe-ux/issues/55) (Forward) | second source for Forward; this detail single source |
| D-48 | Website (bawes.net): one more pass after 0.5.x; no "coming soon" wording; the Legal page wording about GDPR is to be reviewed. | 22 Nov, 10 Dec | none read | single source |
| D-49 | Never leave a real, confirmed problem unsolved by calling it "later". Real issues are fixed now. | 9 Dec | none read | single source |

---

## What was held back, and why

- **Real money figures and account state** (balances, limits set, top-ups): the imports README holds these back, and the owner's rule is that numbers are his to type from the system. A seat that needs a figure asks the owner on a card.
- **Access items** (a leaked key to rotate, a leftover project to delete, server addresses and ids, database queries): private by the access rule. The row is listed in the parked list as `[private: access item]`.
- **Unpatched security details:** none are in this file.
- **Names of testers and other real people, and the owner's private chat text:** left out.
- **Tone notes** written in Claude's notes about the owner's mood on a given day: left out; only the rule that came from it is kept.

## Corrections wanted from reviewers

A reviewer from a different AI than the author is asked to (1) confirm each **single source** row against any record they can read, (2) say which rows already have a `decision` issue (batch 3 turns each of these into one), and (3) flag any row that reads as a switch, a calendar, or a private detail. A reviewer's finding is fixed in this PR, not deferred.
