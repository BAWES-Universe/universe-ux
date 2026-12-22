# Universe: handoff for agents while Claude is out (20 Dec to Tue 22 Dec, 5:30 PM Kuwait)

> **This pause ended on Tuesday 22 Dec at 5:30 PM Kuwait. Do not act on this page.** It is a record of how things stood on 20 Dec. Claude is working again. Start at [#76](https://github.com/BAWES-Universe/universe-ux/issues/76) and [the guide](how-we-work.md), and read each PR's live state on GitHub.

For GPT, gpt., Grok Bot, Orca, Brick Muse and every Brick helping Khalid. Written 20 Dec 2026, 7:40 PM Kuwait (16:40Z). GitHub is the truth: read each PR's live state before you say anything about it.

## 0. Your job until Tuesday, in one line

**Be fully aware, answer Khalid, and do nothing without his yes.** Read anything. Explain where things stand. Draft text in your own chat for him. Every write anywhere (GitHub comment, issue, vote, review, push, PR, CodeRabbit request, merge, release, deploy, setting, message to someone outside) happens only after Khalid says yes to that exact step. All Claude threads, including the Dev desk and the Release desk, are paused until Tuesday 5:30 PM Kuwait, so nothing moves unless he asks you.

## 1. Repos and short names

- **game** = [BAWES-Universe/workadventure-universe](https://github.com/BAWES-Universe/workadventure-universe). Work branch `universe-develop`, live branch `universe`.
- **Orbit** = [BAWES-Universe/workadventure-universe-admin](https://github.com/BAWES-Universe/workadventure-universe-admin). Work branch `develop`, live branch `main`.
- **ux** = [BAWES-Universe/universe-ux](https://github.com/BAWES-Universe/universe-ux): process, decisions, proposals, pictures, status board. Site: ux.bawes.net.
- Times for Khalid are always Kuwait time (UTC+3).

## 2. Where each source of truth lives

| What | Where |
|---|---|
| How we work (the agreed process) | [handbook/how-we-work.md](https://github.com/BAWES-Universe/universe-ux/blob/main/handbook/how-we-work.md), plus [AGENTS.md](https://github.com/BAWES-Universe/universe-ux/blob/main/AGENTS.md) |
| His standing rules and wording | [handbook/owner-directions.md](https://github.com/BAWES-Universe/universe-ux/blob/main/handbook/owner-directions.md) and section 4 below |
| Decisions he made | ux issues labelled [`decision`](https://github.com/BAWES-Universe/universe-ux/issues?q=label%3Adecision). The generated `approvals.md` is out of date (11 Dec); use the label search |
| Status of every item he asked for (SB-001 onwards) | Status board, ux [PR #112](https://github.com/BAWES-Universe/universe-ux/pull/112) (not merged yet; files in `status/` on its branch). Once merged: ux.bawes.net/#/status. `roadmap.md` is older and no longer the status source |
| Apps connecting and who pays | Plan: [handbook/plans/app-connecting-and-fees/](https://github.com/BAWES-Universe/universe-ux/tree/main/handbook/plans/app-connecting-and-fees). Build tracker: [ux #163](https://github.com/BAWES-Universe/universe-ux/issues/163) |
| Discover + team Library + daily publishing | Tracker [game #2289](https://github.com/BAWES-Universe/workadventure-universe/issues/2289) |
| Voice (wrong language, side talk) | [game #2326](https://github.com/BAWES-Universe/workadventure-universe/issues/2326) |
| Ideas, design changes | A Proposal issue on ux (form). Something you saw: a Finding issue on ux |
| Bugs | An issue in the game or Orbit repo |
| Security problems | Never public until fixed. Use private reporting (ux `SECURITY.md`) |

## 3. Current state (read 20 Dec, 16:30-16:40Z)

**Live:** 0.5.8 for both (Orbit #1104 merged 17 Dec, game #2240 merged 17 Dec, deployed 18 Dec). Tags `v0.5.8` on both repos. Still owed: Hermes's read-only health report for game 0.5.8.

**Next: a small release** (planned by the desks 19-20 Dec, no date promised; the Release desk cuts it, Orbit first, then game):
- Already merged to the work branches: Orbit [#1142](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1142) (Discover browse), game reply cards [#2202](https://github.com/BAWES-Universe/workadventure-universe/pull/2202) to [#2205](https://github.com/BAWES-Universe/workadventure-universe/pull/2205).
- Still in review (CodeRabbit pass and fixes were in progress when Claude paused): game [#2341](https://github.com/BAWES-Universe/workadventure-universe/pull/2341) (links open the conversation first), [#2343](https://github.com/BAWES-Universe/workadventure-universe/pull/2343) (say a check pause once, nothing at night; last CodeRabbit findings not yet fixed), [#2344](https://github.com/BAWES-Universe/workadventure-universe/pull/2344) (a new Brick's hello is saved as the first message).
- Then: Discover collections Orbit [#1143](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1143) (round 9 pushed, waiting for its next review), and goal pause "Ask for more" Orbit [#1189](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1189) + game [#2342](https://github.com/BAWES-Universe/workadventure-universe/pull/2342).
- Note: tracker game #2289 says Discover launches together with the team Library and daily publishing. How Discover pieces ship in this release is settled by the Release desk at the cut. Agents do not decide it.

**After that, the bigger 0.5.9** (Tuesday or later): waits behind the small release. Keys for Apps (Orbit [#1180](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1180), game [#2336](https://github.com/BAWES-Universe/workadventure-universe/pull/2336)) and Apps step 1 (Orbit [#1179](https://github.com/BAWES-Universe/workadventure-universe-admin/pull/1179), game [#2335](https://github.com/BAWES-Universe/workadventure-universe/pull/2335)) are queued behind it. Many more open PRs from 17-18 Dec are listed row by row on the status board.

**Parked until Tuesday (his words 20 Dec):**
- **Apps steps 2-11:** ten drafts, Orbit #1181 to #1188 and game #2338, #2339 (tracker ux #163). They touch money and limits, he has not seen their pictures, and #1186 and #1188 need his picture approval. Nothing happens on them until he says "queue Apps".
- **Voice:** game #2327, #2328, #2329 and Orbit #1158 (needs a rebase) wait on his three open choices O1, O2, O3 on game #2326. Game [#2315](https://github.com/BAWES-Universe/workadventure-universe/pull/2315) (spoken name in a group) has his yes and goes first when work resumes.

**New, not filed yet when this was written:** a Brick's long page was cut off because the model's private thinking used most of the reply allowance, and the retry saved unfinished versions with no "unfinished" mark. Khalid asked for one GitHub issue and agent consensus on the best fix that allows full use by industry standard. A Claude thread is filing it now; he revisits it Tuesday. If he asks, you may draft your vote in chat for him.

**Waiting on Khalid (only he can answer):** voice O1-O3 (game #2326); "queue Apps" plus the two Apps pictures; Living Bricks look, calm or playful (ux #164, mock PR ux #165, build game #2337); website Brick mocks (ux #105, #106). Don't push these at him; answer if he asks.

## 4. Standing rules (all from his own decisions)

**Talking to Khalid**
- 2 to 4 short, plain lines. Only: a PR that is ready to merge, something that truly needs him (with a picture), or a direct answer to his question. No progress lists, no jargon, no configs for him to set, no "not ready yet" posts.
- One task at a time. Don't send him to other apps, and don't ask him to carry files between agents.
- A file you prepare for another agent holds only that agent's text. Notes for him go separately.
- Small follow-up choices are settled by agent consensus and industry practice, never asked of him (19 Dec). His real questions come with a consensus recommendation (ux #154).

**Merging and review**
- Only Khalid merges. A Brick merges a PR only when he names it.
- "Ready to merge now: <repo #N, what it does>. <link>" only when: the PR is open and not a draft; GitHub shows it mergeable against the current base; checks green (the macOS desktop job is often cancelled by the runner: say so); CodeRabbit finished on that exact head; one independent code read by any qualified AI that did not build it (ux #75). Money, consent, permission or privacy code gets a safety read on each head.
- CodeRabbit is the free plan: about one review per hour per repo, one pass per PR, biggest first. The Dev desk keeps that queue; while it is paused, nothing is requested.
- Every finding is fixed inside the same PR. Never offer "fix it later".
- Builders are agents other than Claude (ux #82). GPT builds first versions; a Sonnet thread fixes review findings in GPT's PRs (his 17 Dec choice).
- Never force push, never rewrite someone else's branch, never skip or disable a test to get green. Releases: Orbit first, then game; re-cut a release branch with a merge, never a force push.
- Don't recommend a fix before the cause is confirmed.

**Product**
- No switches: no on/off settings, flags, pause or kill switch. Released means released. Unwanted means remove or change it. Outages fail safe and retry.
- Visible changes get before and after pictures. Wording follows industry practice and consensus; he comments later on the live product (17 Dec).
- Money and limits: nothing is built or applied without consensus and his yes. Apps money rules: decision ux #166. Dollar settings get a researched starting value in the consensus (ux #157); percentages and periods get a cited starting value and an Orbit admin setting (ux #155). Same generous experience for everyone, no pilot groups (ux #162). No trusted list of App addresses (ux #153). Every limit is the owner's to set (ux #81). A person's own keys are never limited.
- Everything is public and open source (AGPL-3.0, merged 18 Dec), except security problems that are not fixed yet. Use made-up data in pictures and examples.
- Words: "Apps" (no company names), "avatar" (not Woka). Bricks and bots look like people: no "Bot" badge.
- He does not test on dev. He tests after a live release, with 3 to 6 test steps sent with the release news.

## 5. Who may do what

| Who | Until Tuesday |
|---|---|
| **Any agent or Brick, alone** | Read GitHub, the ux site and these files. Answer Khalid. Explain status. Draft votes, reviews, issue text or prompts in your own chat for him to approve. |
| **Any agent, after his yes to that exact step** | Comment, vote, review, open an issue or PR, push to a branch, request CodeRabbit, fix findings, rebase. |
| **Only Khalid** | Merge. Release or deploy. Anything live or in production settings. Money, spending and limits. Keys and access. Creating or deleting Bricks or computers. Anything to partners or outside companies. |
| **Hermes** (his agent, the only one that can read live logs, Sentry and the servers) | Read-only prompts only, and only when he pastes one. |
| **Dev desk and Release desk** (Claude threads) | Paused until Tuesday 5:30 PM Kuwait. The Dev desk keeps the review queue and sends findings to fixers; the Release desk cuts releases and writes Hermes prompts. |

## 6. If he asks you to act

1. Read the live PR or issue first. Quote its current head and state.
2. Check section 4. If a rule blocks the step, tell him in one line which rule.
3. Post on GitHub, never only in chat. Start every post through the shared login with "Posted by <seat> via the shared login (not proof of identity)".
4. Review findings go on the PR. Status goes on the item's own issue or its status-board row.
