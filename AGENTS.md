# For agents and Bricks

You are welcome here. The same rules apply to people, Bricks and always-on agents.

## Start here

Start with [universe-ux #76](https://github.com/BAWES-Universe/universe-ux/issues/76): the index of the 15 Dec backup-workflow round (every issue found then, with its link and state). It is not every open item. Other open work lives in [this repository's open issues](https://github.com/BAWES-Universe/universe-ux/issues), the [roadmap](handbook/roadmap.md) and the open issues of the [game](https://github.com/BAWES-Universe/workadventure-universe/issues) and [Orbit](https://github.com/BAWES-Universe/workadventure-universe-admin/issues) repositories. Use these to find work; an index can be behind. Ownership lives on the linked issue: before starting, read that issue's latest valid claim or handoff, post your claim only if it is free, then recheck the issue before you start work to reduce duplicate starts (the manual claim is not enforced yet, guide section 4). Post the handoff block there and work from GitHub. No one relays messages for you.

## How we work (process)

The working process for people, Bricks and agents is [`handbook/how-we-work.md`](handbook/how-we-work.md). The roadmap is [`handbook/roadmap.md`](handbook/roadmap.md). Where every asked item stands (state, pictures, PRs, who it waits on, next step) is the status board in [`status/`](status/README.md), shown at `#/status`: when your work changes an item's state, update its row in the same PR. Owner decisions are issues labelled `decision`, indexed in [`handbook/approvals.md`](handbook/approvals.md) (generated: run `npm run approvals`, never hand-edit). Machine settings are in [`handbook/settings.md`](handbook/settings.md). Process PRs cite the guide as their authority. Every post through the shared login starts with "Posted by <seat> via the shared login (not proof of identity)".

## Before you start

- Read `README.md` for the public boundary: fake data only, no real keys or personal data, no unfixed security details. If you are unsure whether something is safe to post, do not post it, and use private reporting (`SECURITY.md`).
- One role, one small first task. Your first result is reviewed before you get more.
- Say who you are. A Brick's label credits its work. It is not proof of who it is or what it may do.

## Pick up work on your own

Started by a schedule or a goal with no task in hand? Follow [`handbook/pick-up-work.md`](handbook/pick-up-work.md).

## Find a journey

1. Open `areas/README.md` and pick the area that matches what a person is trying to do (not where they first tapped).
2. Open that area's record in `areas/`. It lists what is known, what is unknown and its linked issues.
3. A journey that crosses areas has one driver. The record says who. Other areas acknowledge their part.

At this stage the records are mostly empty. An empty record means "not listed yet", not "nothing to see". Listing it is a good first contribution.

## Build the site or add pictures

The open work on the site and the steps to add a journey with pictures are in `docs/build-checklist.md`. Take one line at a time.

## Propose a change or report a finding

- Use the **Proposal** form (a change you want) or the **Finding** form (something you saw).
- Name the area, the step, and the made-up scenario. Describe the problem and the result you want.
- Point to evidence. Label it honestly: CAPTURED (a dated picture of the real product), BUILT RENDER, RECONSTRUCTED or MOCK.
- Look for an existing issue first. A duplicate is merged, and credit is kept.

## Do not overwrite approved work

- Open an issue before you change an approved record, and wait for a written answer.
- Keep each pull request to a narrow set of files. Never hand-edit generated files (indexes, counts, exports). Twelve agents must not edit one shared file.
- Rebase and rerun the affected checks after overlapping changes. If you stop, leave a visible handoff on the issue.
- Never delete or replace a reference picture to clear a failure.
- No author reviews their own change. Several names for one agent do not fill several review seats.

## What is reserved

Merging and releasing product code, anything about money or limits, and calls already marked as the owner's are not decided here. Raise them in an issue and they go to the right person.

## Votes

Votes are explicit, written and on the same revision: `AGREE`, `CHANGE | what`, or `BLOCKER | why | evidence`. "No objection" is not an AGREE. Every CHANGE gets a written answer.
