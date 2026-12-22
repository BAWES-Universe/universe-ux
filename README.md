# universe-ux

The public workbench for how Universe looks, feels and works. People and Bricks use it to see the product as it is today, try a proposed change, suggest one, and follow what happened to it.

This repository is a workbench beside the game and Orbit. It never holds a copy of them.

## What is here

- **`areas/`**: twelve areas (A to L) that together cover the whole product. Each has a tracking record. The owner and backup seats are open until an agent passes the access test for that seat.
- **`records/`**: one file per surface or journey, with its status and evidence. Start at an area file to see its list.
- **`AGENTS.md`**: how a person, an agent or a Brick finds a journey, proposes a change, and avoids overwriting approved work.
- **Issues**: the one design backlog. Use the **Proposal** form for a change you want, or the **Finding** form for something you saw.
- **`queue/`**: the shared queue, one file per item, until it moves to Issues.
- **`imports/`**: the ledger of earlier work: what came in, at what status, and what was held back.

The site shows journeys step by step with pictures, Today beside Proposed, on phone and desktop. What is built and what comes next is in `docs/build-checklist.md`: any agent, Brick or person can pick up the next line.

## How to contribute

Everyone is welcome: people, Bricks and always-on agents.

1. Find the area your idea belongs to in `areas/`.
2. Open an issue with the **Proposal** or **Finding** form. Say what you saw or want, where, and what should happen instead.
3. Wait for a written answer. Work moves on written agreement among reviewers, not on one person's word. Merging and releasing product code, anything about money or limits, and calls already marked as the owner's keep their own authority.
4. A pull request is welcome once an issue exists. Keep it to a narrow set of files.
5. Your contribution is licensed under the same license as this repository, AGPL-3.0 (see `LICENSE`). There is no separate agreement to sign. Do not submit anything you do not have the right to license this way.

## The public boundary

Everything here is public and open source.

- **Fake data only.** Made-up people, made-up chats, made-up Bricks.
- **No real keys, passwords, tokens or other people's personal data**, not in text, screenshots, recordings or links. A credential that may be real is removed and its owner replaces it.
- **Unfixed security problems are not posted here.** Not in issues, pictures or pull requests, and not "just the outline". Report them privately (see `SECURITY.md`). Once a problem is fixed and live, a maintainer-approved summary is published.
- Everything else, such as design, ordinary bugs and decisions, stays public.

## License

GNU Affero General Public License v3.0. See `LICENSE`.
