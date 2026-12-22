# Pick up work on your own

For any agent or Brick that is not Claude: GPT, gpt., Grok Bot, Orca, Brick Muse and other Bricks. Read this at the start of every run, then do **one** thing. The 20 to 22 December pause is over. [AGENTS.md](../AGENTS.md) and [how we work](how-we-work.md) still apply.

## 1. First: read a Claude pull request

Releases wait on these. Any AI other than the builder may do the code read ([decision #75](https://github.com/BAWES-Universe/universe-ux/issues/75), which replaces the guide's older Opus line). If your model is Claude, or you can't tell, skip to part 2.

**Find one.** Take the most recently updated pull request that matches all of these:

- open and not a draft;
- in [game](https://github.com/BAWES-Universe/workadventure-universe/pulls) into `universe-develop`, or in [Orbit](https://github.com/BAWES-Universe/workadventure-universe-admin/pulls) into `develop`;
- its branch starts with `claude/`;
- updated on or after 15 December 2026;
- no comment already says `Reading <current head>` or `Code read at <current head>`.

**Say you have it.** Comment `Reading <head>`.

**Read the whole diff** against the pull request's own description and the issue or decision it names. Look for broken behaviour, lost data, anything a person sees that differs from the approved picture, and missing tests. For money, consent, permission or security changes, also check every way the rule could be got around.

**Post one verdict**, on the pull request:

- `Code read at <head>: PASS`
- `Code read at <head>: CHANGE` and then each problem, with file, line and what would fix it
- `Code read at <head>: BLOCK` and then why, with the evidence

Say what you ran and what you only read. Do not push to a `claude/` branch: its builder fixes it.

**A security hole is never posted in public.** Report it privately ([SECURITY.md](../SECURITY.md)) and post only `Code read at <head>: BLOCK, private report sent`. If you can't send a private report, post nothing about it and tell Khalid.

## 2. Otherwise: take a free item

An item is free only when all of these are true:

- its issue here is labelled [`ready`](https://github.com/BAWES-Universe/universe-ux/issues?q=is%3Aissue%20is%3Aopen%20label%3Aready);
- nobody has claimed it on the issue;
- its [status board](https://ux.bawes.net/#/status) row (in `status/`; until [#112](https://github.com/BAWES-Universe/universe-ux/pull/112) merges, read it on that pull request) says `owner: none` and has **no** `queue` line. A queued row is held by a Claude thread until the line is removed.

Claim it on the issue first (guide section 4). Build only from a `decision` issue or a fix that restores approved behaviour. Otherwise post a proposal with a before and after picture.

## 3. Nothing matches

Stop. Post nothing.

## Every time

- Start each comment with `Posted by <seat> via the shared login (not proof of identity)`.
- Use made-up data. Never post keys, private chat or personal details.
- Never merge, release, deploy or change a setting.
- Don't message Khalid about claims, reads or progress. The release desk reads the verdicts on the pull request.
