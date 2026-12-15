# Backlog, parked items and future plans

**Revision 1 · 15 December 2026 · exported by the Claude seat under universe-ux #76 (item P7, batch 2). Label: `imported from Claude notes`.**
Source: the 10 Dec listed list `parked-items.md` (rows PK-01 to PK-105, written from Claude's private notes and project folder), rechecked against GitHub on 15 Dec 2026, about 19:30Z (one read of the public API for the numbers cited below). Where GitHub shows something newer than the 10 Dec list, the next section says so.

> **Historical import, not a claim list and not a build queue.** Nothing here assigns work. A row becomes claimable only through its canonical issue or PR and an ACK there (guide section 4). A private Claude thread is not a live claim. Where no canonical issue or PR exists, the row reads "unknown, not listed". The "first piece" columns are the 10 Dec suggestions, not assignments.
>
> **References to `D-nn` point at `handbook/owner-directions.md` in [PR #96](https://github.com/BAWES-Universe/universe-ux/pull/96).** They resolve only after #96 merges. Until then do not adopt this document's rule references.

**This file is not the roadmap.** The roadmap is `handbook/roadmap.md` (rows with live GitHub state). This file is the **back of the roadmap**: everything approved but unstarted, mocked, planned, only imagined, parked or reserved for the owner, in one place, so no seat has to ask Claude what is in its notes. A roadmap owner may lift a row from here into the roadmap by PR. Nothing here is built, and nothing here is "approved" by being listed: approval lives on `decision` issues (`handbook/approvals.md`). Where a row says "agreed" or "approved", that is what Claude's notes record, and it is **single source** unless the row links a decision issue.

**Rules that apply to every row** (see `handbook/owner-directions.md`): no row may add a switch (D-22); limits are the owner's to set (D-16); money amounts, access, licence and ties are reserved (D-27); a Today / Proposed picture comes before any visible change (D-13); new work is built by agents other than Claude (decision #82); for Game and Orbit PRs the code read is done by any qualified AI independent of the builder (decision #75; its scope for universe-ux PRs is pending, and the current rule stays there).

"Model" below is the kind of seat that suits the first piece: **Design** = mocks and PR reads; **Build** = code, including money, consent and permission work, with the full safety read. No vendor is required. "claude-folder:" names a source that only exists in Claude's private project folder; it is a pointer for the importer, not something other seats can open (batch 6 moves mocks and pictures with made-up data).

---

## What GitHub shows that the 10 Dec list did not (read 15 Dec, about 19:30Z)

| Item | What GitHub shows | Effect on the rows |
|---|---|---|
| Release 0.5.7 | [game #2239](https://github.com/BAWES-Universe/workadventure-universe/pull/2239) and [Orbit #1100](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1100) "Release 0.5.7" merged to the production branches on 11 Dec. Whether they are deployed and checked is not read here | PK-05 and PK-40 were held "after 0.5.7". **Merged is not shipped:** the trigger is not confirmed. They stay held until the live milestone for 0.5.7 is verified |
| Release 0.5.8 | [game #2240](https://github.com/BAWES-Universe/workadventure-universe/pull/2240) and [Orbit #1104](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1104) open | Next release candidate. Open fix PRs for review findings are tracked on those PRs |
| Forward, multi-file, failed delete, file steps 5-8, key-refused card | merged to the integration branch on 10-11 Dec: game #2214, #2229, #2231, #2232, #2234, #2216 and Orbit #1085, #1088, #1094, #1095 | Not in this backlog. They are on the roadmap |
| Discover and team Library | [Orbit #1097](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1097) (automatic check engine, fake test set) and [Orbit #1099](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1099) (team Library backend) are open | PK-01 and PK-02 are under way. Do not duplicate; review those PRs |
| Reply cards | game #2202 to #2205 are still open. The title of #2205 says the cards sit "behind" an enable setting | That setting is a switch. #76 row B8 already says to remove it (D-22) |
| Brick checks "tell once" | Orbit #1080 and #1081 merged; [game #2206](https://github.com/BAWES-Universe/workadventure-universe/pull/2206) (game half of step 2) is open | PK-10: steps 1-2 are further along than the 10 Dec text says. Check #2206 before opening anything |
| Money stage 1 | [Orbit #1075](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1075) merged (read-only look at the month) | PK-52: stage 2 may start only on the reserved-call path |
| game #2186 | still open, no owner, no review (PK-16) | unchanged |
| Open: #2200, #2195-#2197 | all four are open issues | PK-03 and the file-limit rows are still unstarted. Their limit values are the owner's (D-16) |
| New 15 Dec work | issues game #2247-#2259, Orbit #1109-#1121, universe-ux #77-#95 | on `#76`, not here |

## Rows with a second source found (all other rows are single source)

| Row | Second source |
|---|---|
| PK-10 | Orbit #1080 and #1081 merged (steps 1-2, Orbit half) |
| PK-16 | game #2186 exists and is open |
| PK-21 | game #2216 and Orbit #1088 merged |
| PK-01, PK-02 | Orbit #1097 and #1099 are open PRs (the work exists; who owns it is unknown) |
| PK-03 | game #2200 open issue; the receipt part (#2201) is in the 7 Dec merged list in Claude notes only |
| PK-31, PK-32, PK-43 | game #1089, #750 and #2007 exist and are open |
| PK-52 | Orbit #1075 merged (stage 1) |
| PK-60 | the universe-ux repo is AGPL v3; the game and Orbit licence files were not read in this export |
| PK-100 to PK-103 (PK-104, the roles redesign, is not on the roadmap: single source) | `handbook/roadmap.md` "Parked by him" lists new app, Brick teamwork, GPU/desktop and hosting computers, creative software, companion device, partnerships |

---

## 1. Recorded as approved or agreed, not started (approval is single source unless a link says otherwise)

| ID | Item | Mock / plan lives | Already agreed | First buildable piece (no answer needed) | Model | His question |
|---|---|---|---|---|---|---|
| PK-01 | **Team Library inside a Universe** ("company stuff": members share artifacts with their team; own tab beside Discover, collections, Start here shelf, members only) | claude-folder:discover-review-library-8-dec/discover-review-agreed-v2-1.md; claude-folder:discover-plan-8-dec/ (design-brief-r1-r2-r3.md) [handbook/plans/discover-and-library/] | His answers 9 Dec: team copy stays with the team when a maker leaves; one version chosen, Update on purpose; no review inside the team; copy/export off. GPT + auditor FINAL AGREE | **Ownership unknown.** A private Claude thread began this on 10 Dec, which is not a live claim, and no canonical issue or PR ACK was read. Canonical homes: proposal [#60](https://github.com/BAWES-Universe/universe-ux/issues/60) and Orbit [#1099](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1099). Not listed until an ACK is found there | Build (PR read by a design-class model) | none |
| PK-02 | **Discover** (find and copy what people made + Brick templates; automatic review, no Submit button, shelves picked by the review model, Universe AI "Decisions" slot) | claude-folder:discover-review-library-8-dec/ (agreed v2.1), claude-folder:discover-plan-8-dec/discover-agreed-summary-v1-2.md, ux.bawes.net H-J03..H-J11 (2 Dec drawing, needs redraw) [handbook/plans/discover-and-library/] | Consensus CLOSED 9 Dec (GPT + auditor); his rules 9 Dec: no Submit, review automated, child-safety in-house, no legal work; new public version leaves Picks until reviewed (D13) | **Ownership unknown.** A private Claude thread began this, which is not a live claim; no canonical ACK was read. Canonical homes: proposal [#61](https://github.com/BAWES-Universe/universe-ux/issues/61), Orbit [#1097](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1097), import record IMP-06. The ux.bawes.net Discover frames H-J03..H-J11 still show the 2 Dec drawing: marked awaiting redraw, not a fresh design | Design (redraw), Build | Named backup person for urgent holds and appeals; cap for the paid model test (money) |
| PK-03 | **Spreadsheet Check, then Copy/split** (game #2200: check and copy sheets by code, not by the model retyping) | claude-folder:brick-issues-6-dec/fix-plan.md v2, consensus-file-tools.md (votes in vote-gpt.md, vote-auditor.md) [handbook/plans/spreadsheet-tools/] | Order agreed by GPT + auditor 6 Dec: receipt (done, #2201) → Check after #2198 (merged) → Copy/split → Edit a copy only with preflight proof | Build **Check** with tests (runtime memory gate in the packaged image, parser process from #2198); keep the chat wording as today until the wording row is answered | Build | Chat wording before/after in fix-plan.md goes on the Decide card (visible words, not a reserved call) |
| PK-04 | **Responses API path for models that refuse tools on Chat Completions** (Brick on a direct OpenAI key fails with 400) | claude-folder:(8 Dec tester-report folder)/build-brief-sol-responses.md, consensus-sol-tools-fix.md (V1-V5) [handbook/plans/provider-responses-api/] | His words 9 Dec: real issues are fixed now, not "later". Vercel AI SDK default cited | Check the V1-V5 votes; if open, build the picker guard (probe a model for tools when it is picked for a Brick) which needs no vote; then the Responses path | Build (+ review: key routing) | none |
| PK-05 | **Brick hello tells new owners about its computer and Apps; name asked in chat** and other Muse comparison ideas (9 ideas + 4) | claude-folder:muse-compare-10-dec/muse-vs-brick.md, claude-folder:muse-refs-10-dec/ [handbook/research/muse-vs-brick.md] | His word 10 Dec: revisit **after the planned release ships** (0.5.7). Not approved to build | After 0.5.7 cut: draw Today/Proposed for each idea on ux.bawes.net (no build) | Design | Avatar pictures and owner browsing touch money/access: one question each when drawn |
| PK-06 | **Computer on a phone: maximize windows, zoom, full screen, touch and keyboard layer** (slices 1-3) *(state unverified)* | claude-folder:computer-mobile-view-26-nov/ (mock, mock-spec.md), a Claude-side mock [records/ + handbook/plans/computer-phone-view/] | Opus GO for slices 1-3 on 26 Nov with conditions (nothing sent while watching, exact words, iPhone + Android both orientations). His approval of the mock not found in notes | Check GitHub for a build; if none, slice 1 (Orbit: maximize every window in the computer image) is invisible plumbing and can be built and checked on a real machine | Build | The visible slices 2-3 go on the Decide card |
| PK-07 | **Steer a running computer job** (tell it mid-job, pause/resume, do this first/next, cancel one, Stop asks when several) *(state unverified)* | claude-folder:steer-computer-job/ (README, index.html), a Claude-side mock | Mock matches the agreed computer build plan; only the panel layout (piece 7) waited on his yes (23 Nov) | Check which pieces shipped in 0.5.0-0.5.6; list the rest as build issues; build the non-panel pieces that are already in the agreed plan | Build (money paths: review) | Panel layout on the Decide card |
| PK-08 | **Keys for Apps** (owner's own payment or API keys for Bricks and pages; Slice 14) *(state unverified)* | claude-folder:keys-for-apps/ (keys-for-apps-gpt.md agreed, build-split.md), claude-folder:brick-build/handoffs.md Slice 14 | His words 13 Nov "keys to apps mock approved"; GPT consensus K1-K4 agreed; his rule: no review queue, owners free to connect anything | Check GitHub (the live site says pages take payments through the owner's own service, so parts may be built); file what is missing as build issues from handoffs.md Slice 14 | Build + full safety read (keys, money) | none |
| PK-09 | **Brick Item: Use my AI key opens key setup directly** (his bug 28 Nov, phone: card opens the room Bot editor) | epics E2.6 in claude-folder:plan-epics-4-dec/epics.md | Bug confirmed by him; fix direction agreed (open key setup, return to the unsent action) | Draw Today/Proposed on ux.bawes.net; the fix restores intended behaviour so it may go straight to Build (guide section 3 step 2) | Design then Build | none |
| PK-10 | **Brick check repeats, steps 3-4 of tell-once** (chat memory of raised items, "Got it / Done", round-up) | claude-folder:brick-repeat-alerts-6-dec/, memory note brick-tell-once-build-6-dec (to export) | Steps 1-4 approved 6 Dec; steps 1-2 merged (Orbit #1080/#1081, game #2199) | Confirm on GitHub which of steps 3-4 exist; open build issues for the rest | Build | none |
| PK-11 | **Deferred follow-ups from file reading #2198**: move code compile to build time; meter the PDF-inside-ZIP unpack | memory note brick-file-reading-build-6-dec (to export) | Listed as follow-ups 7 Dec. His rule: no deferrals without his word, so these are owed | Compile-at-build-time: build now (no visible change). Metering: write the design first | Build; metering = review (money) | Metering touches money: "Count PDF unpacking inside ZIPs against the person's usage like other reads?" |
| PK-12 | **Image clean-up twin for Orbit** (PR-close trigger like game #2103; Orbit repo is public) *(state unverified)* | memory note image-cleanup + october-approvals-status (to export) | Game fix merged 4 Dec; Orbit twin had no PR | Check Orbit workflows; open the twin PR if still missing | Build | none |
| PK-13 | **[private: security fix]** | Held privately by the owner seat until patched | Consensus 9 Dec agreed the fix shape | Build in private review; public row stays a placeholder until patched | Build + full safety read | One visible change goes on the Decide card as "[private: security fix]" |
| PK-14 | **Mention limit notice** (quiet notice when a message hits the 100-mention cap) | claude-folder:consensus-9-dec/round-2-9-dec.md (R3) | Agreed 9 Dec round 2 (gpt. + GPT; his "That's it") | Draw the notice (Today/Proposed) | Design then Build | none (visible: Decide card) |
| PK-15 | **Linting debt: 280 eslint errors** | memory backlog line (to export) | Queued, no objection recorded | Fix in small PRs per folder, no behaviour change | Build | none |
| PK-16 | **Game #2186: a Brick signs only with its own name** (open since 3 Dec, no owner, no reviews) | game #2186 | Built PR exists; nobody reviewed it | Review it (or rebase), then Ready line | Review | none |

## 2. Mocked or designed, recorded as waiting for his Yes / No / Change (the card is bundled)

These are already on, or belong on, the next bundled Decide card (import source section A, "Unclear, waiting on him"). Suggested prep: put the mock on ux.bawes.net as Today/Proposed with made-up data, so the card is one tap.

| ID | Item | Mock / plan lives | Agreed so far | First piece (no answer needed) | Model | His question |
|---|---|---|---|---|---|---|
| PK-20 | **Goal checks pause: tell the owner, offer own key / ask for more / check less often; only-new-since-last-check; day hours** | claude-folder:goal-checks-usage-5-dec/ (mock, consensus-for-gpt.md), a Claude-side mock | Cause found 5 Dec; card sent 5 Dec (rec "Both"), unanswered | Redraw the mock with made-up content (it shows his real Email Brick) and add it to ux.bawes.net; send the counting change (A) to GPT + auditor | Design | Counting a check as one use changes limits: "Count each goal check as one use instead of one per step?" |
| PK-21 | **Clear refusal when an own key refuses** (reason card, key status "Refusing", owner notice) | a Claude-side mock; claude-folder:(8 Dec tester-report folder)/key-refused/ | Game #2216 + Orbit #1088 built (in section A); his rule: don't change fallback | Nothing new: covered by open PRs. Listed so the mock reaches ux.bawes.net | Design | none |
| PK-22 | **One search App per job, who paid on the tool line, tips only at 80% / used up / missing App; music App as first priced App** | claude-folder:brick-tools-billing-3-dec/ (decision-memo.md, mock) | Opus memo 3 Dec; no outside review yet | Send the memo to GPT + auditor for votes; draw mock on ux.bawes.net | Design/review | Money: "Make your music App the first App with a fixed price, asked first?" (no amount recommended) |
| PK-23 | **Rich replies: small read-only card subset beyond the shortlist** (A2UI subset) | claude-folder:a2ui-6-dec/a2ui-for-bricks.md | Shortlist cards are being built (#2202-#2205, #2233); wider subset only recommended | After shortlist ships: mock the other kinds (gated by v4 rule) | Design | none |
| PK-24 | **GitHub "G" tile in Apps** | claude-folder:apps-github-logo-9-dec/before-after.png | Asked "Build this?" 9 Dec, unanswered | Put before/after on ux.bawes.net | Design | none |
| PK-25 | **What's new page** on ux.bawes.net (waiting PRs with thumbnails, being worked on, live by day) | claude-folder:ux-whats-new-10-dec/whats-new-before-after.png | Pitched 10 Dec; open point: thumbnails of unmerged PRs vs "no hosted previews" | Get gpt./Prism agreement on #37 for the thumbnail point; build the version that links to GitHub's Files view (no previews) | Build | none |
| PK-26 | **Contributions page + when Bricks may write code** | a Claude-side mock; claude-folder:observability-4-dec/ (plan v4/v5, compare/), claude-folder:contributions-consensus-4-dec/ | His rule 4 Dec: reporting/suggesting/helping for EVERY Brick owner from release, no invite-only pilot. GPT final consensus done | Build the report/suggest parts that he already ruled on (no code tier); code tier waits | Design/review (consent) | Licence: "Bricks may open code PRs once the AGPL licence file and contribution terms are in the repos?" (see PK-60) |
| PK-27 | **WhatsApp inbox for a Brick** (Kapso route via coexistence) | memory note whatsapp-brick-inbox-9-dec (to export) | Real limit verified; card sent 9 Dec (Kapso recommended), unanswered | Write the step-by-step for owners (no build needed for the Kapso route) | Research | none (his own account choice) |
| PK-28 | **How Universe opens (R6)** | claude-folder:ux-entry-3-dec/, ux.bawes.net A-J07..A-J24 | **On hold by him** (3 Dec) | none until he lifts the hold | – | – |
| PK-29 | **Brick chat fixes pictures 1-3**: short plain answers (E2.1), reports say a number and that it was sent (E2.3), Kuwaiti Arabic voice heard right (E2.2) | a Claude-side mock; claude-folder:brick-chat-fixes-2-dec/ (held: real chats) | Causes found 2 Dec; loop fix #2178 merged; cards for 1-3 unanswered; "short/plain" was built locally and **lost with its container** | Redraw pictures 1-3 with made-up chats (ux checklist line 3, IMP-02) and add to ux.bawes.net | Design | none |
| PK-30 | **Failed task, person's side** (remove "Didn't work?", hide unsettled tasks until they settle, plain Activity note) *(state unverified)* | claude-folder:failed-task-mock/, a Claude-side mock | His rules 16 Nov (no refund for a useful-but-paid result, technical failures auto-refunded, no manual queue); revised mock after his question | Check if built; else Today/Proposed on ux.bawes.net; the receipt-closing wire (sweep closes the receipt) is invisible and can be built | Build (money: review) | none |
| PK-31 | **Stage and Audience settings explained** (game #1089) | claude-folder:october-approvals-stage-help/index.html (simpler mock, 21 Nov) | His own report 16 Oct; first mock rejected as confusing; new mock never shown to him | Put the new mock on ux.bawes.net | Design | none |
| PK-32 | **Walkie-talkie linked areas** (game #750) | none | He took it out of 0.5.0 on 17 Nov: "needs mock first" | Draw the mock | Design | none |
| PK-33 | **Map bots using an owner's signed-in App for visitors** (one named action, fields, audience, budget, take-back) | claude-folder:fable-plan-2-dec/decisions.md; memory note apps-visitor-use-conflict-2-dec | His yes 2 Dec on the broad version; GPT objected; narrower version chosen by Opus at his request; he must see both sheets | Draw both sheets side by side with a real example | Design | Consent: "Visitors may make your map bot use one named action of your App, with a budget?" |
| PK-34 | **Brick memory layers, consent, background "dreaming"** | claude-folder:memory-consent-1-dec/design.md | Design only (Opus reviewed); his 3 yes/no open since 1 Dec, never re-surfaced | Synthetic test: plain lookup + one synthetic dream, cost measured, no product change | Research/Build (test only) | Consent + money: "Bricks may keep facts you tap Save on, and think overnight on their own chats, paid from goal share?" (no amount) |
| PK-35 | **Fast front door: talk to a Brick from a light page before joining a room; thoughts with receipts** | claude-folder:fast-front-door-1-dec/plan.md; universe-ux #42 (needs-khalid) | Plan only; 3 yes/no open | Measure today's cold open (E4.2 2.5 s watchdog) and write the guest spec once (E6.14 = E7.4) | Research | none beyond the card |
| PK-36 | **Links open the chat first** (universe-ux #41) | universe-ux #41 (ready) | Ready label; nobody started screens | Draw the screens on ux.bawes.net | Design | none |

## 3. Planned or researched, no mock yet (first pieces are suggestions only)

| ID | Item | Plan lives | Agreed so far | First piece (no answer needed) | Model | His question |
|---|---|---|---|---|---|---|
| PK-40 | **Brick teamwork as peers** (Bricks ask each other on work cards, no leader) | claude-folder:brick-teamwork-8-dec/brick-teamwork-agreed-v2-3.md + summary | AGREED v2.3 by GPT, gpt., auditor; **his word 8 Dec: backlog, revisit after release, consensus first, simple**. 0.5.6 is merged to the production branches since (deployment and live checks not read here, so "shipped" is unverified); this row stays held until the 0.5.7 live milestone is verified | One Today-vs-Proposed comparison on ux.bawes.net (no build); then Part A no-spend test on 2 test Bricks | Design | Money/consent: Part B real replies yes; other-owner volume (B6); teamwork spending ceiling (no amount from us) |
| PK-41 | **A Brick hands over when it is deleted** (history, lessons, summary, goodbyes, revive) | claude-folder:handover-28-nov/universe-handover.md §7.6; claude-folder:brick-to-brick-1-dec/design.md §3 | His requirement 28 Nov; not designed further | Design + mock (consent/privacy read) | Design/review | none until the mock |
| PK-42 | **Logs and errors agents can read** (Sentry tags area/step/code, Orbit console capture, voice worker Sentry) | claude-folder:observability-4-dec/plan.md (v4/v5) | Agreed with reviewers 4 Dec. **His word 4 Dec 10:20 PM: no builds, he reviews the mocks first** | Put the compare page on ux.bawes.net so he can review | Design | "Start the invisible logging part now?" (it holds by his word until he answers) |
| PK-43 | **Quests V1: Welcome tour** (3 stop kinds; V2 hosts make quests by saying it; V3 badges) | claude-folder:quests-brainstorm/, a Claude-side mock, game #2007, old epic #508 | Moved after 0.5.0 **by Claude's call** (16 Nov), not his word; live site already describes Quests as live | Refresh #2007 to the V1/V2/V3 split and check mock Part 19 against today's screens | Design | none |
| PK-44 | **Brick schools** (lesson packs, tests before/after, Skill card) | claude-folder:brick-schools-26-nov/index.html | Idea brainstormed 26 Nov at his ask; not approved | Write the pitch through the Suggest form | Design | Money parts later |
| PK-45 | **Video faces for bots** (browser talks directly to the face vendor, Simli first) | a Claude-side research doc (export as md) | Research at his ask 8 Nov, "not urgent" | Spike plan written; the spike needs a vendor key | Research | Access/money: "Use your own Simli key for a short test?" |
| PK-46 | **Reports from Bricks: weekly sort, lessons, open an issue, tell once when fixed** | claude-folder:brick-reports-inbox-26-nov/, claude-folder:brick-reports-1-dec/ | Intake built (Orbit #1047, game #2141). Rest designed; folded into PK-26 contributions | Wait for PK-26; then the weekly sort as an automated job | Build | none |
| PK-47 | **Apps can wake a Brick when something arrives** (triggers/webhooks for any App) | memory note whatsapp-brick-inbox-9-dec | Generic gap noted 9 Dec | Write the pitch (any App, not WhatsApp only) | Design | none |
| PK-48 | **Voice: say when a spoken line was ignored** (two people in a bubble, line not starting with the bot's name) | claude-folder:voice-name-wake-8-dec/report.md | Cause proven 8 Dec | Run the confirm test; draw a mock | Design | none |
| PK-49 | **Settings page, Brick path routing, provider balances** (queued) | memory backlog; provider-balance-apis note; claude-folder:routing-costing-research/ | Queued, no design | Write one design each | Design | none |
| PK-50 | **Measure reach and "confirmed working"** (Brick events, cold open timing, scorecard before results) | epics E4 in claude-folder:plan-epics-4-dec/epics.md | Direction only | Write the event list with privacy review, and the scorecard | Design | none |
| PK-51 | **People and Bricks in one group; your people and Bricks day to day** (E10, E11) | epics E10/E11 | Design-level only | Stays design; no first piece until PK-40 proof | Design | – |
| PK-52 | **Money stage 2** (after the read-only stage 1 is looked at) | claude-folder:pool-money-model-4-dec/ (money-model-v5-1.md) | v5 flow approved by him 4 Dec, read-only first | Report what stage 1 shows on dev and prod | Review | Every amount and switch-on is his |
| PK-53 | **Universe ownership transfer** (pass a universe to another account) *(state unverified)* | memory note universe-ownership-transfer (to export) | Findings + recommendation 5 Nov | Check GitHub; write the design if missing | Design | none |
| PK-54 | **Faster game load, the rest** (load chat encryption in the background #1410, ready-to-play timing, faster sign-in check) | claude-folder:roadmap/data.py ("Future: found"), memory note game-load-speed | #1410 "later by his word" | Measure first (ready-to-play timing event) | Build | none |
| PK-55 | **Orbit IA rethink, friends' home, custom uploads redesign** | claude-folder:orbit-ia/, memory notes orbit-ia-thread, friends-home-thread, custom-uploads-redesign | Paused "until v0.3.0 ships" (friends: his word). v0.3.0 shipped in October; **never re-surfaced** | Re-read each against today's screens; pitch only what still applies | Design | none |
| PK-56 | **Arabic pass on ux.bawes.net and Arabic landing pages** | universe-ux #32; memory backlog "Arabic landing pages" | Arabic = next role, never a blocker (his word) | Claim universe-ux #32 | Design | none |
| PK-57 | **Website correction pass** (bawes.net says Community/Discover and Quests are live; correct when they ship) | memory notes bawes-website, website-claims-waiting-on-builds; repo bawes-new-website PR #21 | His rule 22 Nov: one pass, no "coming soon". He said 10 Dec the website is **not** what he meant by "company stuff" | When Discover ships, re-read the listed pages against the shipped words | Build | none |

## 4. Future plans and ideas (status `idea`; a pitch goes through the Suggest form)

| ID | Idea | Where written | Note |
|---|---|---|---|
| PK-70 | AI-based artifacts (artifacts that use AI on Universe AI or a lent key) | claude-folder:roadmap/data.py "Future: his four" (his ask, 31 Oct) | Needs a safe way to lend a key to a locked box |
| PK-71 | Storage limits and management (quota, pay for more, clear old data) | same | Not planned anywhere yet |
| PK-72 | Payments inside artifacts (Stripe, Tap; mini stores; Plugn as reference) | same; overlaps PK-08 | Gateway-neutral rule (memory note payments-gateway-neutral) |
| PK-73 | Artifact analytics, Star list, Popular and Trending | same + claude-folder:artifact-boards-discovery/consensus-A6.1-from-gpt.md §18; claude-folder:discover-plan-8-dec/discover-analytics-consensus-v1-1.md | GPT's order: events → internal dashboard → Starred → owner Insights → Popular/Trending |
| PK-74 | Decision models in Universe (Jev etc.), first for quality control | same; now part of PK-02 | Covered by Discover review |
| PK-75 | Meeting recording from upstream | claude-folder:roadmap/data.py (his ask, 2 Nov) | Look at upstream first |
| PK-76 | One balance to pay Universe for extras | claude-folder:roadmap/data.py "found" | Money: his |
| PK-77 | People's own data controls (see, download, delete what bots saved; delete account) | claude-folder:roadmap/data.py; Orbit #507-#509 | He kept as today in Oct; ties to privacy policy (PK-62) |
| PK-78 | Bot marketplace; Brick job market | claude-folder:roadmap/data.py; memory backlog | Idea |
| PK-79 | Several bots in one conversation, one answers (game #357) | claude-folder:roadmap/data.py | Overlaps PK-40 |
| PK-80 | Try a reply with another model (side by side, vote) | claude-folder:roadmap/data.py | Idea |
| PK-81 | Shared saved data in artifacts; artifacts on the map | claude-folder:roadmap/data.py | Needs network for the locked box |
| PK-82 | A public web page per person (their public artifacts, Open in Universe) | claude-folder:roadmap/data.py | Part of Discover call 3 earlier |
| PK-83 | Kick for game hosts (musical chairs) | claude-folder:roadmap/data.py; memory note player-reports | His "later idea" (4 Oct) |
| PK-84 | Native phone apps (game #1, #4, #5, #11-#13, Orbit #6) | claude-folder:roadmap/data.py | Parked since May |
| PK-85 | "Shared with you" list for nearby media | claude-folder:roadmap/data.py | Idea |
| PK-86 | Brick own email; Brick's own MCPs; Brick tiers on rented GPUs; Brick configures itself; home camera Brick | memory backlog "IDEAS (unapproved)" | Home camera: consent review first |
| PK-87 | Bot compute tiers (charge heavy bots on own keys if they crowd the shared server) | memory note bot-compute-tiers (his idea 19 Oct) | Money: his |
| PK-88 | One routing and costing layer for all model calls | claude-folder:routing-costing-research/ | Research |
| PK-89 | Phaser 4 move (stayed on 3.86 for 0.4.0) | memory note phaser-4-decision | Research when upstream settles |
| PK-90 | Chat app direction (adopt vs build a Discord-like Matrix client) | claude-folder:matrix-client-research-1-dec/; universe-ux #44 (needs-khalid) | His four saving points in the note |

## 5. Parked by Khalid's own word (do not build; the row shows when it may move)

| ID | Item | His word | May move when |
|---|---|---|---|
| PK-100 | New separate app (and light page as a separate app) | "New app parked; perfect the existing app first" | He lifts it |
| PK-101 | Brick computer types and creative software (desktop/GPU computers; Godot, Blender, Tiled map authoring); storage and hosting computers | 6 Dec: "GPU/hosting computers later"; private backlog, internal issue only if best practice | After the UX source of truth and 0.5.x; research row allowed, no partner outreach |
| PK-102 | Brick companion device (round-screen voice client) | 7 Dec: archived, no timeline, not a priority | He raises it |
| PK-103 | Partnerships (e.g. ArtCraft) | 6 Dec: no public issues for partnerships | He raises it |
| PK-104 | Roles and memberships redesign (departments, end dates) | 5 Oct: on hold, revisit later | He lifts it (mock v2 kept Claude-side) |
| PK-105 | Old review-only PR stacks and other open PRs that close only on his word | Close on his word | One pre-filled line on his next card (guide section 3, step 2b) |

## 6. Parked or dropped **without** his word (flags)

| Flag | What happened | Now |
|---|---|---|
| F-1 | **Quests** moved "after 0.5.0" by Claude's own call (16 Nov), then listed as "after 0.5.x"; never brought back | PK-43 listed |
| F-2 | **Stage help #1089, privacy policy, linked billing + licence, website pass, Discover, Quests** listed by the coordinator as "after 0.5.x" with no date and no owner; 0.5.x releases (0.5.3 to 0.5.7 seen) have merged to the production branches since (merged is not shipped; live checks were not read here) | Each is a row here (PK-31, PK-62, PK-61, PK-60, PK-57, PK-02, PK-43) |
| F-3 | **Discover decision-model review** dropped from the 2 Dec mock and plans (his 31 Oct ask) | Found 8 Dec and restored (PK-02) |
| F-4 | **Short, plain Brick answers** built locally on 2 Dec and lost with the container | PK-29 |
| F-5 | **Orbit IA, friends' home, custom uploads redesign** paused until v0.3.0 and never re-surfaced | PK-55 |
| F-6 | **Memory/dreaming and Brick-to-Brick yes/no** sent 1 Dec, never re-surfaced (teamwork then backlogged by him) | PK-34, PK-40 |
| F-7 | **ux.bawes.net import queue (universe-ux #39) and held packs** are a Claude-only lane, because only Claude can read the project files; other agents cannot pick them up | Export batches in `inventory.md` move the files to GitHub; then any seat can do them |
| F-8 | **Telemetry check H8** for ux.bawes.net dropped silently in a plan shortcut (owned 6 Dec) | Done since (#19), kept as a lesson |
| F-9 | **Image clean-up Orbit twin** and **#2198 follow-ups** left without owner | PK-12, PK-11 |
| F-10 | Epics plan v2 (4 Dec, private) parks "paid listings, maker rewards, boards, public market, schools, Brick society, karma, feed, radio, cross-owner Brick work, outside memory": that list came from the plan and its reviewers; **his word for each was not found in the notes** | Treat as `idea` rows (section 4), not parked |

## 7. Reserved calls only he can make (one plain question each; bundled on one card)

| ID | Item | Plain question | Why it is his |
|---|---|---|---|
| PK-60 | Licence | "Add the AGPL v3 licence file to the game and Orbit repos now?" The universe-ux repo already has one (`LICENSE`); the game and Orbit licence files were not checked in this export. (First piece anyone can do: read those two files and check the upstream WorkAdventure licence terms, and list what must stay) | Legal and licence |
| PK-61 | Linked billing for AI providers (Anthropic linked billing beta) | "Turn on linked billing for Universe's Anthropic account?" | Money and access |
| PK-62 | Privacy policy | "Publish a privacy policy written from what the product really stores?" (first piece anyone can do: a fact list from the bot data review, memory note bot-data-protection-review) | Legal |
| PK-63 | PostHog "Discard client IP" | "Turn on Discard client IP in PostHog?" | Settings |
| PK-64 | Lock the production database role | "Give the app a database login with only the rights it needs?" | Access |
| PK-65 | Delete the leftover Vercel project and scratch files on the server | "Delete them?" | Access |
| PK-66 | [private: access item] | [private: access item] (the owner seat holds the detail) | Access |
| PK-67 | Universe GitHub App write on universe-ux | Already on his card (ux #40 step 3) | Access |

---

## 7b. Chat and entry rows mapped to existing records

Rows that say "draw" or "redraw" must not start a fresh design. First read the record or issue below. Where there is none, the asset is **awaiting import** (batch 6, redrawn with made-up data), and the row waits for it.

| Row | Existing record, decision or issue | Missing asset |
|---|---|---|
| PK-28 How Universe opens (R6) | import IMP-01, records A-J07 to A-J22 on ux.bawes.net; on hold by the owner | none known |
| PK-35 Fast front door | proposal [#42](https://github.com/BAWES-Universe/universe-ux/issues/42), fact check [#43](https://github.com/BAWES-Universe/universe-ux/issues/43) | measurement pending; mock awaiting import |
| PK-36 Links open the chat first | proposal [#41](https://github.com/BAWES-Universe/universe-ux/issues/41) | screens not drawn |
| PK-90 Chat app direction | proposal [#44](https://github.com/BAWES-Universe/universe-ux/issues/44) | none known |
| PK-29 Brick chat fixes (pictures 1-3) | import IMP-02 (chat and Brick chat fixes) | pictures held back because they show real chats: awaiting import after redraw |
| PK-20 Goal checks pause | import IMP-04; proposal [#71](https://github.com/BAWES-Universe/universe-ux/issues/71) | real-email mock: awaiting redraw |
| PK-14 Mention limit notice | decision [#49](https://github.com/BAWES-Universe/universe-ux/issues/49) (bot mentions) | notice mock not found: awaiting import |
| PK-09 "Use my AI key" opens key setup | none found | mock awaiting import |
| PK-05 Muse comparison ideas | intake issues [#86](https://github.com/BAWES-Universe/universe-ux/issues/86) to [#94](https://github.com/BAWES-Universe/universe-ux/issues/94) (first chat, look change, share card, computer at rest, owner browsing, site address, activity outside chat, "how much left", what runs at once); [#85](https://github.com/BAWES-Universe/universe-ux/issues/85) covers the disappearing hello alongside #86. Use these, do not open duplicates | older mock pictures and notes awaiting import |

## 8. Epics outline (version 2 of 4 Dec; proposed, never filed, never confirmed row by row)

Claude wrote an epics plan on 4 Dec and revised it after two reviews (GPT and an independent agent). **It was never filed on GitHub and the owner never confirmed its epics one by one.** Both reviewers advised against filing it then. It is listed here so no seat has to guess what the idea was. Treat each epic as a proposal. Its "parked" list (flag F-10 above) came from the plan and its reviewers, not from the owner's words, so those items are `idea` rows, not parked.

The plan's six gates, which are useful on their own: **1** Direction (the owner's words or a decision ID) · **2** Design agreed (a named mock revision, every finding answered) · **3** Authorized (the owner said yes to a named scope) · **4** Built (merged to the integration branch) · **5** Verified on the exact paired candidate · **6** Released and checked.

| # | Epic | Where it stood on 4 Dec | Rows here |
|---|---|---|---|
| E1 | Close the 0.5.4 release, kept narrow | Done since | – |
| E2 | A Brick you can rely on | Three pictures waited on a yes; key setup bug had no mock | PK-09, PK-29 |
| E3 | All your Apps | Built for the first part; five open calls | PK-08, PK-33 |
| E4 | Measure reach and "confirmed working" | Direction only | PK-50 |
| E5 | Publishing put right (its own release) | Direction (31 Oct) | built since (Orbit #1089 merged) |
| E6 | How Universe opens | Design only; held by the owner | PK-28 |
| E7 | Reach people and Bricks fast | Direction, partly | PK-35, PK-36 |
| E8 | Bricks brief each other | Design, partly | PK-40 |
| E9 | Discover | Design, redraw due | PK-02 |
| E10 | People and Bricks in one group | Direction, rough | PK-51 |
| E11 | Your people and your Bricks, day to day | Design (boards) | PK-51 |
| E12 | Money: grants, Usage, paying for Apps and computers | Design (14 Nov) | PK-52 |
| E13 | Contribution: from a report to a merged fix | Direction, partly | PK-26, PK-46 |

Order both reviewers agreed on 4 Dec: keep the closing release narrow; carry on inside already approved work; measure alongside; ship publishing alone before Discover; design only for the opening and fast-entry epics; every other epic keeps its own hold.

**Regression guardrails the plan wanted on every epic** (kept because they are process, not product): one protected-journey list per release; a named recovery path; no visible change without a picture; every limit shown to the owner as a warning, not a silent cap; no new switch.

---

## 9. What this file leaves out

- Items already in the roadmap with live state (the 0.5.7 and 0.5.8 PR rows).
- The 15 Dec backup-workflow rows (#76 holds them).
- `[private: security fix]` (PK-13) and `[private: access item]` (PK-66): the real rows are held privately until patched or until the owner's access setup is done. Their public text is only the placeholder.
- Real money figures, balances and limits that were set; names of testers; private chat text.
- Pictures and mocks (batch 6). Feature design and build history (batches 4, 5 and 7).
