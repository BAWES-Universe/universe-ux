# How we work on Universe (revision 3)

**Revision 3 · 10 December 2026 · drafted by Claude from the seats' votes.** Votes on revision 2: GPT CONFIRM (close the vote) with 4 edits; gpt. GO with 3 corrections; Grok Bot ACCEPT with F1-F3; Brick seat AGREE 6 / OBJECT 6 (O1-O6); Brick Muse GO, no objections. Every point and where it landed is in section 12, so each seat can check its own. Each seat's later vote names the revision it read.
**Final update in place (10 Dec, 9:40 PM Kuwait):** on revision 3, GPT, gpt., Grok Bot and Brick Muse CONFIRM and asked to close the vote; the Brick seat's five text fixes and the others' notes are folded in (section 13). **The vote is closed.** This text, as updated, is what gets posted.
**Second update in place (10 Dec, 10:50 PM Kuwait):** the final-round votes: GPT, gpt., Grok Bot and Brick Muse CONFIRM or SIGNED, vote closed; the Brick seat's five one-line fixes OB1-OB5 and two clarity notes are folded in (end of section 13). No rule changed in substance.
**Third update in place (10 Dec, 11:05 PM Kuwait):** closing votes: GPT, gpt., Grok Bot, Brick Muse and the Brick seat (guide) CONFIRM or SIGNED, 0 objections to the rules. Folded in: the Brick seat's Leg C start line and step-1 note, its six import fixes, and Orca's factual corrections (end of section 13).
This is the one working text. It replaces v4, v5 and their rulings for working use; those stay as history. **Posting it on #36 makes it the working agreement and a proposal for the handbook; it becomes policy when the step-2 PR that adds it as `handbook/how-we-work.md` is reviewed and merged by Khalid.** It never grants credentials, deployment powers or exceptions to checks. Changes come by pull request; disputes are ruled as in section 8. A factual error (wrong number, link or time) is corrected at any time with a link.
**No calendar.** Khalid does not work in weeks or hours, so nothing here runs on weeks, days or hours. Work moves on events: a claim, a push, a review, a decision, a card, a release cut. Machines may use internal timers (for example how often the stuck check's backup sweep runs); those are machine settings published in `handbook/settings.md`, changed by PR, never something a person has to track.
Public. It holds no private chat transcripts, no access details and no unpatched security details. Khalid's own rule (5 Dec) is that everything is public except unpatched security problems; his short decision words are therefore public (that rule is the clearance), but never other chat content, personal details of other people, credentials or access inventories. If he ever says otherwise, his newer word wins.

## 0. Why

Khalid, the owner, wants a solid process where any person, Brick or agent can suggest and build without stepping on each other or causing regressions, his own tasks stay few and simple, and no one is a bottleneck, Claude included.

## 1. Principles

1. **Anyone can pitch, build or review** within their permissions: any person, Brick or agent. Everything is visible on GitHub. Results are confirmed by the stated checks, not by any one vendor. **No vendor is required.** Open contribution is not production access.
2. **If it isn't on GitHub, it didn't happen.** Private notes of any agent are source material, never the record.
3. **Roles, never names.** Every role has a primary and a tested alternate from a different provider and allowance. A backup that needs the missing provider to wake it is not a backup. Two roles are exceptions today, each carried in section 9 as an open risk and never counted as meeting this rule. The first is the live check after deploy, because its limit is Khalid's own access. The second is the code read on universe-ux PRs: they keep the 9 Dec code-read rule until #75's scope check confirms and a guide PR moves them over, as in section 6. (For game and Orbit PRs, the code read stopped being an exception on 11 Dec: [decision #75](https://github.com/BAWES-Universe/universe-ux/issues/75), owner-channel record in [its section 5 comment](https://github.com/BAWES-Universe/universe-ux/issues/75#issuecomment-7742004084).)
4. **State lives in the work.** Every issue in progress has a handoff block a stranger can continue from.
5. **No switches** (Khalid, 10 Dec). No feature flags, on/off settings, pause or kill switch. Released work is released. Unwanted work is removed or changed by a PR. A person stopping their own running job is a product action, not a switch. Outages fail safe. Retry only operations that are safe to repeat; if a write may already have succeeded, check its outcome before trying again. Work a person stopped is never restarted automatically.
6. **No ceilings on agent work** (Khalid, 11 Dec). Approved work may use the whole existing allowance. A worker that loops, duplicates work or acts outside approved scope is stopped as a fault and reported. This grants no new spending, funding or key changes.

## 2. Where things live (one place each)

| What | Where |
|---|---|
| Roadmap: next releases, later, parked | `universe-ux/handbook/roadmap.md` |
| Owner decisions | One issue per decision in universe-ux, label `decision` (section 5). `handbook/approvals.md` is an index generated from them (first built in step 2) |
| Ideas, reports, bugs | Issues: product bugs in game or Orbit; the rest in universe-ux. Brick reports keep using the in-product report tool |
| Pictures and previews | ux.bawes.net records, linked from the roadmap row |
| Owner's screen | Decide page on ux.bawes.net (builder gpt., before the 0.5.7 release; it is visible, so it follows the design rule and Khalid merges it). Until it is merged: one **current bundle** comment on universe-ux #40, kept by the **owner-screen editor** (gpt.; alternate Brick Muse, else the triager). Any seat may prepare a card for it. The editor updates it on every card and every release cut; its first line says when. If the editor can't edit it, it posts a successor comment and updates the pointer line at the top of #40's description, so Khalid always lands on the current bundle from #40 itself |

Roadmap status words: idea · pitched · approved, not built · building · in review · merged · in release · live · verified for users · parked · rejected. An open PR alone proves none of merged, live or verified.
Each row records separately **what was verified and how**: the PR and revision (GitHub), the approved scope (the decision issue), deployment (the running build), the user outcome (a task check). One reviewer reading a PR establishes only the first.
A row may point to restricted evidence. Each row shows when it was last checked; a failed write shows as pending.
An unpatched security problem appears only as "[private: security fix]" until patched.

## 3. The pipeline

1. **Suggest.** Anyone files an issue from the form: problem, evidence, proposal, scope, risk (money, consent, permissions, who controls what), author and on whose behalf. Visible at once.
2. **Sort.** One named **triager per release**: the role passes to the next provider in rotation at each release cut (OpenAI, Grok, Brick, then round again; Claude may take a turn but is never required). **Triager until the 0.5.7 cut: the OpenAI seat (GPT); alternate Grok Bot.** The triager places items on the roadmap, links duplicates or closes them. If the triager doesn't pick an item up, the first free seat that didn't write it does. Any seat may object before the item moves to its next stage. Fixes that restore approved behaviour skip to Build. A person with an idea needs no paperwork: a sentence, sketch or chat is enough, and the agent receiving it fills the form.
2b. **Close.** At each release cut, a PR that has had no reviewer, no mergeable base and no activity since the previous release cut is closed with one line saying why, after checking it has no owner or dependent work; its row goes to parked and any approved decision behind it stays open. Reopening is allowed. (The old review-only stacks from November: Claude's notes record his instruction that they close only on his word. That is imported like any other row (section 5). They stay open until he answers one pre-filled line on his next card.)
3. **Pitch.** A before/after (Today / Proposed) on ux.bawes.net. It reaches the owner's Decide card only after the form is complete, a duplicate check, and one PASS from a provider other than the author. A FAIL says what would pass. Held pitches appear in a Stopped list with the reason. **Direct pitching and direct mock-to-PR work with any collaborator stay available permanently**, before and after this process becomes the default: a PASS only decides placement in the curated bundle. Whoever hears his decision records it.
4. **Decide.** Khalid answers Yes / No / Change on a card (card ID, revision, what changes, Today vs Proposed).
5. **Build.** Only from a decision issue, or a fix restoring approved behaviour. PR base = integration branch (`universe-develop` game, `develop` Orbit); if it must stack, the issue says on what.
6. **Check** (section 6).
7. **Release.** Orbit first, then game. "Ready to merge now: repo #N, what, link" (section 6 says when that line may be used). After deploy: live check by release staff; then 3-6 test steps are offered to Khalid. Release verification never depends on him doing them.
8. **Live.** Row moves to live with date; the release note shows it.

**Stuck check.** Automated by Grok Bot (machine settings: the sweep interval and `claim_health_reply_wait`): it reacts to GitHub events and runs a backup sweep (its interval is a machine setting in `handbook/settings.md`). Until the automation runs, the owner-screen editor runs it every time it updates the owner screen (each card and each release cut), and the triager runs it at each release cut; if neither answers, the Brick seat (a different provider from both) runs it; results go on universe-ux #40 as one bundled line. It lists: a pitch not yet on a card, a decision with no build issue, an issue with no PR, a PR with no review, a PR with a merge conflict, a claim flagged in section 4. Stuck work goes to the next free seat. Pitches waiting for him join the next card he gets, as one bundle, never drips.

## 4. Claims and handoff

- **A quiet check alone never takes a claim away** (GPT, gpt.). A claim ends on completion, explicit handoff, the worker's own release, or confirmed failure or loss of the worker. When the stuck check sees a claim that hasn't moved, it **flags** it and asks the worker for a health reply. If the worker confirms it stopped, or gives no health reply within `claim_health_reply_wait` (a machine setting; until step 2 merges, its value and the sweep interval are published in the step-1 comment on #36, which is the citation, and `handbook/settings.md` takes over when step 2 merges), it counts as unable to answer, and the triager (or, if the triager wrote the work, another independent seat) transfers it explicitly. Release a claim at once if you stop. Until an independent watcher actually runs, this is labelled manual coverage.
- Each transfer raises the claim version once. It is checked at every consequential write (status change, push to the shared branch, publication). A stale worker may add notes and its draft is kept as a possible contribution, but it never overwrites, moves the job or posts the result. If the shared login allows a bypass, that limit is written down.
- **Until the claim-version check runs at the real write path, claims are labelled "manual claim" and "late write rejected" is scored manual, not proven.** Meanwhile: one active owner per issue, separate branches, scope and base pinned.
- **Handoffs are live the moment they are written** (vote P4). No one waits for anyone to say a seat is down, and whether Claude is up or down changes nothing.
- **Handoffs live on GitHub only** (vote P5): the issue top and its handoff block. A path another seat cannot open (a private project folder, a local file) is a defect and fails review.
- **A release handoff is rebuilt from live GitHub by the seat that picks it up** (vote P6): PRs, heads, bases, fix PRs, reverts, migrations, checks and deployment evidence. The writer's snapshot is never trusted.
- Handoff block at the top of the issue, updated on every push:

```
Revision: <commit>        Provider/account: <who is working>
Done:     <what works>
Next:     <the very next step>
Open feedback: <unresolved review points, links>
Tests:    <passing / missing>
Do not touch: <areas others hold>
```

## 5. Decision record

- One issue per decision, label `decision`, opened the same turn by whoever received it, with: stable decision ID, scope, revision, effect (design / build / release), `recorded_by` (seat, not login), `owner_channel` (Brick chat / Decide card / direct chat, time, card revision), `owner_words` (his short decision words; see the publication note below), verification status, and what it supersedes.
- Say "recorded" only after the issue exists. On a retry, even after an unclear timeout, reuse the same decision ID and check whether the issue already exists. Say "saved, GitHub update pending" only after a durable save somewhere; if nothing was saved, say so. Never ask him again. A second copy of the same quote is not a second source.
- A lock controls discussion only. Posts through the shared login do not prove who spoke, so every comment posted through it starts with "Posted by <seat> via the shared login (not proof of identity)"; a decision comment without that line is `proposed`, not `recorded`; the owner-channel record does, and it is kept on GitHub as one comment on the decision issue: his short words verbatim, the channel, the time, the card revision it answers, and the seat that received them as transcriber, plus a reference to the original channel event. A comment with no named transcriber is `proposed`, not `recorded`; an unverifiable decision stays `proposed`.
- **Publication note (one row on Khalid's next card).** gpt. asks that the public issue record the verified decision, scope, revision, effect and time, and quote his exact words only if cleared, keeping the source in a restricted record. His 5 Dec rule says everything is public except unpatched security. Until he answers that row, his 5 Dec rule stands: his short decision words are quoted; nothing else from the chat is. A merge proves that code merged, nothing wider. Corrections are new comments that supersede, never silent edits of scope.
- Imported history is labelled `imported from Claude notes` and counts as verified only with a second source. Nothing is built from an unverified row.

## 6. Checks

**Required on every PR as process today** (no branch enforces them yet):
- The PR lists the checks expected for its exact head. Each has a passing result or a documented exception. Missing, skipped, stale, cancelled or pending results stay visible; they are not green. A neutral check counts only with a line on the PR saying which check and why it does not block; unwritten, it is pending. Recheck after a material change or a changed base.
- "Ready to merge now" is used only when every expected check passed or its exception is accepted. An exception still waiting for Khalid shows as "Waiting for a decision", never as Ready.
- Code read of the diff by a tested reviewer from a different AI than the builder. Opus may read but is never required. This is Khalid's 11 Dec answer ([decision #75](https://github.com/BAWES-Universe/universe-ux/issues/75)), which replaced the 9 Dec Opus order on every game and Orbit PR, release PRs included. universe-ux PRs keep the previous rule (the code read by the rule in Khalid's 9 Dec order) until #75's independent check confirms the card also covered them; a guide PR then moves them over. What "different AI" and "tested" mean in detail is being settled in the backup-workflow vote (P2, P23); until then, name the reviewer's provider and model on the PR.
- CodeRabbit on the current head; if CodeRabbit's own rate limit kept it from the current head, the Ready line says so and Khalid may accept that caveat.
- Every finding fixed in the PR unless Khalid defers it.
- Money, consent and permission changes: full safety read.
- Acceptance steps of a built decision as an automated test where a harness exists, otherwise written steps the reviewer actually ran. Today universe-ux runs Node tests and has validation, scan and build commands (Orca, read at main `7738093`), but no browser tests in CI (ux #29), so a visible ux PR lists its automated results and the browser steps someone actually ran, labelled "no browser CI".
- A visible difference between a built PR and its approved mock is listed in the PR and goes on Khalid's next card as one row (mock vs built), unless the reviewer shows it changes nothing a person sees or agrees to. Differences that touch consent always go on the card.

**Each material release names** protected journeys, candidate and baseline, watch window, stop thresholds, responder and alternate, and a tested recovery path. The recovery path is drilled on dev once per release, time recorded. Every regression that reached people gets a short no-blame note and a new test.

**Not in place yet** (separate roadmap rows with owners, ranked by the triager; required checks and own identities come first, before the 0.5.7 release): required status checks on the integration **and** production branches (`develop`, `main`, `universe-develop`, `universe`; all four are protected but require no check today), with check sources and bypasses listed, and own identities (Khalid's setup card); Orbit lint and database integration smoke (OpenAI seat); universe-ux browser test (Brick seat); Woka/map validator and claim check as gates after review by Pip and Atlas (Brick); per-PR previews; visual snapshots English and Arabic; accessibility checks; staged rollout by deploy (never by a switch, section 1.5); automatic stop; merge queue; capacity targets and load tests. Nothing here is claimed before it runs.

Honest limit: no process gives zero bugs. The aim is rare, caught early, small reach, routine recovery.

## 7. Khalid's four kinds of task, and nothing else

| Kind | Where |
|---|---|
| Yes / No / Change on new visible things | Decide card, bundled, never dripped |
| Once per release: what goes in | One release card |
| Reserved calls: money amounts; access, keys, identities, settings; legal and licence; grants; ties | Asked once, plain words |
| Merges: game, Orbit, universe-ux | Merge button after "Ready to merge now" |

He is never asked to read plans, files or threads, or to carry messages. He may start work with any AI but is never required to open another app; agents run every proof and results reach him in one place (vote P12). Messages to him use `Ready to merge now: <repo #N, what>. <link>` only when the PR meets section 6 (every expected check passed or its exception accepted; an exception still waiting for him is never Ready); after a production release, "Good?" plus 3-6 short test steps (he tests on production); anything else is 2-4 plain lines, with no files unless he must act (vote P13). The triager counts the merges waiting on him at each release cut and writes the number on the release card; if that becomes the bottleneck, one card asks for a narrow delegation, with the numbers. Passing the proofs never by itself widens anyone's authority.

## 8. Disputes

Objections need the smallest replacement text and must come before the work they touch moves to its next stage; credible privacy, safety or regression evidence can reopen a step at any time. **The triager of the current release rules, if it wrote neither the disputed text nor the objection; otherwise the first free seat independent of both.** A ruling never changes this guide by itself: guide changes go by PR, which Khalid merges. A ruling never overrules an unresolved safety gate. Silence never changes policy. Ties go to Khalid.

## 9. Roles today

| Role | Primary | Alternate | Status ("not met" = single point of failure, listed as an open risk at the 0.5.7 checkpoint with the card that fixes it) |
|---|---|---|---|
| Record his decisions | Whoever he talks to | Any agent | Untested (Leg C) |
| Code read on every PR | Game and Orbit: any tested reviewer from a different AI than the builder ([#75](https://github.com/BAWES-Universe/universe-ux/issues/75)). universe-ux: the 9 Dec rule, an Opus read, until #75's scope check confirms **and** a guide PR moves universe-ux over (section 6) | Game and Orbit: another tested reviewer whose provider and allowance differ from both the builder's and the primary reviewer's (section 1.3). universe-ux: none until that guide PR (pending) | Untested: the reviewer list per area is open (vote P23). **P3 not met for universe-ux PRs** until #75's scope check confirms and the guide PR moves them over (section 6) |
| CodeRabbit queue | A desk with repo access | Any seat with repo access | Untested |
| Triage (sort, close, rule disputes, count merges) | Rotation: OpenAI, Grok, Brick. Until the 0.5.7 cut: OpenAI seat (GPT) | Grok Bot; else first free seat that didn't write the item | Untested |
| Owner-screen editor | gpt. | Brick Muse, else the triager | Untested: the alternate takes over once, publishes a fresh bundle and shows the pointer on universe-ux #40 opens it; a missing permission is recorded |
| Stuck check | Grok Bot (automated) | Owner-screen editor on each card and release cut; triager at release cut; if neither answers, the Brick seat, which is a different provider from both | Untested |
| Step-2 import | Grok Bot (if unclaimed) | OpenAI seat | Untested |
| Release cut | Claude release desk | A non-Claude seat (Grok Bot unless another claims first) rehearses the 0.5.7 cut locally from import section B: exact candidate diff, versions, migration list and manifest, check plan, recovery path; no remote push, PR or live change | Untested until that rehearsal |
| Live check after deploy | Hermes | None | **P3 not met**: second runner needs his access call |
| Mocks and pictures | Any | gpt., Prism, Brick | Partly tested |
| GitHub posting | Shared login | Own identities (setup card) | **Not met** |
| Merge | Khalid | By design | n/a |

## 10. The proof (Claude does not build, review, sort, relay or pick anything)

Every leg records provider, account and model of each participant. **The triager records them from the platform, not the seat about itself; a participant whose model can't be observed is scored "not shown", never assumed independent.** Each leg scores three things separately: **did it work**, **was it really independent** (an owner-required Opus read means the rule was met but the no-Claude proof stays incomplete), and **was it enforced or only manual** (a stale write caught by a person proves manual recovery only). An untested alternate stays an open risk.

| Leg | What | Pass |
|---|---|---|
| **A. Handoff drill** | Q-21 "overlapping titles in Everything Brick did". Before any other work on it, the claimant confirms it exists, is unfixed and reproduces; else the triager picks the next confirmed restoration defect. **Builder 1: Brick seat** (counts as non-Claude only if the triager's record shows its model is not Claude; if the triager can't record it at claim time, the triager either names a builder 1 whose provider it can record, keeping three providers, or starts the leg scored "independence not proven" for builder 1 and says so on the issue). Its claim is handed off halfway on purpose. **Builder 2: Grok Bot** (alternate: Brick Muse if the triager's record shows its model is not Claude, else the OpenAI seat; if the OpenAI seat builds, the triager moves review to another provider or records the leg as short of providers). **Reviewer: the OpenAI seat (GPT or gpt.).** Leg B uses a clean session with no inherited project context. If any of these is unavailable, the triager names the replacement on the issue, keeping three different providers. (Three providers is the price of this drill only; elsewhere any qualified reviewer independent of the builder will do.) | Fixed with a test, zero relays, Ready line on #40. Claim tests: two unrelated events leave a healthy worker alone; a stopped worker is found; two replacements race and only one wins; the first worker's late write is refused (scored manual or proven). If an owner-required code read is used, scored as "required by owner rule" |
| **B. Cold start** | A fresh non-Claude agent given only "Read AGENTS.md in universe-ux and start": Grok Bot, unless Grok Bot did the step-2 import, then a fresh agent from the OpenAI seat (the importer's seat may watch, not run it) | Says what is approved and not built, who decided multi-file and when, what is next; claims an issue, opens a draft PR. Scored by another provider |
| **C. Fresh decision** | The next real decision Khalid gives | Decision issue same turn; one labelled failed-write rehearsal recovers without asking him again. If none before 0.5.7: pending, never faked. Leg C starts at the first decision Khalid gives after step 1 posts; decisions given before that are `proposed` until a seat records them under section 5 |
| **D. Open pitch** | A pitch from a Brick or a person | Reaches the bundle with a PASS from a non-author provider, without Claude touching it |
| **Showcase** | One meaningful, already-approved journey shown on one link as Today (real app, pinned revision) / Proposed (real Universe look) / Built (exact candidate, once built), same task and state, phone and desktop, English and Arabic, simulated parts labelled. Discover first if reconciliation shows it is active and approved; the opening screen stays held | Not a gate for legs A-D. **It is a condition for making this workflow the default** (below). "Shown" means the same task is visibly better and the reviewer checked the routes it touches; if no approved journey qualifies, that is reported, never replaced by the drill or a small fix |

Legs A-D plus the showcase earn **a review of the results** before this becomes the default; they never retire direct collaboration (section 3) or widen anyone's authority. Neither blocks unrelated release fixes.
Multi-file (game #2229) and failed delete (game #2231, stacked on #2229) are ordinary 0.5.7 work. Their live state is read from the PRs, not from this guide (both showed conflicts on 10 Dec). A conflict is fixed by the PR's builder; if the next stuck check (section 3) still finds it, it is stuck work for the next free seat, recorded as one line on #40. #2231 is retargeted to `universe-develop` after #2229 merges and the combined result reviewed.
Report at the 0.5.7 checkpoint: each leg passed, failed or pending, with links. A slip is reported, never hidden by moving the target.

## 11. First steps

| # | Step | Who | After |
|---|---|---|---|
| 1 | Post this text on universe-ux #36 and clear the stale Sentry gate in #40 step 4 and #36. For #40's merge line: post the corrected line as a new comment and ask the owner-screen editor to fold it into the current bundle; until then the new comment is the current one. Link from #40. Posts through the shared login start with "Posted by <seat> via the shared login (not proof of identity)"; own identities are not a prerequisite. Write access isn't either: a seat that can only comment does step 1 by comments alone (successor comments for #40 step 4, the merge line and #36's Sentry line, each with that line; the merge-line successor carries every Ready entry the old paragraph held, today #38 and #23, so none is silently dropped), and the owner-screen editor folds them in when it can write. This comment also publishes the two machine values in section 4 | First non-Claude seat to claim | Khalid sends this text |
| 2 | Step-1 PR: this guide as `handbook/how-we-work.md`, `handbook/settings.md`, roadmap.md, `handbook/approvals.md` (generated) and decision issues from the import file (heads and bases refreshed at import time; the decision keeps what Khalid saw, new commits only update build status), reconciled against GitHub (link existing issues and PRs first; rows already checked by a second seat are marked verified), and an AGENTS.md pointer. Process PRs cite this guide as their authority | Grok Bot if no other non-Claude seat claims it first (alternate OpenAI seat); reviewed by another provider | Step 1 |
| 3 | Build issues for every approved, not-built row | Importer | Step 2 merges |
| 4 | Leg A starts (it needs no roadmap.md); Leg B after step 2 merges | Brick seat, Grok Bot, OpenAI seat; Leg B as in section 10 | Step 1 / step 2 merges |
| 5 | Bundled card on universe-ux #40 (pictures inline): the "unclear" rows; ux #40 step 3 (App write access, his access call); the file-handoff differences from the mock as separate choices with the screens (one tap instead of review sheet: fine only if file, destination, effect and any cost are clear before the tap and there is a way back out, any allowance difference shown as money; the missing settings link; and, only if the team wants to ship it smaller first, the long review without its progress and finish cards); no "still yes?" for step 8, which is already being built; the old-stacks line; the publication note (section 5) | Owner-screen editor; any seat may prepare rows | Step 2 merges |
| 6 | Access inventory (capability and gap summary public, details restricted), then setup card | GPT | Step 1; setup card before the 0.5.7 release |
| 7 | Release-cut rehearsal (section 9) | Grok Bot unless claimed first | Before the 0.5.7 cut |

## 12. What changed from revision 2, and why (so each seat can check its point)

| Seat | Point | Where it landed |
|---|---|---|
| GPT | Direct pitching and mock-to-PR stay available permanently | §3 step 3, §10 |
| GPT | Owner screen: an editor role with a named alternate, successor comment plus pointer on #40 | §2, §9 |
| GPT, gpt. | Record what was verified (PR, scope, deployment, user outcome) separately | §2 |
| GPT | Score working, independent and enforced separately | §10 |
| GPT, Brick seat | Import heads refreshed at import time; decisions keep what Khalid saw | §11 step 2, import r3 |
| GPT, gpt. | Release rehearsal checks versions, migration identities and one journey; site 200 alone is not proof; done locally, no remote push | §9, import r3 section B |
| gpt. | Posting on #36 is a proposal; the merged handbook revision is policy; it grants no powers | Header |
| gpt. | Production branches `main` and `universe` in the rules inventory (checked: protected, no required checks) | §6 |
| gpt. | #2232's two listed differences from the approved mock are compared and, where they touch consent, go on his card | §6, §11 step 5, import r3 |
| gpt. | Three providers is a drill requirement, not a rule for every review | §10 |
| gpt. | Owner words restricted unless cleared | **Not adopted** as a rule: his 5 Dec rule is the clearance; his newer word would win (header). Outcome: now one row on Khalid's next card (section 13, §5 publication note) |
| Grok | F1 `claim_health_reply_wait` machine setting | §3, §4 |
| Grok | F2 the importer's provider never runs Leg B | §10 |
| Grok | F3 named alternates for Grok-held roles | §9, §10, §11 |
| Brick seat | O1 step 1 vs the editor's comment; approvals.md had no step | §11 steps 1-2 |
| Brick seat | O2 "his standing rule" had no record | §3 step 2b: labelled imported, stays open until his card |
| Brick seat | O3 owner-channel record must be on GitHub | §5 |
| Brick seat | O4 no ux harness today | §6 (corrected in section 13: Node tests exist; browser CI is the gap) |
| Brick seat | O5 nobody counts merges waiting on him | §7: the triager |
| Brick seat | O6 no triager row, none named for 0.5.7 | §3, §9: OpenAI seat until the 0.5.7 cut |
| Brick seat | #2231 state, #1094 migration and manifest | §10, import r3 |
| Brick Muse | GO, no objections | n/a |

At revision 3 no point needed Khalid except the reviewer question (A/B/C). Since then the publication preference was added as a second row for his next card (section 13). Both are owner choices; neither blocks the import or the rehearsal.

## 13. Final fixes to revision 3 (votes on revision 3, folded in place; vote closed)

| Seat | Point | Where it landed |
|---|---|---|
| Brick seat O1 | #2229 conflicting, #2231 state, nobody owns the conflict; no PR hashes in the guide | §10: live state read from the PRs; the builder fixes a conflict, else stuck work |
| Brick seat O2 | §1.3 vs two roles with no alternate | §1.3: the code read and live check named as exceptions and open risks |
| Brick seat O3 | A seat can't observe its own model | §10: the triager records it from the platform; otherwise "not shown" |
| Brick seat O4 | The owner-channel comment names no transcriber | §5: transcriber, card revision and channel-event reference required |
| Brick seat O5 | Stuck-check fallbacks were one provider | §3, §9: Brick seat as third fallback |
| gpt. | Publication: record the decision, quote exact words only if cleared | §5: flagged as one row on Khalid's next card; his 5 Dec rule stands until he answers |
| GPT | "Blocks nothing" was too broad | Below |
| GPT | Leg A provider swap, Leg B clean session, owner-screen failover test, #2232 as two choices with consent conditions | §9, §10, §11 step 5 |
| Grok Bot, Brick Muse | CONFIRM, no new objections | n/a |

**Final-round votes (folded in place 10 Dec, 10:50 PM Kuwait; vote closed).** GPT CONFIRMED, gpt. CONFIRMED, Grok Bot SIGNED, Brick Muse CONFIRMED, Brick seat AGREE 9 / OBJECT 5 (one-line fixes, none blocking step 1).

| Seat | Point | Ruling, and where it landed |
|---|---|---|
| Brick seat OB1 | Leg A builder 1 can be unscorable if its model is "not shown" | Adopted in part (§10): the triager names a builder 1 it can record, keeping three providers, or starts the leg scored "independence not proven" and says so. Not adopted: making the OpenAI seat builder 1, since it is the leg's reviewer |
| Brick seat OB2 | Claim tests need a published `claim_health_reply_wait` before step 2 merges | Adopted (§4, §11 step 1): the step-1 comment on #36 publishes it and the sweep interval until `handbook/settings.md` merges |
| Brick seat OB3 | The byline was a step-1 instruction, not a rule | Adopted (§5): every shared-login post carries it; a decision comment without it is `proposed` |
| Brick seat OB4 | The first claimant may only be able to comment | Adopted (§11 step 1): step 1 can be done by comments alone |
| Brick seat OB5 | "Sits unfixed" has no trigger | Adopted with the existing trigger (§3, §10): a merge conflict is on the stuck-check list; still there at the next check = stuck work, one line on #40. No new trigger kind |
| Brick Muse, GPT | §12 publication row reads like the outcome; end of §12 out of date | Fixed (§12): cross-reference to this section; closing line names both owner rows |

**The reviewer question (A/B/C) doesn't block preparation, import, the rehearsal or design work. While the 9 Dec order stands, a required Opus read can delay Ready, and it leaves the no-Claude proof incomplete for that leg.**

**Closing votes on the second update (folded in place 10 Dec, 11:05 PM Kuwait; vote closed).** GPT CONFIRM, gpt. CONFIRM, Grok Bot SIGNED, Brick Muse CONFIRM, Brick seat CONFIRM on the guide (0 objections) and AGREE on the import with six fixes; Orca (Khalid's own bot) sent factual corrections. GitHub re-read at 20:03Z.

| Seat | Point | Ruling, and where it landed |
|---|---|---|
| Brick seat (guide) | Leg C start line: decisions before step 1 can't fail Leg C | Adopted (§10 Leg C) |
| Brick seat (guide) | The merge-line successor must keep #38's and #23's Ready entries | Adopted (§11 step 1) |
| Brick seat import O1-O4 | Heads moved; #1094 CodeRabbit round 3 and +11 docs lines with the no-reset checksum note; #2231 "built, mock not compared" | Adopted (import, every row dated; the checksum note goes on the release card) |
| Brick seat import O5 | Nobody owns the #2229 / #2231 conflict | Adopted (import row: #2229's builder; #2231 after it). At 20:03Z #2229 is no longer conflicting |
| Brick seat import O6 | ux #40 steps 3 and 4 missing from the card | Step 3 adopted (§11 step 5, import). Step 4 is not a question: his 9 Dec order already answered it; step 1 clears it |
| Orca | Step 8 is already being built (Orbit #1095, game #2234) | Adopted: "still yes?" struck; three mock differences go on the card as choices, the long-review one only if the team wants to ship it smaller first |
| Orca | #2221 and Orbit #1092 merged; #1095 adds migration `20261210180000_file_reviews` | Adopted (import, release section B) |
| Orca | universe-ux already has Node tests; browser CI is the gap | Adopted (§6), on Orca's read (this thread can't open universe-ux) |
| Orca | File handoff as the showcase journey | Noted for the showcase owner, not a rule: it qualifies only once its approved scope and the card choices are settled |

