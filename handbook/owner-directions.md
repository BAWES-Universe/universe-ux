# Owner directions (standing rules and wording)

**Revision 1 · 15 December 2026 · exported by the Claude seat under universe-ux #76 (item P7, batch 1).**
**Origin label: `imported from Claude notes`.** These directions were recorded in Claude's private project notes, dated, mostly as the owner's own words. Here they are paraphrased. Until this file, no other seat could read them.

**How to read this file.** It is a reference, not a decision record. Guide section 5 still rules: a direction counts as *verified* only with a second source, and nothing is built from an unverified row. The Claude notes hold the only copy of many rows, so those are marked **single source**. That does not mean doubtful; it means an independent seat should confirm the row before building on it. A row is never marked "approved" here: approval lives on a `decision` issue (see `handbook/approvals.md`). This is a review of an export, not a comparison with the original private notes, which other seats cannot read.

**Three separate facts per row** (guide section 5; they are never merged into one word):
- **Owner direction (authority):** what the owner said and when, as recorded in Claude's notes and *paraphrased* here. Quotations of his private remarks are not copied unless cleared for this repository. This column is a record of what the notes say, not proof.
- **Decision issue:** a real `decision` issue, if one exists. "none" means no decision issue yet; batch 3 files them.
- **Other corroboration:** handbook, repository or open-PR evidence that is *not* a decision. When an open PR is the only corroboration, the row says so and the PR is not treated as agreed until it merges.
- **State:** `single source` (only Claude's notes), `corroborated` (a handbook or repo text says the same), `partly corroborated` (only the part named), `open PR only`, or `has decision issue`.

**What is safe to publish.** Two kinds of thing stay private by the owner's rule (5 Dec, restated 10 Dec): details of an unpatched security problem, and real access details (keys, addresses, ids, account inventories, database queries). That rule is not a licence to publish everything else: each row here was chosen as safe, and reviewers are asked to check that. Real money figures and real people's names are held back (as in the imports README), and the owner's private remarks are paraphrased, not quoted, unless cleared for this repository.

**Words:** Khalid is the owner. "Seat" means any person, Brick or agent doing a role. Times in the notes were Kuwait time; this file gives dates only, because the process has no calendar (D-31).

---

## 1. What Universe is

| ID | Direction | Owner direction and date (authority, paraphrased) | Decision issue | Other corroboration | State |
|---|---|---|---|---|---|
| D-01 | Universe is the go-to place for your own personal AI and for collaborating. Perfect the existing app first; the new, separate app is parked. | Owner direction, 5-6 Dec: the new, separate app is parked; perfect the existing app first. | none | `handbook/roadmap.md` "Parked by him" lists "New app" | corroborated |
| D-02 | Bricks belong to their owner. No review gate on what an owner connects or does with their own Brick. | Owner direction, 13 Nov: a Brick belongs to its owner, who may connect it to whatever they like; the owner does not supervise Bricks. | none | none | single source |
| D-03 | Everything is built in public and open source. Contributors and Bricks (who are also users, and who may one day own humans) can open pull requests. | Owner direction, 5 Dec: nothing is private by default; everything is built in public and open source. | none | `README.md` public boundary; this repository is AGPL-3.0 (`LICENSE`) | corroborated |
| D-04 | Licence wording: say "open source" until the licence files in the game and Orbit repos change; the target is AGPL v3, and it is needed before outside code is accepted there. | Owner direction, 5 Dec | none | universe-ux `LICENSE` is AGPL v3; game and Orbit licence files not read in this export | partly corroborated (universe-ux only) |
| D-05 | Reporting, suggesting and offering help are open to every Brick owner from release. There is no invite-only pilot, ever. Only the code-writing tier may be staged. | Owner direction, 5 Dec: no invite-only pilot (he rejected a pilot-first plan); the 4 Dec rule set who may contribute. | none | guide section 1 principle 1 ("Anyone can pitch, build or review") | partly corroborated (principle only) |
| D-06 | Unfixed security details are not public until patched. Real-account evidence and money details may be shown with made-up data. | Owner direction, 5 Dec: real-account evidence and money details may be shown with made-up data; unfixed vulnerability details wait until patched. | none | `SECURITY.md`, `README.md` boundary | corroborated |

## 2. Words and look

| ID | Direction | Owner direction and date (authority, paraphrased) | Decision issue | Other corroboration | State |
|---|---|---|---|---|---|
| D-07 | In product words say "avatar", not "Woka". | Owner direction, date not kept in the digest | none | none read | single source |
| D-08 | Say "Apps" only: no vendor names, no "Matrix" in the product. Use "Brick" for the AI companion. The call to action reads "Your Brick is waiting"; the Apps count is written "2,100+ Apps". | Owner direction, date not kept in the digest | none | none read | single source |
| D-09 | Bots and Bricks look like people: no "Bot" badge, tag or label. | Owner direction, 19 Oct | none | none read | single source |
| D-10 | Use industry-standard terms (Vision, Model...), never invented ones. | Owner direction, Oct | none | none read | single source |
| D-11 | Universe look: ink backgrounds, glass cards, purple-to-blue accents. UX references to check every time: Orca, n8n, Vercel, Lovable. | Owner direction, Oct, 5 Dec | none | none read | single source |
| D-12 | Bots, areas and objects are edited on the map, not in separate side pages. | Owner direction, Oct | none | none read | single source |

## 3. Design and decisions

| ID | Direction | Owner direction and date (authority, paraphrased) | Decision issue | Other corroboration | State |
|---|---|---|---|---|---|
| D-13 | Every visible change gets a Today / Proposed picture the owner has seen once. One small mock per decision, drawn on the real game with real avatars and made-up data. A tweak changes only what was asked. | Owner direction, date not kept in the digest | none | guide section 3 step 3 (pitch = Today / Proposed) | corroborated |
| D-14 | Technical and UX limits (items, lengths, sizes) follow a cited industry standard and are not asked of him. | Owner direction, 6 Dec | none | narrowed by D-16 (15 Dec word, see #81) | single source (narrowed by D-16) |
| D-15 | Money amounts are always the owner's. Never recommend a number. Nothing about money or limits is built or applied without outside consensus and his yes. | Owner direction, 4 Dec | none | guide section 7 (reserved calls: money amounts) | corroborated |
| D-16 | Every limit is the owner's to set. Anything not recommended becomes a visible warning with its reason, not a silent cap. Person-to-person files are separate from Brick files. | Owner direction, 15 Dec | [#81](https://github.com/BAWES-Universe/universe-ux/issues/81) | none read | has decision issue |
| D-17 | Own keys are never limited. | Owner direction, date not kept in the digest | none | none read | single source |
| D-18 | Nothing waits on the owner's word; it waits on consensus among the seats. He keeps money, access, licence, ties and merges. | Owner direction, 5 Dec and 10 Dec: work waits for agreement among the seats, not for his answer. | none | guide sections 7 and 8 | corroborated |
| D-19 | Discover: no "Send for review" or "Submit" button; every published version is checked automatically; child safety is handled in-house; no legal work. A new public version leaves the Picks shelf until it has been reviewed. | Owner direction, 9 Dec | none | none read (Discover is not built) | single source |
| D-20 | Decide UX by research and a recommendation, instead of asking him small questions. Use plain words and one plain question per change. | Owner direction, 14 Oct, Dec | none | guide section 7 | corroborated |
| D-21 | Do not recommend a fix before the cause is confirmed. | Owner direction, 4 Dec | none | none read | single source |

## 4. Process

| ID | Direction | Owner direction and date (authority, paraphrased) | Decision issue | Other corroboration | State |
|---|---|---|---|---|---|
| D-22 | **Nothing ever has a switch** (10 Dec): no feature flags, on/off settings, pause or kill switch. Released work is released; unwanted work is removed or changed by a PR. A person stopping their own running job is a product action, not a switch. Outages fail safe: retry only operations that are safe to repeat, and if a write may already have succeeded, check its outcome before trying again. Work a person stopped is never restarted automatically. (Wording mirrors the reviewed text in open PR #80.) | Owner direction, 10 Dec | none | **Open PR only:** agreed as P10-P13 on [#76](https://github.com/BAWES-Universe/universe-ux/issues/76) and written into open [PR #80](https://github.com/BAWES-Universe/universe-ux/pull/80), not merged. **Conflict on main:** guide section 1.5 and the roadmap "Later" row still list feature switches as an idea | open PR only |
| D-23 | No spending ceilings for agent work: the ceiling is the owner's whole quota, and quota burns only on approved work. A misbehaving agent is a fault to stop, not a budget. | Owner direction, 11 Dec | none | open PR #80 only (P10-P13 on #76) | open PR only |
| D-24 | Design-class models (Opus or equal) do mocks and PR reads. Coding-class models (Sonnet or equal) build everything, including money, consent and permission work. No vendor is required. | Owner direction, 10 Dec | [#82](https://github.com/BAWES-Universe/universe-ux/issues/82) (part: who builds) | guide section 1 principle 1 | has decision issue |
| D-25 | For **Game and Orbit** PRs, the code read may be done by any qualified AI that is independent of the builder; it is not tied to one vendor. Safety reads and fixing every finding stay. **For universe-ux PRs the current rule stays** until the original card has been checked; the scope of #75 beyond Game and Orbit is pending. | Owner direction, 11 Dec (card A) | [#75](https://github.com/BAWES-Universe/universe-ux/issues/75) | none read | has decision issue |
| D-26 | Review order: CI, then one code read, then CodeRabbit (free plan, one review per hour per repo, biggest PR first). Sentry PR review is retired; Sentry runtime monitoring stays. | Owner direction, 8-9 Dec | none | guide section 6 | corroborated |
| D-27 | Reserved calls only the owner makes: money amounts; access, keys, identities and settings; licence and legal; grants; ties. Asked once, in plain words, on one bundled card. | Owner direction, 10 Dec | none | guide section 7 | corroborated |
| D-28 | Every review finding is fixed inside its PR unless he defers it. Never offer "fix it in a follow-up". | Owner direction, 8 Dec | none | guide section 6 ("Every finding fixed in the PR unless Khalid defers it") | corroborated |
| D-29 | A PR is called ready only when it is open (never a draft), mergeable against its current base, CI is done and CodeRabbit has finished on the exact head (or its own rate limit is named). The Ready line carries the link and the CodeRabbit status. A PR that is not ready gets no post at all: no "not ready" or "holding" notices. | Owner direction, 5 Dec; 15 Dec | none | guide sections 3 and 6 for the Ready line; the "no notices" half is single source | partly corroborated (Ready line only) |
| D-30 | Release order: Orbit first, then the game. After a release comes a live check, then 3-6 test steps. The owner tests on the production release, not on dev. | Owner direction, date not kept in the digest | none | guide section 3 step 7 | corroborated |
| D-31 | No calendar: nothing runs on weeks, days or hours. Work moves on events (a claim, a push, a review, a decision, a release). | Owner direction, 10 Dec: he does not work in weeks, so nothing is scheduled by week. | none | guide, top of `handbook/how-we-work.md` | corroborated |
| D-32 | Builders may push review fixes to their own open PRs. Nobody merges for him; he presses merge. A Brick may merge when a user asks it to. | Owner direction, 8 Dec (card tap); 10 Dec | none | guide section 7 (merges are his) | partly corroborated (he merges only) |
| D-33 | Never report bugs or security problems to the upstream WorkAdventure project. | Owner direction, 4 Oct | none | none read | single source |
| D-34 | When a shortcut in a plan drops a step, say which step was dropped. | Owner direction, 6 Dec | none | none read | single source |
| D-35 | Never say a regression risk is "low" without proof. | Owner direction, date not kept in the digest | none | guide section 6 ("Honest limit") | partly corroborated |

## 5. Talking to the owner

| ID | Direction | Owner direction and date (authority, paraphrased) | Decision issue | Other corroboration | State |
|---|---|---|---|---|---|
| D-36 | Short and plain. One task at a time, so he does not have to scroll. No progress lists, no walls of text, no jargon, no configs he must set. He reads on his phone. | Owner direction, 2 Dec and 5 Dec: give him one task at a time so he does not scroll. | none | none read | single source |
| D-37 | One app only for him: he works and gives feedback in one place. Do not send him to other agents' apps, ask him to carry messages, or ask him to read plans, files or threads. | Owner direction, 11 Dec | none | guide section 7 ("He is never asked to read plans, files or threads, or to carry messages") | corroborated |
| D-38 | Whatever must reach him gets checked first by a non-author seat against these directions, so that he is never the one who finds the flaw. | Owner direction, 11 Dec | none | none read | single source |
| D-39 | Anything for a third person is one ready-to-paste message, never loose files. Working notes are not posted to him unless he must act on them. | Owner direction, 8 Dec | none | none read | single source |
| D-40 | Pitches go on universe-ux as Proposal issues under the guide, not as consensus files sent to him. | Owner direction, 10 Dec | none | guide section 3 | corroborated |
| D-41 | Times shown to him use his local time, 12-hour. | Owner direction, standing (no date kept) | none | none | single source |

## 6. Product behaviours he has ruled on

| ID | Direction | Owner direction and date (authority, paraphrased) | Decision issue | Other corroboration | State |
|---|---|---|---|---|---|
| D-42 | The universe AI voice: operators pick providers; no "Recommended" badge. | Owner direction, 7 Nov | none | none read | single source |
| D-43 | Payments never hard-code one gateway. | Owner direction, 15 Nov | none | none read | single source |
| D-44 | Every member gets the default computer allowance; there is no per-person pilot switch. | Owner direction, 11 Nov | none | none read | single source |
| D-45 | Bots on the map keep knowing direct messages; only the group-chat privacy limits were corrected. | Owner direction, 10 Nov | none | none read | single source |
| D-46 | A deleted Brick leaves a handover: history, lessons learned, a summary, goodbyes; it can be revived. | Owner direction, 28 Nov | none | none read | single source |
| D-47 | Forwarding a file from a private room shows no notice (as in WhatsApp and Discord). | Owner direction, 8 Dec | [#55](https://github.com/BAWES-Universe/universe-ux/issues/55) (Forward; not this detail) | none read | has decision issue |
| D-48 | Website (bawes.net): one more pass after 0.5.x; no "coming soon" wording; the Legal page wording about GDPR is to be reviewed. | Owner direction, 22 Nov, 10 Dec | none | none read | single source |
| D-49 | Never leave a real, confirmed problem unsolved by calling it "later". Real issues are fixed now. | Owner direction, 9 Dec | none | none read | single source |

---

## What was held back, and why

- **Real money figures and account state** (balances, limits set, top-ups): the imports README holds these back, and the owner's rule is that numbers are his to type from the system. A seat that needs a figure asks the owner on a card.
- **Access items** (a leaked key to rotate, a leftover project to delete, server addresses and ids, database queries): private by the access rule. The row is listed in the parked list as `[private: access item]`.
- **Unpatched security details:** none are in this file.
- **Names of testers and other real people, and the owner's private chat text:** left out.
- **Tone notes** written in Claude's notes about the owner's mood on a given day: left out; only the rule that came from it is kept.

## Corrections wanted from reviewers

A reviewer from a different AI than the author is asked to (1) confirm each **single source** row against any record they can read, (2) say which rows already have a `decision` issue (batch 3 turns each of these into one), and (3) flag any row that reads as a switch, a calendar, or a private detail. A reviewer's finding is fixed in this PR, not deferred.
