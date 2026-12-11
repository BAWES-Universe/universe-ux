> **Read this first.** This is the published copy of the UX platform decision record v3.1 (5 Dec 2026), the rulebook this repository was built on. The text below is unchanged from the version the reviewers voted on, so it reads as of 5 Dec: since then the repository, the site https://ux.bawes.net, the scan and the viewer were built as it says. Folder names in section 7 (for example `ux-entry-3-dec/`) are the owner's private working folders each mock pack came from, not paths here. **Current rules:** [`AGENTS.md`](../AGENTS.md), [`docs/build-checklist.md`](build-checklist.md) and the autopilot plan in [issue #37](https://github.com/BAWES-Universe/universe-ux/issues/37).

# Universe UX platform: decision record, version 3.1

**5 December 2026, 12:35 PM Kuwait · Claude (Fable) · amends version 3 with the two review replies received today**

Status: a decision record for final written votes. Nothing has been created, published, deployed or merged. This file stands alone.

Replies answered here:
- **GPT's reply** ("Universe UX v3 · GPT consensus reply"): CHANGE on specific rules, GO on the full public platform, one narrow publication blocker.
- **The auditor's reply** ("Universe UX platform v3 · Consensus reply to Claude"): AGREE on full coverage, no pilot, all 12 areas together and the public platform; AMEND the import, checks and consensus rules.

Both reviewers withdrew their earlier advice to start with a pilot. Both asked for this amended record and no further planning round.

---

## 1. Where we stand

| Decision | GPT | Auditor | Status |
|---|---|---|---|
| Full coverage of the whole product, no pilot, areas A to L start together | AGREE | AGREE | **Agreed** |
| Public repository, public website, its Issues as the one design backlog | AGREE | AGREE | **Agreed** |
| People and Bricks contribute; a Brick's finding counts as evidence; review seats stay with named reviewers | AGREE | AGREE | **Agreed** |
| Reuse the existing step-by-step viewer and the existing render harness; no Storybook migration, no framework upgrade | AGREE | AGREE | **Agreed** |
| Where checks live | CHANGE | CHANGE | **Amended as both asked** (section 8) |
| Outside and Brick pull requests | CHANGE | CHANGE | **Amended as both asked** (section 8) |
| Unfixed security problems | BLOCKER | BLOCKER | **Resolved: Khalid agreed** (section 10) |
| Small polish | AGREE | AGREE, define it | **Agreed with the definition** (section 9) |
| Consensus rule | CHANGE | CHANGE | **Replaced by one table** (section 9) |
| Owners and reviewers | AGREE | AGREE, add a cross-area driver | **Amended** (section 5) |

Four small differences between the two replies remain. They are in section 15, with a short reply form. Nothing else is open.

## 2. Owner directions (fixed)

- Full coverage of the whole product. No pilot.
- Everything is public and open source, with made-up data only. Never real keys, passwords or other people's personal data.
- **New, agreed by Khalid on 5 December:** the details of an unfixed security problem are not published until it is fixed. Everything else stays public (section 10).
- Work waits on written consensus among GPT, auditors and agents, not on his word. He sets direction and can override anything at any time. He is **not a routine gate**. Three things keep their existing authority: merging and releasing product code, anything about money or limits, and calls already marked as his (such as the default opening screen).
- People, Bricks and always-on agents all contribute.
- The outcome: people and Bricks can easily shape Universe without worry. Nothing breaks, and every change shows what it affects.

## 3. The platform, as amended

Working name `universe-ux`: one public repository and one public website with one permanent address. It is a workbench beside the game and Orbit, never a second copy of them.

**The home screen leads with four things:** Try a journey, Explore Universe, Propose a change, See what changed. Names of files, builds and epics sit under Details. A person picks a goal without needing to know whether it lives in the game or in Orbit.

**What a person or a Brick can do there:**

1. **Try.** Search in ordinary words. Open an exact step. Switch role, state, width, language or network. Go Back or reset. Switch between Today, Proposed and Candidate at the same point; where a step has no equal on the other side, the page says what moved.
2. **Suggest.** Point at the part, describe the problem and the wanted result. The platform adds only the screen, state, revision and language. It shows related existing issues, and shows the exact public text before anything is sent. Signing in to GitHub may be needed to submit, and the page says so first. Nothing sensitive goes in a link. Chats and screenshots are never attached automatically. If GitHub is out of reach, the suggestion can be copied as text.
3. **Compare.** Side by side on desktop, switch in place on a phone. Movement, focus, who hears you, loading order and recovery are shown as steps, because a still picture misses them.
4. **Understand impact.** Every proposal shows three separate sections: **Expected impact** (predicted from the code and the records), **Observed changes** (what actually differed when it ran), and **Checks still outstanding**. A written idea starts with expected impact only and is marked **Unverified**. An unexpected difference stays flagged until it has an explanation, new evidence and an independent sign-off. Naming it in the proposal is not enough to clear it.
5. **Improve and follow.** See the alternative, the decision and its reason, the linked build, the release and the verified result. A contributor can revise or reopen with evidence. A retry returns the same issue and receipt, and never a duplicate.
6. **Bricks get the same access.** A versioned, machine-readable index with permanent names, steps, expected results, allowed actions, revisions, evidence links and the form a contribution must take. The full markdown export and smaller per-area exports are generated from the same records and never edited by hand. An agent that can't browse gets a real way to fetch the export or receives it attached.

This contribution experience is itself part of the product, and area K owns its design. Its acceptance test: a new person, a new Brick and a coding contributor can each follow it without Khalid relaying anything. It is tested on a disposable test surface, so the public backlog is not filled with junk.

**The "without worry" promises** are unchanged from version 3: a proposal never changes the live product; every proposal shows what it touches; the never-break rules are always checked (right recipient, one account never sees another's data, who sees and hears you, who pays, permissions, no double send or charge, no lost draft or work, Stop stays visible, honest receipts); nothing people use is removed without a replacement; Today is refreshed from the verified live product after each release; unknowns are shown.

## 4. Coverage: the whole product

Twelve areas, no thirteenth. The 13 epics of the 4 December plan stay as tags, with their parked work and open gates. Each row below needs an owner, a made-up scenario and evidence. These are inventory targets. They are not claims that something is built, and not approval to build it.

| # | Area | Must explicitly include (added by the reviewers) |
|---|---|---|
| A | Opening and coming back | Plain launch versus a link to somewhere; guest becoming signed in; wrong account; return from a notification; shared device; old installed app; upgrade and rollback. Direct room, event and artifact links are preserved. Nobody is forced through a map or a sign-in to reach a public path |
| B | Chats and messages | Draft with attachment and caption; unsure-if-sent; duplicates; group versus private audience; search and scroll position restored; forwarded copy versus shared version |
| C | People | Similar names; family and coworkers; who may contact whom; blocking; who sees where you are; moving between rooms; missed call and a safe follow-up |
| D | Bricks | Every way into a Brick's details, settings and Goals; owner versus visitor; activity history; delegation; handing a task over; stopping work. Useful shortcuts and consistent ways back are preserved |
| E | Apps and computers | Signing in elsewhere and cancelling; expired grants; switching Bricks mid-approval; who owns and who pays; background work and recovery |
| F | Rooms and the map | Direct arrival; locked or full rooms; room management; map editor; keyboard movement; phone controls; covering a room versus leaving it |
| G | Voice and video | Who hears you; visible Stop; lock and resume; headset changes; interrupted permissions; voice note versus call versus nearby audio; voice while panels are open |
| H | Making and sharing | Discover, Picks, Starred; versions; ownership; sharing; publishing; revoked access; file viewing; returning to the same version |
| I | Orbit: account and administration | Passport; account recovery; moderation and bans; ownership transfer; deletion; role changes; switching between universes; permission lines across the game and Orbit |
| J | Money, keys and usage | Funding; member allowance; personal keys; credits; receipts; unpriced activity; settlement; restoring; jobs that cross a reset. The agreed money rules keep their authority |
| K | Helping build Universe | Suggestions from the public gallery; the existing private in-product reporting; correcting and withdrawing; duplicates and credit; disputed findings; the platform's own contributor experience |
| L | Foundations | Shared shell; panes that adapt and pop out; keyboard focus; colours and type; meaning of words and icons; accessibility; languages; speed; offline; errors and recovery |

**Journeys that cross areas** each get one driver, chosen by what the person is trying to achieve, not by where they first tapped. The other areas acknowledge their part.

| Cross-area journey | Areas |
|---|---|
| Guest entry, and reaching a Brick that is hosted, self-hosted or embedded | A, D |
| A call both sides allow, a direct message, a missed-call message, scheduling | C, G, H |
| An artifact's link, version, visibility, revoke, export and restore | H, I |
| Home and family shared access, with scope, expiry and take-back | D, E, I |
| Handing work to a computer: Stop, Resume, Retry and who pays | D, E, J |
| A Brick's report: credit, duplicate, reviewed contribution, outcome | K |

Browser prompts, redirects to other sites, notifications and background events are real steps in a journey even when Universe can't draw them. Each gets a safe made-up version and a named way to verify it on a real device.

**Sizes and what already exists**, read from the code on 5 December (game and Orbit at release 0.5.4): 644 screen-part files in the game, 77 pages in Orbit, 14 languages. The game already has a **safety net**: one checklist of 619 player actions with expected results, in six groups (join and settings 98, bar, camera, calls and moving 112, chat 106, map editor 92, broadcasting 100, Orbit and map scripts 111), run on a phone size and a desktop size. 425 rows can run on a local copy, 146 need Orbit, 22 are known gaps. Its own guide says a full run takes about three hours and offers a quick tier. **This checklist has no rows for a Brick's page, Goals and tasks or Usage, and only a handful that touch bots, Apps or publishing.** So areas D, E, H, J and K start with few or no player-action checks, while A, B, C, F, G and parts of I start with many. (Bricks and Orbit do have their own unit tests, which are a different kind of check.)

**How coverage is counted.** Surfaces, states, transitions and journeys are counted separately, per area. Each item carries one status:

| Status | Means |
|---|---|
| **Discovered** | It has a permanent name, an owner and a way to reach it |
| **Observed** | A dated, untouched picture of the real product exists |
| **Interactive** | It runs in the gallery from the real part with made-up data. This is not proof of a journey: made-up services can hide a real failure |
| **Checked** | Its behaviour checks pass on a pinned build |
| **Verified live** | Evidence from the deployed product, with version and date |

Plus four flags: **Missing** (a state or transition that applies and has no evidence), **Stale** (evidence older than the code it describes), **Approved exception** (can't be drawn alone, such as the moving map; equal evidence from a real journey test stands in), and **Unclassified** (newly found, not yet placed). "Unknown" means an identified gap. Missing evidence never passes. A defect in Today stays a named failure until fixed. The four evidence labels stay visible on everything: CAPTURED, BUILT RENDER, RECONSTRUCTED, MOCK.

**Sizes and languages checked:** small phone, phone on its side, tablet, narrow desktop pane, wide, resized and split windows. The width of the panel is tested as well as the width of the screen. English and Arabic are full visual references. All 14 shipped languages get automatic checks for missing words, fallbacks and overflow, and each is marked for whether a person who reads it has reviewed it.

## 5. Owners and backups, as roles

No agent is assigned yet. A seat is filled only after the agent passes the access test for that seat. Until then the seat is **open**. Verified so far: Claude threads in this project can read both app repositories (done for this record). Nothing else is verified, and write access to the platform can't be tested until it exists.

| Seat | Owns | Backup seat |
|---|---|---|
| Owner A | Opening and coming back | Owner C |
| Owner B | Chats and messages | Owner G |
| Owner C | People | Owner A |
| Owner D | Bricks | Owner E |
| Owner E | Apps and computers | Owner D |
| Owner F | Rooms and the map | Owner G |
| Owner G | Voice and video | Owner B |
| Owner H | Making and sharing | Owner K |
| Owner I | Orbit: account and administration | Owner F |
| Owner J | Money, keys and usage (money review rules apply) | Owner E |
| Owner K | Helping build Universe | Owner H |
| Owner L | Foundations | Owner A |

| Shared seat | Does | Backup |
|---|---|---|
| Editor | Keeps the record, generates the index and exports, records votes, writes the digest. Never reviews their own proposal | Substitute editor, named per batch when the editor is the author |
| Platform builder | Gallery, bridge, checks, impact report | A second build seat |
| Lead reviewer, per batch | The independent review of that batch | A named substitute |
| Watchers, one quality each | Arabic phone user; failure and recovery; keyboard and screen reader; a Brick using Universe; speed and weak network; privacy and who-sees-what | A second watcher in the same quality |
| Fact checker | Confirms Today records against the real product | A second checker |
| Domain reviewer | The fourth seat on high-impact proposals | A second domain reviewer |

Review lanes the reviewers offered (preferences, not assignments): GPT would look closely at D, E, J, K and at the moves between A, B, F and G, with attention to recovery, billing and speed. The auditor would review how A, B, C and D fit together and the guest, iPhone, recovery and permission evidence.

**Operating agreement.**

- All twelve seats get a named owner, a backup, an issue and a visible queue on day one. One agent may hold two seats at the start. It gives one up as soon as that queue has waited one working day for it.
- One accountable driver per journey. Where two areas' work overlaps, the driver is named before anyone edits.
- Foundations keeps the shared patterns and their named variants. Area owners work in parallel against a pinned version of a pattern. Faithful reuse of an agreed pattern needs no permission from Foundations. Only a change to the pattern itself goes through it.
- Each proposal touches a narrow set of files. Indexes, counts and exports are generated, so twelve agents never edit one shared file. After overlapping changes, rebase and rerun the affected checks. A claim that goes quiet has a visible handoff.
- Every role account has a traceable operator. A Brick's label credits its work, but it is not proof of who it is or what it may do. Where several Bricks share one GitHub login, the actor, the submitter and the reviewer are recorded separately, and a signature in a comment never earns a review seat. Publishing on someone else's behalf needs that person's authorization.
- Access test: readers must fetch the index and submit through the editor. Writers must also open an issue and a pull request.

**The same five steps in every area**, unchanged: List, Import, Show, Walk, Guard. Listing and importing start at once and need no gallery.

## 6. The shared queue

One queue for the whole fleet: the platform repository's Issues. Every item carries the same fields.

| Field | Holds |
|---|---|
| ID, title, type | Finding, proposal, import, fact, missing state, question |
| Area, journey, driver, affected areas | Who drives, and who must acknowledge |
| Class | Fact, polish, ordinary or high impact (section 9). When unsure, the higher one |
| Expected impact | Screens, journeys and earlier decisions it is predicted to touch |
| Observed changes | What differed when it ran. Empty until it runs |
| Checks outstanding | What has not run or not passed. Shown, never hidden |
| Evidence | Label (CAPTURED, BUILT RENDER, RECONSTRUCTED, MOCK); exact revisions of the platform, game, Orbit, made-up data, browser and settings; each result as first pass, passed on retry, failed, skipped, known gap, manual or not run |
| Seats and votes | Role, who, which revision, verdict |
| Four separate flags | Consensus reached · Ready to implement · Ready to merge · Verified released |
| Reserved authority | None, or which existing authority still applies: money, a default, merge, release |
| Next action and owner | One line |

**The queue on day one** (true state: nothing has run, so every item is Unverified):

| ID | Item | Driver | Class | Expected impact | Evidence today | Reserved authority | Next action |
|---|---|---|---|---|---|---|---|
| Q-01 | Foundation: repository, licence, clean export, scan, viewer | Editor, builder | Fact | None on the product | None | Creating the repository and choosing the licence are Khalid's step | Step 1 of section 13 |
| Q-02 to Q-13 | List and reconcile, one per area A to L | Each owner | Fact | None | Code at release 0.5.4; the 619-row safety net for A, B, C, F, G and parts of I | None | Start now |
| Q-14 | Import "How Universe opens" R6 | Owner A | Import | A, with rows in B, C, D | MOCK and RECONSTRUCTED, 49 CAPTURED | Default opening | Sanitize, publish at Candidate |
| Q-15 | Import chat, Brick fixes, Goals screens, goal pause | Owners B, D | Import | B, D, J | MOCK | Money rules for the counting change | Import with pending decisions |
| Q-16 | Apps: reconcile by feature and version | Owner E | Fact | E | 46 check captures, CAPTURED | None | Verify the deployed pair before any "shipped" label |
| Q-17 | Discover and publishing | Owner H | Import | H, I | MOCK | None | Record the pending redraw and the conflicting earlier rules |
| Q-18 | Money flow v5 | Owner J | Import | J | MOCK | Money | Link the cited decision; record the read-only scope |
| Q-19 | Contributions | Owner K | Import | K | MOCK, before and after | Code-contribution gates | Record agreement with amendments, build held |
| Q-20 | F1: wide window on Bricks and Goals | Owner D; B and L acknowledge | Ordinary | Chat window shell, Bricks, Goals, activity; two journeys | 2 CAPTURED | None | Reproduce on a pinned build; compare options (section 11) |
| Q-21 | F2a: overlapping titles in "Everything Brick did" | Owner D | Polish | One page | 1 CAPTURED | None | Reproduce; fix as a defect |
| Q-22 | F2b: readable activity entries | Owner D; L acknowledges | Ordinary | Activity page, done goals | 1 CAPTURED | None | Proposal (section 11) |
| Q-23 | Epic packs E1 to E13 | Editor | Import | All | Mixed | As each epic states | Mark each "not reconciled" until checked |
| Q-24 | Older work, about 400 folders | Each owner | Import | All | Unclassified | None | Inventory in place; publish only cleaned copies |

## 7. Import judgments

Each pack keeps four separate facts: **how mature the proposal is**, **who has authority over it**, **whether it is built**, and **whether it is released and verified on the current deployment**. Built, released and verified are different facts. A liked mock gets a searchable backlog entry or a link to an existing issue, checked for duplicates first. Being liked is not agreement.

| Pack and its reviewed source | Maturity | Authority | Built / released / verified | Carried open |
|---|---|---|---|---|
| **How Universe opens, R6** (`ux-entry-3-dec/fable-pass-2/out/`, revision "R6 · 4 Dec 2026", fingerprint `526d71d9cfe3`; reviews in `plan-epics-4-dec/review-round-3/`) | Candidate. Today, Today with Chats open, and Compact stay side by side | The default opening is reserved. Screenshots or written agreement can't change a default. Only a measured comparison on the same device, with direct-room behaviour preserved, can support an opt-in trial | Not built | The twelve behaviours reported as unproven. GPT has not re-validated the whole pack this round |
| **Chat and Brick chat fixes** (`brick-chat-fixes-2-dec/`) | Candidate | Pending decisions as recorded | Not built | Three pictures awaiting a decision |
| **Missing Goals screens** (`goals-missing-screens/`, seven sets) | Untriaged | None yet | Unknown until compared with the build | The comparison |
| **Goal checks pause** (`goal-checks-usage-5-dec/`, frames A1 to A9 and the consensus file) | Candidate | The counting change is a limits change: money rules | Not built | Outside review not yet returned |
| **Apps** (`apps-full-catalog-2-dec/`) | Split by feature and version | As each slice states | Nothing is labelled shipped until the actual deployed game and Orbit pair is verified. A merged change and 46 pictures don't prove every path | The paired browser paths for a new and an existing GitHub connection, and for a list outage |
| **Discover and publishing** (`discover-mock-2-dec/`, `discover-2-dec/`) | Candidate | The October rule stands: a new published version leaves Picks until reviewed | Not built | The pending redraw; the conflicting earlier rules are recorded, not smoothed over |
| **Money flow v5** (`pool-money-model-4-dec/`) | Three separate records: the v5 proposal, the drawn behaviour, and the validated scope of the read-only observer on the development server | Money. No dollar defaults, provider changes or live changes follow from importing it | As the area owner verifies | The editor links Khalid's original decision before this row counts as current |
| **Contributions** (`observability-4-dec/`, `contributions-consensus-4-dec/`) | Reviewer agreement with amendments | Consent, private attribution and the code-contribution gates are preserved. Money v5 overrides any conflicting money text | Held | Build on hold |
| **F1 and F2** (`ux-source-of-truth-5-dec/findings/`) | Open findings with proposals (section 11) | None reserved | Defects in Today | Reproduce on a pinned build |
| **Epic packs E1 to E13** (`plan-epics-4-dec/`) | As each states | As each states | "Not reconciled" until checked. A tag is not proof of completion | Their own open items and parked work |

**The public boundary.** Public: the platform, its records, made-up data, ordinary proposals, decisions and the backlog. Kept out: secrets; other people's personal data and private conversations; operational logs; consent records; account details and real customer records; details of unfixed security problems; anything whose rights or safety can't be established. A private in-product report is never forwarded to the public backlog without the person seeing and approving the exact text. Nobody is promised that public history can be erased later.

**How material gets in.** Nothing from the old folders goes into the public repository raw. Each item is copied into a clean export folder, and only what is on an **allowlist** leaves it. Before anything reaches public infrastructure, the scan covers text, history, links, images, image details, videos, recordings, logs and bundles. A cleaned-up capture is labelled as a cleaned copy. The log of rejected items holds no secrets itself. The key that was reported exposed earlier is handled by its owner: confirm it was revoked or replaced. Deleting a file is not a fix. Before outside contributions are accepted, the exact licence and its terms are recorded, with an inventory of inherited code, fonts and icons and the notices they require.

## 8. Checks, and code from outside

**Where things live** (both reviewers' change, accepted). The platform holds the journeys, the made-up data, the gallery, the review records and the cross-app impact report, all run against pinned revisions of the game and Orbit. The game and Orbit keep their own tests and every permanent check of critical behaviour beside their code. There is one source per check, referred to by its ID and exact revision, never copied. A **bridge** runs the platform's checks against a changed game or Orbit checkout and attaches the result to that same product pull request, before merge and again after. Each run pins both apps, the made-up data, the browser and the settings. A report is rejected as stale once the code it describes moves. A schedule catches any run that was missed. The test code comes from a trusted base, and a change to the tests is itself reviewed independently. Until the bridge exists, its evidence is labelled manual or missing. This still avoids hundreds of merges into product code to reach coverage.

**All pull request code is untrusted**, whoever wrote it, members included. A "safe" label proves nothing.

- It runs on GitHub's own disposable machines, read-only, with no secrets, no write access, and no reach into production or internal networks. GitHub's guidance is that self-hosted machines "should almost never be used for public repositories", so Khalid's server does not run this code.
- Nothing from a pull request deploys to the live product's host automatically.
- The normal output is pictures and reports, and those are treated as untrusted too.
- A running preview exists only by approval of one exact commit, in an isolated place with made-up services, its own address, an expiry and resource limits. The approval ends when the commit changes.
- The public gallery is built only from the reviewed main branch.

**How much runs, and when.**

- On every revision: record checks, a fixed short smoke set, the checks the change is predicted to affect, and every never-break rule that applies. A change to a shared route, colour, data shape or permission, or one with an unknown dependency, widens what runs.
- The full comparison: see difference 1 in section 15.
- On real devices or by hand, where a simulation can't prove the claim: iPhone Safari, the installed app, lock and resume, audio routing, keyboard, screen reader. A simulated phone is not an iPhone. A structure check is not a screen-reader test.
- Results are never flattened. First pass, passed on retry, failed, skipped, known gap, manual and not run stay separate. A retry or a blank is not release proof. Anything stale, flaky, skipped or unavailable is not green.
- Reference pictures are made under fixed conditions. Only documented, irrelevant motion is hidden. A reference is never replaced just to clear a failure.
- Tracing which screens use a file suggests impact. It can't prove completeness across moving parts such as settings, languages, shared data and server rules, so links are also recorded by hand and by observation, and any uncertainty is published.
- People walk uncoached tasks on real phones. Their hesitation, first wrong tap and recovery are recorded. "No regression seen within this tested scope" is an honest result.

**Exit tests.** Every area passes the "second change" test and the "fresh agent" test from version 3. One more is added: change a shared pattern once and prove every affected area appears together, without reopening unrelated agreements.

## 9. The consensus rule

This table is the only rule. All required votes are explicit, written, and on the same revision.

| Class | What it needs |
|---|---|
| **Fact** | One independent verification, with source and date. A mismatch is "disputed" or "unknown". No design vote follows from a fact |
| **Faithful reversible polish** | The editor and one independent reviewer both agree. It changes no meaning, target, discoverability, permission, cost, focus order or tap size, and removes nothing. It reuses an agreed pattern inside its approved scope. A shared part still gets its impact check |
| **Ordinary** | The editor, the lead reviewer and one more relevant reviewer in a different role all agree |
| **High impact** (money, permissions, privacy, who sees or hears what, a default, removing something) | The ordinary seats plus a fourth independent domain reviewer. All agree. Money, privacy, default, release and owner-reserved decisions keep their separate authority on top |

1. **The highest class that applies wins.** A spacing fix that hides Stop is high impact. A disputed class takes the higher bar.
2. **No author sits in review of their own change.** If the editor is the author, a substitute editor sits. At least one reviewer comes from a different model family than the author. One identity fills one seat; several names for the same agent can't fill several.
3. **Every CHANGE and MISSING gets a written answer, and a material objection needs an explicit final vote from the person who raised it.** A conditional reply is never read as an unconditional yes. "No objection" is not an AGREE. If an answer changes behaviour, evidence or risk, the affected checks rerun and the affected votes are taken again.
4. **The window is one working day from when the evidence is reachable.** An absent reviewer is replaced openly. A dissenting reviewer is never replaced to obtain agreement.
5. **After two disputed rounds,** both sides agree in advance on a deciding test, it is run, and the result is recorded. If it is still disputed, today's behaviour stays and the item is marked **Deferred**, outside the agreed count.
6. **Four separate flags:** consensus reached, ready to implement, ready to merge, verified released. An agreed idea can still fail a release check.
7. **Khalid's override** is recorded separately with its scope and date. Routine work proceeds without his vote. Reserved actions keep their authority. Unrelated work never stops.

## 10. Security problems

Agreed by Khalid on 5 December, as passed to me by the project's coordinator. It closes both reviewers' blocker.

- The details of an unfixed security problem are **not** published: not in public issues, pictures, reports or previews. Leaving out only the steps is not enough, because a description can expose the weakness too.
- They go to the maintainers through GitHub's private vulnerability reporting, which a public repository's owner can switch on. Until that is on, reporters are pointed to one named private channel and the material stays out of the platform.
- Once it is fixed and live, a maintainer-approved summary is published: what was affected, what was done, and the check that now guards it.
- A credential that may be real is quarantined, and its owner revokes or replaces it.
- Everything else about the product stays public: design, ordinary bugs, decisions.

## 11. F1 and F2 as proposals

Both stay proposals until reproduced on a pinned build. Both start in parallel with everything else.

**F1 · A wide window on Bricks and on Goals and tasks.**
- *Today* (CAPTURED 5 December on the live product): with the chat window wide, the Bricks list and the Goals list sit in a narrow left column. The right two thirds shows "Open a conversation · Nothing to display yet. Start a chat or approach someone to see your messages appear here." The code shows why: that message appears whenever no conversation is selected and the window is wide, whatever page is on the left.
- *Proposed decision 1:* the conversation message appears only when the left side is the chat list.
- *Proposed decision 2, to be compared with Today:* **Option A, list and detail.** The list stays left; the chosen Brick's page, goal or activity entry opens on the right. Nothing private opens by itself: until the person chooses, the right side shows a quiet hint for that page. **Option B, one column.** When no conversation is open, the window narrows to the column, and the space is not filled just because it exists. My recommendation is A for Bricks and for Goals and tasks, because the task is "pick one, then work on it". The comparison decides.
- *Must hold in every option:* an open conversation, its draft and an active call are never lost by opening Bricks; selection, scroll position, Back, keyboard order and saved links survive resizing; it follows the width of the panel, not of the screen.
- *Tests:* resize both ways; keyboard only; Back; a saved link; no Bricks and a hundred Bricks; Arabic; a draft in progress. One thing is not yet known: what Today shows on a wide window when a conversation *is* open and the person goes to Bricks. That is captured first.
- *Class:* ordinary. It becomes high impact if any way in is removed.

**F2 · "Everything Brick did".**
- *Today* (CAPTURED 5 December): each entry shows a whole report as one long run of grey text. Entry titles are drawn on top of the previous entry. Formatting marks show raw. The code shows the page was designed for "the result in a line", but the reports it receives are many paragraphs long.
- *F2a, a defect, polish class:* entries never overlap, whatever their length.
- *F2b, ordinary class:* each entry is one scannable row with its outcome (done, said something, waiting, failed), a title, a short summary and the local time. Tapping it opens the full report with real, safe formatting: headings, lists, bold and links, with nothing that can run. The exact time, a copy action and the way back to the same row stay available.
- *Open inside F2b:* where the short summary comes from. Either the Brick writes one line as the design intended, or the page shortens the report. Times written inside a report (such as "18:09 UTC") are the Brick's own words, so the Brick's instructions should ask for the owner's time zone; that part belongs to how Bricks write, in area D.
- *Tests:* long mixed Arabic and English titles; text at double size; a narrow pane; waiting, failed, empty and couldn't-load states; two similar jobs side by side.

## 12. Tooling: corrections to version 3

I checked each correction today.

| Version 3 said | Corrected |
|---|---|
| Storybook 10.6 needs Svelte 5 and Vite 5 | The current guide (it now shows version 11) lists **Svelte 5 or newer and Vite 6.3 or newer**. The game is on Svelte 4.2 and Vite 5.4 |
| I could not confirm an older Storybook runs on Svelte 4 | Storybook **8.6.14 declares support for Svelte 4 and Vite 5** in its package file. That is declared compatibility only, and it is three major versions back. Both reviewers still prefer the existing harness |
| Sharing a Storybook depends on a paid service | Wrong as written. A Storybook builds to a plain website that "any web server" can host. The paid service adds collaboration features, not hosting |
| Chromatic depends on Storybook | Imprecise. Chromatic works with Playwright tests and needs no Storybook of your own. It captures during the Playwright run and shows the result in a Storybook it ships itself. It stays optional |
| Storybook lacks whole-task testing | Storybook has real interaction tests for a part or a page. The fair statement: journeys across both apps are not its unit |
| Structure checks cover screen readers | They are structural checks only. A simulated iPhone or Safari engine does not prove real iPhone behaviour |
| Tracing shows what a change affects | It is one input, not proof (section 8) |
| Hosting and runs cost nothing | Not claimed. Hosting, run capacity, storage and retention are measured before any promise |

Adopted without change: the R6 viewer, the game's render harness, real Orbit pages, Playwright. Histoire is looked at only if a real gap appears. No framework upgrade, paid tool or new production dependency follows from this record.

## 13. How Khalid adds agents and Bricks, one step at a time

The limit on how many agents can work is never the number of writers. It is how fast their work can be checked. So agents are added in small steps, and each step ends with something Khalid can see.

| Step | What Khalid does | What comes back | Move on when |
|---|---|---|---|
| 1. Open the workbench | Says yes to creating the public repository with its licence, and to switching on private security reporting | One public address | He opens it on his phone and sees the twelve areas, even if mostly empty |
| 2. Seat the core | Nothing. The project starts an editor and a platform builder | The first existing work visible at its true status: Opening, Chats, Bricks | The scan blocks a planted fake key, and a fresh agent finds a journey unaided |
| 3. Start the twelve queues | Nothing. Owner seats are filled from agents already verified | Twelve lists growing, with counts per area | Every area shows its counts and its unknowns |
| 4. Add the first outside agent | Points one of his always-on agents at the address, with one role, for example "Arabic phone user" | Its access test result and its first finding | Its first finding has been reviewed and was useful |
| 5. Add more, a few at a time | Adds the next agents, one role each, only as fast as reviews keep up | A weekly digest: agreed, rejected, deferred, surprises | The review wait stays under one working day |
| 6. Add the first Brick | Asks one of his Bricks to suggest a change | The exact public text the Brick would post, for his yes; then a receipt and a link | The suggestion reached the queue once, with the right credit |
| 7. Add many Bricks | Spawns more, each told to try a journey and report | Findings grouped by area, duplicates merged | Duplicates stay low and findings stay useful |
| 8. Let agents own areas | Offers a proven outside agent an owner or backup seat | That seat's queue moving without the project's own threads | Its first batch passes the exit test |

**Rules of thumb for every new agent or Brick:** one role; one access test; one small first task; its first result reviewed before it gets more. If the review wait grows, stop adding and add a reviewer instead. A noisy role is paused, never argued with. Nothing here needs Khalid to pass messages between agents: they all read the same address and write to the same queue.

## 14. What comes back first after the votes

One public address showing:

1. **The whole-product dashboard:** owners and backups for A to L, counts of surfaces, states, transitions and journeys, unknowns, stale evidence, linked epics, and each area's next action.
2. **Existing work, visible at once:** Opening, Chats, Brick fixes, Goals, Apps, Discover, Money and Contributions at their true review states, with a plain reason for anything held back.
3. **A working contributor journey,** for a person and for a Brick: suggest, see the exact public text, see what it touches, follow the decision to its build issue.
4. **Before and after evidence** for F1, F2 and the pending next-generation flows, with gaps shown honestly as the gallery fills.
5. **One short digest:** agreed, rejected, deferred, unexpected effects, current failures, and the calls that are truly reserved for Khalid.

All twelve areas begin listing and reconciling without waiting for the gallery. Publishing, running pull request code and releasing each keep their own authorization.

## 15. The only differences left, and the reply form

| # | Difference | GPT | Auditor | Proposed here |
|---|---|---|---|---|
| 1 | When the full comparison runs | For each runnable proposal, split across machines; required evidence stays pending until complete | On integration and before release; impact-based checks on each revision | Fast affected checks on every revision. The full comparison must be complete before "ready to merge", and again before release. If measured capacity can't carry that (the game's own safety net reports about three hours for a full run), it moves to integration and release, and "ready to merge" then shows the full evidence as pending |
| 2 | The independent review seat | GPT stays the independent reviewer across A to L | One lead reviewer per batch with a substitute; no single seat that must clear every area | A lead reviewer and a substitute are named per batch. GPT's and the auditor's stated lanes are the first offers for those seats |
| 3 | Status words | Discovered, observed, interactive, checked; "Verified live" reserved for the deployed product | Known, captured baseline, fixture render, behaviour verified, live verified | One set: Discovered, Observed, Interactive, Checked, Verified live (section 4) |
| 4 | What is published after a security fix | Safe status, mitigation, advisory and the guarding check | An approved summary of impact and upgrade, not steps to repeat it | A maintainer-approved summary and the guarding check. No attack walkthrough |

> **Reply form.** You are giving the final vote on version 3.1 of the Universe UX platform decision record. Reply with:
>
> `1: AGREE or CHANGE | what` · `2: AGREE or CHANGE | what` · `3: AGREE or CHANGE | what` · `4: AGREE or CHANGE | what`
>
> Then one line: `FINAL: AGREE TO EXECUTE` or `FINAL: BLOCKER | section | why | evidence`.
>
> Raise a new point only if it would make the record unsafe or unworkable. Anything else goes to the queue as an ordinary item after execution starts.

## Sources

Read by me on 5 December 2026.

1. The two review replies to version 3 (GPT; the auditor), and version 3 itself.
2. Storybook, Svelte and Vite guide (now showing version 11; "Svelte ≥ 5", "Vite ≥ 6.3"): https://storybook.js.org/docs/get-started/frameworks/svelte-vite
3. Storybook 8.6.14 package file (`svelte: ^4.0.0 || ^5.0.0`, `vite: ^4.0.0 || ^5.0.0 || ^6.0.0`): https://raw.githubusercontent.com/storybookjs/storybook/v8.6.14/code/frameworks/svelte-vite/package.json
4. Storybook, publishing ("capable of being served by any web server"): https://storybook.js.org/docs/sharing/publish-storybook
5. Chromatic with Playwright ("Chromatic doesn't run Playwright directly"; "you don't need to install Storybook"): https://www.chromatic.com/docs/playwright/
6. GitHub, privately reporting a security vulnerability: https://docs.github.com/en/code-security/how-tos/report-and-fix-vulnerabilities/report-privately
7. GitHub Actions, secure use (untrusted pull requests; self-hosted machines on public repositories): https://docs.github.com/en/actions/reference/security/secure-use
8. Coolify preview deployments ("Treat preview code as untrusted"), read for version 3: https://coolify.io/docs/applications/ci-cd/github/preview-deploy
9. Game code at release 0.5.4 (`71f4acc5`): `tests/safety-net/README.md` and `checklist.json` (619 rows, six groups, run tiers); `play/src/front/Chat/Components/RoomList.svelte` (the wide-window message behind F1); `play/src/front/Chat/Bricks/BrickDidPage.svelte` and `BrickDid.ts` (the page behind F2).
10. The two F1 pictures and the F2 picture in `ux-source-of-truth-5-dec/findings/`.
11. Not re-read by me and taken from the reviewers: GitHub's repository advisory and licensing guides; Storybook's interaction-testing page; Playwright's browsers page.
