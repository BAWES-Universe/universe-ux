# Status board: how to keep it current

The board at [`#/status`](https://ux.bawes.net/#/status) lists every item Khalid asked for, one row each: what he asked (his words and date), where it stands, its pictures, its pull requests, who or what it waits on, and the next step. Discover comes first, then each part of the product (A to L). [`pictures.md`](pictures.md) says which pictured journeys on this site are current and which are outdated.

## What is typed by hand and what is not

**Never typed: pull request state.** Every site build (each merge to `main` here) reads GitHub for every PR the board names: draft, open, merged, closed, and for a merged one the version tag that holds it, counting only tags that are themselves on the production branch (a tag cut on a side branch proves nothing). That tag is named as the first only when every production tag was read and they form one line; otherwise it reads `<tag> or earlier` (the merge is released either way). The page shows that, not the written state. When the two disagree the row says `written: <state>` so someone can fix it. A row whose PRs were all closed without merging says so, and counts as lost if nobody owns it. A row with a PR that could not be read says so and shows its written state. A merged ux PR stays `merged`: the site's deploy is not checked.

**Typed by whoever does the work:** `state` (for a row without a PR it is what the page shows; for a row with a PR the page shows GitHub's state, and when the row says `written: <state>` the written state is updated to match), `waiting_on`, `next`, `owner`, `queue`, `mocks`, and adding the PR to `prs` the day it opens. Open PRs show their live head, so evidence can be compared with the revision it covered; never copy a commit id into a row.

| State | Means |
|---|---|
| asked | He asked for it. Nothing drawn yet. |
| mocked | A picture or mock exists. He has not said yes to it. |
| agreed | He (or the agreed consensus) said yes. Nobody is building it. |
| building | A draft PR exists. |
| in review | An open PR exists. |
| merged | Merged into the integration branch (game `universe-develop`, Orbit `develop`). Not on the live product yet. A PR merged into another branch (a side branch, or straight into production) counts only once git shows its merge on the integration branch; until then the row keeps its written state (a side-branch merge git shows elsewhere reads as building). The same holds when the read does not say which branch it targeted. |
| released | Inside a version tag that is on the production branch (game `universe`, Orbit `main`). This checks the code, not the deployment. ux PRs never show released. |
| parked | He said not now. Kept with his words and date. |
| dropped | He said no. Kept with his words and date. |

A row is **unclaimed** when its owner is `none` and no live PR moves it: it is asked, mocked or agreed with no PR, or every PR it names was closed without merging. Queuing is not claiming: a queued row keeps `owner: "none"` and says in `queue` its batch, the kind of work it needs (picture, cause check, GitHub check, build, his call; never a named model or provider) and the issue to claim. A row **looks lost** when it is unclaimed and not even queued.

To claim a row: comment on its issue, then in a PR set `owner` to who now drives it and remove `queue`.

## Rules

1. One row per item he asked for. A new row takes the number in `next_id` (at the top of `discover.md`), and the same change raises `next_id` by one. Never lower or remove it, also when a row (or the last row) is taken off, and never reuse or renumber a row. The check refuses a row at or above `next_id`, and on a pull request it also compares with the base branch: `next_id` may not go down, and a row new in the change may not take a number below the base's `next_id`. Before merging a change that adds a row, bring it up to date with `main`, so the check sees the latest board (with GitHub's merge queue turned on for `main`, a repository setting, the check also runs on each queued merge against the exact `main` it lands on, so this is enforced at merge); each push to `main` checks again against `main` as it was just before (a job of its own, so a failing test or build never skips it). If that `numbering` job itself fails or stops on a push to `main`, re-run that push's job: a later green push checks only its own predecessor, never the missed step. If `main` itself ever holds a broken `next_id` (two of them, a row at or above it, or none at all), the check warns and compares against the highest number `main` shows or its history ever held (it reads the full git history of `status/`, so a number taken away by a broken change still counts as issued); the repair is one change that leaves a single `next_id` at or above that number. A `main` file that breaks its own checks (it does not parse, or a `next_id` is not of the SB-NNN form) does not stop this either: its rows and `next_id` are read line by line, shown as a warning, and the repair goes through the same way (unless no `next_id` can be read anywhere on `main` or in its history: then the check fails rather than guess). The check always reads that history: if it cannot (the base is not a checkout of its own, or is shallow), it fails rather than guess, because a board or `next_id` taken away looks the same as one that never existed. It also reads every commit the change brings in: a merge keeps those commits, so a number any of them names (even in a draft fixed before the merge) is issued, and `next_id` must already cover it; otherwise rewrite the branch so no commit names it. A number also stays with its ask: a row that keeps its number while both `asked` and `asked_on` change is refused (a different ask takes a new number). Changing only one of them is a correction of the same ask, so the same change must say why in the row's `correction` note (set it, or rewrite it if it is already there); without that the check refuses it. When a `main` file does not parse, its rows are compared with the newest version of them in its history.
2. Each section is its own file (`discover.md`, `area-a.md` to `area-l.md`). Edit only the file for your area, in a narrow PR.
3. `prs` holds the PRs that build the item: their state drives the row. A PR that is only context goes in `related`.
4. References: `game#2292`, `orbit#1142`, `ux#61` (a word after the number is a note). Pictures: a journey id on this site (`H-J08`), a ux issue or PR (`ux#61`), a GitHub file link inside BAWES-Universe, or `artifact:<id>` for a claude.ai mock (needs the owner's sign-in).
5. When you are not sure of a fact, write `unverified: "<what is unsure>"` on the row. Never guess a state.
6. Public-safe only: made-up people, no keys or access details, no unfixed security problems, no money amounts. Work that cannot be described in public is not on the board at all: no placeholder row, no state, no date. It gets a row once it is fixed and live and a maintainer has approved a summary. A row number taken off for this reason is retired and never reused, and nothing on the board says which numbers those are.
7. When a picture is replaced by newer work, mark the journey in `pictures.md` (`current`, `built`, `outdated`, `on hold`, `superseded`, `unverified`) and name what to look at instead.

## Checks and the drift report

- `npm run validate` checks every row: known states, references that parse, journeys that exist, a built state only with a PR.
- The read needs about 60 GitHub reads per build (the drift report lists them by repo and kind). A build without a token gets 60 an hour, shared with whatever else uses the build machine's address, so the read is near that limit and a busy hour can run out: then the page says the read was partial and those rows show their written state until the next build. A read-only token in the build's `GITHUB_TOKEN` raises the limit; it reads nothing more, since every repo the board names is public.
- `npm run status` reads GitHub now and prints the rows whose written state disagrees (it writes only `generated/status-github.json`). `--github <file>` reuses a saved read; a read made by an older reader (its `reader` mark differs) is not trusted for merged PRs, which keep their written state until a fresh read.
- The **Status drift** workflow runs the same report whenever the board changes, and on demand from the Actions tab (never on a clock), and shows it in the run summary. It is read-only: it changes nothing. Any person, agent or Brick may read it and open a PR that fixes the rows.

The site refreshes PR state at each deploy of this repository. A merge in the game or Orbit shows after the next deploy here.
