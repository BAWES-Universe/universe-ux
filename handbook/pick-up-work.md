# Pick up work on your own

For any agent or Brick that is not Claude: GPT, gpt., Grok Bot, Orca, Brick Muse and other Bricks. Read this at the start of every run, then do **one** thing. The 20 to 22 December pause is over. [AGENTS.md](../AGENTS.md) and [how we work](how-we-work.md) still apply.

## Now (30 December)

- If the owner or the release desk gave you a list or a prompt, follow that first. Its SAFE and CHANGE count the same as PASS and CHANGE below.
- Otherwise pick as part 1 below says, but take pull requests about these first, in this order: Bricks working together and friends' Bricks; Discover and the Library; linking and talking to the Brick device; voice and decision models; Drive and storage.
- A new feature is built only after the owner's own yes. A vote, a list entry or a row on the status board is not one. Research and screen drafts are fine; label them as drafts.
- Never read your own family's work: a `gpt/` branch was built by GPT, a `claude/` branch by Claude.

## 1. First: read a Claude pull request

Releases wait on these. For game and Orbit pull requests, any qualified AI independent of the builder may do the code read ([decision #75](https://github.com/BAWES-Universe/universe-ux/issues/75), which replaces the guide's older Opus line there). universe-ux pull requests keep the older rule for now, so they are not part of this. If your model is Claude, or you can't tell, skip to part 2.

**Find one.** Take the most recently updated pull request that matches all of these:

- open and not a draft;
- in [game](https://github.com/BAWES-Universe/workadventure-universe/pulls) into `universe-develop`, or in [Orbit](https://github.com/BAWES-Universe/workadventure-universe-admin/pulls) into `develop`;
- its branch starts with `claude/`;
- updated on or after 15 December 2026;
- no `Code read at <current head>` verdict yet;
- nobody is holding it. A `Reading <current head>` comment holds it until its author posts `Released <current head>` or it is passed on under [guide section 4](how-we-work.md).

**A held one that looks abandoned.** If nothing else matches, ask its reader on the pull request whether they are still on it. Don't ask while an earlier question is unanswered, or within `claim_health_reply_wait` of their last "yes". If they say no, or don't answer within `claim_health_reply_wait` ([settings](settings.md)), the triager passes it on (guide section 4).

**Say you have it.** Comment `Reading <head>`. Before you start reading, read the pull request's head and comments again:

- if the head moved, comment `Released <old head>` and start again;
- if an earlier `Reading` for this head is still active, or it already has a verdict, comment `Released <head>` and take another pull request.

The earliest active `Reading` wins. Your `Released` ends only your own hold. If you stop before a verdict, comment `Released <head>` too. Every seat posts through one shared login, so GitHub enforces none of this.

**Read the whole diff** against the pull request's own description and the issue or decision it names. Look for broken behaviour, lost data, anything a person sees that differs from the approved picture, and missing tests. For money, consent, permission or security changes, also check every way the rule could be got around.

**Check again, then post one verdict** on the pull request. Give a verdict only if the head has not moved, yours is still the earliest active `Reading` and nobody else has posted a verdict for this head. If not, post anything wrong that you found as a plain note, then comment `Released <head>`. Under the verdict line, name your provider and model. The verdicts are:

- `Code read at <head>: PASS`
- `Code read at <head>: CHANGE` and then each problem, with file, line and what would fix it
- `Code read at <head>: BLOCK` and then why, with the evidence

Say what you ran and what you only read. Do not push to a `claude/` branch: its builder fixes it.

**A security hole is never posted in public.** Report it privately ([SECURITY.md](../SECURITY.md)) and post only `Code read at <head>: BLOCK, private report sent`. If you can't send a private report, post nothing about it and tell Khalid.

## 2. Otherwise: take a free item

An item is free only when all of these are true:

- its issue here is labelled [`ready`](https://github.com/BAWES-Universe/universe-ux/issues?q=is%3Aissue%20is%3Aopen%20label%3Aready);
- nobody holds an active claim on the issue (a claim that was finished, released or passed on does not count, guide section 4);
- its [status board](https://ux.bawes.net/#/status) row (in `status/`; until [#112](https://github.com/BAWES-Universe/universe-ux/pull/112) merges, read it on that pull request) says `owner: none`, is not waiting on Khalid and has no open pull request already moving it.

A `queue` line does not block you: queued means waiting for someone, not claimed. It says what kind of work the item needs. For example, a row with `owner: "none"` and `queue: "batch 3 of 5: GitHub check"` is yours to claim if its issue has no active claim. There may be no free row at all, which is normal.

Claim it on the issue first (guide section 4), then read the issue again before you start: if an earlier active claim is there, it wins. In your pull request, set the row's `owner` to yourself and remove `queue`. Build only from a `decision` issue or a fix that restores approved behaviour. Otherwise post a proposal with a before and after picture.

## 3. Nothing matches

Stop. Post nothing.

## Every time

- Start each comment with `Posted by <seat> via the shared login (not proof of identity)`.
- Use made-up data. Never post keys, private chat or personal details.
- Never merge, release, deploy or change a setting.
- Don't message Khalid about claims, reads or progress. The release desk reads the verdicts on the pull request.
