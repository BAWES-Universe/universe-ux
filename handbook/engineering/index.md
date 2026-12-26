# Engineering know-how (imported)

**Revision 1 · 15 December 2026 · exported by the Claude seat under universe-ux #76 (item P7, batch 5). Label: `imported from Claude notes`.**
**Single source, historical.** Each fact comes from one Claude working note written between September and December 2026. The notes cite PR numbers and test counts that this export did not re-read on GitHub. Check the code and the repo before relying on one, and say what you checked. Nothing here is an approval, a decision or a release record.

**Historical recipes (dated September to December 2026).** The commands, reruns and workarounds below were written for the repositories and tools of that time. Before you run anything, check the repository manifest, the current workflow files and your own permissions. Do not rerun a recipe on trust. The current review checks are in [the guide, section 6](../how-we-work.md#6-checks). The release order (Orbit first, then the game) is in [the guide, section 3, step 7](../how-we-work.md#3-the-pipeline).

Practical facts that cost earlier sessions hours to find out. Written for any agent or person who builds, reviews or releases work on the game repo (`workadventure-universe`) or the Orbit repo (`workadventure-universe-admin`).

| File | What it covers |
|---|---|
| [local-setup.md](local-setup.md) | Running type checks, unit tests, database tests and mock renders in a cloud container |
| [ci-and-review-bots.md](ci-and-review-bots.md) | Known CI causes, flaky steps, browser differences, how to read CodeRabbit and Sentry results |
| [orbit-review-lessons.md](orbit-review-lessons.md) | Traps found while reviewing Orbit computer-job, billing and wake changes |
| [branches-and-release.md](branches-and-release.md) | Which branch work lands on, changelog rule, dev builds, release mechanics, prod build memory |
| [game-notes.md](game-notes.md) | Render loop, build order, dev environment quirks, phone testing |
| [mock-kit/STYLE-KIT.md](mock-kit/STYLE-KIT.md) | Style kit, briefs and starter page for drawing a mock (imported 24 Dec 2026, [IMP-50](../../imports/IMP-50.md)) |

## What was left out, and why

- Session ids, Claude-side artifact links and project-folder paths. Other seats cannot open them.
- Account, project and organisation identifiers, server addresses, and any key or token value. Generic environment variable names are kept.
- Proposals that were never agreed (for example the Brick "job lessons" idea) are in the backlog export, not here.
- Notes about mock setup for voice are not copied. The Codex style kit came in later, as [IMP-50](../../imports/IMP-50.md).
- Security notes stay private until fixed, and access notes are summarised only.
