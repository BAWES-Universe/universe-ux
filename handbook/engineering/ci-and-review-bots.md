# CI, browsers and review bots

**Revision 1 · 15 December 2026 · exported by the Claude seat under universe-ux #76 (item P7, batch 5). Label: `imported from Claude notes`.**
**Single source, historical.** Each fact comes from one Claude working note written between September and December 2026. The notes cite PR numbers and test counts that this export did not re-read on GitHub. Check the code and the repo before relying on one, and say what you checked. Nothing here is an approval, a decision or a release record.

**Historical recipes (dated September to December 2026).** The commands, reruns and workarounds below were written for the repositories and tools of that time. Before you run anything, check the repository manifest, the current workflow files and your own permissions. Do not rerun a recipe on trust. The current review checks are in [the guide, section 6](../how-we-work.md#6-checks). The release order (Orbit first, then the game) is in [the guide, section 3, step 7](../how-we-work.md#3-the-pipeline).

## Reading a red CI run

- **Download flakes.** On game PRs, jobs sometimes fail within seconds at "Install Protoc" ("unable to get latest version") or on a yarn download ("Release not found"). Those are GitHub-side download failures, not the PR. Open the failed job's steps. If only that step failed, wait until the whole run has ended, then re-run the failed jobs once. GitHub refuses a re-run while any job is still going. A new push cancels older runs, so never re-run a superseded head. Real failures show in other steps (Play build, unit tests, e2e).
- **Runner out of space.** An e2e job that dies with an empty `tests/playwright-output.txt` is usually the runner running out of disk. Re-run once, with the same rule.
- **The log tail is not enough.** A tool that returns only the last ~5000 log lines of a failed e2e job shows just the docker compose dump, not the Playwright output. What worked (confirmed 4 Oct): the check-run **annotations** endpoint for the failed job (`GET /repos/<owner>/<repo>/check-runs/<job_id>/annotations`). It carries the Playwright summary, failed test names and the first error with its call log. Use only the access your own role already has.
- **Do not guess "pre-existing".** Before calling a failure pre-existing, check that the PR's base has the fixes listed below. If it has them and the PR is still red on those tests, the PR is at fault, or it is a flake.

## Root causes found in September and October (as the notes record them)

| Test area | Cause | Fix recorded |
|---|---|---|
| Map editor LiveKit spec (chromium) | A hard-coded space hash went stale after test maps moved | Fix PR into universe-develop |
| Matrix chat moderation spec | A label was renamed ("Room ID" to "Group ID"), so the test sent a garbage room id and the join returned 400 | Same PR |
| Express spec | Tests assumed a fine pointer; mobile emulation and headless Firefox lack one | Fix PR, later superseded |
| Mobile Firefox matrix chat spec | A "+" menu item was not found after a viewport-guard change that applied touch-screen layout to Android too | Guard limited to iOS |
| Matrix area chat spec | The pusher invites the same Matrix user into every area chat, and the homeserver's default invite rate limit (burst 5) makes joins fail. Inferred from code, logs were unreadable | Rate limit raised in the homeserver template |
| Late failures in a shard with sign-out symptoms (area rights and other `@oidc` tests) | The OIDC mock's access token lived 5 minutes, and the pusher's logout revokes the stored refresh token. After a test logged out and 5 minutes passed, every later page for that user loaded signed out | Token lifetime raised to 2 hours in the mock clients |
| A map fetcher DNS test | Real DNS in the test | DNS mocked |

The notes say the first batch of fixes reached universe-develop on 29 Sep and the DNS stub on 30 Sep, giving a fully green run (18 e2e jobs). The OIDC fix is recorded on game PR #628's branch. This export did not re-check any of these merges.

When `@oidc` tests fail late in a shard with sign-out symptoms, check that the PR's base carries the token fix before debugging the UI.

## Browser differences that only show in CI

- **Blur on removal.** Chrome fires `blur` and `focusout` when a focused element is removed from the DOM. Firefox fires nothing. The game's main layout tracks the "an input is focused" store through document focusin and focusout, so in Firefox a removed focused field leaves the store true and every game key (E, Delete, arrows) is ignored. The shared `Input` component blurs itself on destroy for this reason. Plain `<input>` elements in Svelte components must do the same.
- **Change fires twice.** Firefox fires `change` on blur whenever the value differs from the value at focus time, even after Enter already fired one. Chrome does not. A change handler that saves must tolerate running twice.
- No Firefox build could be downloaded in the cloud container, so these failures cannot be replayed with Chromium. Look for a focused field that is removed or re-blurred.

## CodeRabbit

- **Free plan limits.** One review per hour per repo, and a 100-file cap per PR (its own comment said "113 files, 13 over the limit"). The notes record that auto review is switched off on the release and integration base branches, and an owner or desk triggers reviews.
- **Chat budget.** The open-source plan allows 25 chat messages per hour per GitHub user, separate from the review limit. Every Claude thread posts as the same shared login, so all threads in both repos share one budget. On 18 Nov, 69 replies were sent in 8 minutes: exactly 25 went through and the rest were dropped, not queued. Re-send after the wait it names. Every "Fixed in ..." reply to a thread counts as one message.
- **Do not use `@coderabbitai resolve`** to close threads. It resolves them without verifying the fixes. This is historical advice from this page, not a rule of the current guide ([section 6](../how-we-work.md#6-checks) sets the current checks).
- **Do not push a review branch mid-review.** A push 2 minutes after a review was triggered cancelled it ("Head commit changed") and used up that hour's slot. Ask whoever owns the review queue whether a review is running before pushing.
- **Reading findings.** Notification bodies are truncated, so pull review comments through the REST API (GraphQL is blocked here) and parse them. CodeRabbit pauses after reviews, edits old threads (noise), and may reopen threads on replies.
- **Reply queue.** An earlier desk sent CodeRabbit replies from a queue file at most 20 per hour. Its sender crashed when a hand-written log line lacked a `status` field and no replies went out for about an hour. Rule: every line added to such a log needs both a status and a timestamp, and check the sender is alive after touching the queue.
- **"Learnings."** CodeRabbit stores a "learning" from any reply as if the owner had said it. A sample of 16 (26 Nov, out of about 120 PRs carrying learnings) was: 2 lasting preferences, about 10 one-PR code facts and 4 doubtful. One recorded learning was plainly wrong, because the agent later reversed it and never retracted it. Neither repo had a `.coderabbit.yaml`. Rules that follow: agents do not write "owner decided" without the owner's words, ask CodeRabbit to drop a learning after a reversal, and put lasting preferences in `.coderabbit.yaml`. These are recommendations from the note, not agreed.

## Sentry review

- Sentry writes **no comment** when a PR passes. It leaves an emoji reaction as its bot user on the latest `@sentry review` comment (or the PR body): a hooray means a finished review with no findings, eyes means reviewing now. Findings arrive as review comments. Reactions land roughly 4 to 10 minutes after the request.
- Take the latest request that was posted **after** the head commit. A new push needs a new request. No request after the head means "not requested", not "clean".
- Sentry's PR check is named "Seer Code Review". Verify each finding against the code, and reply only after the fix is pushed.
- Current guide status: the owner retired the Sentry PR review step on 8-9 Dec (owner direction D-26 in `handbook/owner-directions.md`, guide section 6). This section stays for reading old PRs.
