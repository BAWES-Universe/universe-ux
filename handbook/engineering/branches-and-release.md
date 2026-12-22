# Branches, changelog, dev builds and release mechanics

**Revision 1 · 15 December 2026 · exported by the Claude seat under universe-ux #76 (item P7, batch 5). Label: `imported from Claude notes`.**
**Single source, historical.** Each fact comes from one Claude working note written between September and December 2026. The notes cite PR numbers and test counts that this export did not re-read on GitHub. Check the code and the repo before relying on one, and say what you checked. Nothing here is an approval, a decision or a release record.

**Historical recipes (dated September to December 2026).** The commands, reruns and workarounds below were written for the repositories and tools of that time. Before you run anything, check the repository manifest, the current workflow files and your own permissions. Do not rerun a recipe on trust. The current review checks are in [the guide, section 6](../how-we-work.md#6-checks). The release order (Orbit first, then the game) is in [the guide, section 3, step 7](../how-we-work.md#3-the-pipeline).

**Where these rules sit.** The guide ([`handbook/how-we-work.md`](../how-we-work.md): section 6 for the review checks, section 3 step 7 for the release order) and the roadmap are current. Where this file disagrees with them, they win. In particular, the October dev-train rules below were written for a different phase and are history, not a process to restart.

## Which branch work lands on

- **Game repo.** There is no `develop` branch. "Into develop" means `universe-develop`. The default branch is `universe`, and production deploys from it. Base fix branches and PRs on `origin/universe-develop`.
- **Orbit repo.** `develop` is the integration branch and `main` is the release branch. Feature PRs target `develop`.
- Both integration branches are protected. Use small PRs, not direct pushes.
- Creating repositories and changing repository settings belongs to the owner or an organisation owner, not to a working session.

## README and changelog

READMEs in both repos stay short and carry no version number. Release history lives in `CHANGELOG.md` (Keep a Changelog style). Long guides live in `docs/` (game: `docs/universe/`; Orbit: `docs/development/` and `docs/testing/`). It was set up on 19 Nov because a README still said 0.3.

- At release, rename `[Unreleased]` in both changelogs to `[X.Y.Z] - date` and fix the compare link at the bottom.
- Build the Unreleased list from PRs **actually merged** on develop (`git log --first-parent` plus each PR's title through the REST API), not from the release PR's text, which goes stale.
- Use the product wording ("Apps") in docs. The upstream WorkAdventure changelog sits at the bottom of the game changelog: do not delete it.

## Build order in the image workflow

`build-bot-server` keeps `needs: build-play` in `build-universe-images.yml`. The earlier reason ("builds must be ordered so versions match") is **not** true: the API version hash is a sha1 of the proto file plus the shared JSON message types, and both Dockerfiles compute it from the same source in the same run, so the hash is identical either way. What the `needs` actually buys is that if the play build fails, the bot-server build is skipped, so a new bot image never ships without its play. Describe it that way, and keep the ordering unless the owner changes it.

## Production client build memory

Recorded 24 Nov 2026 (game PR #2123, per the note): the prod client build with legacy browsers and source maps on needs about 25 GB of memory, and the free runner has 16 GB. Release 0.5.0 failed twice with "JavaScript heap out of memory" until the workflow added a large swap file, a larger Node heap and **hidden** source maps for pushes to the production branch only. Measured on the free runner: no maps and no swap passes (about 12 GB); hidden maps need swap (about 10 GB used); splitting big vendor libraries into chunks built in about 15 minutes but changes packaging and was only smoke-tested.

- Source maps are uploaded to the error tracker from the Docker build, then deleted from the image. An upload failure fails the build. **Do not switch maps off to save memory**: production traces become unreadable.
- If the build runs out of memory again, check the swap step and heap argument in the build job first. If the client keeps growing, revisit vendor chunk splitting with a proper browser test.
- The owner's constraints: no regressions, a free solution (no paid larger runners), best-practice source maps.

## Orbit deploy proof

- The container healthcheck cannot run (the image has no `curl`; it logs "curl: not found" with exit code 0), so "healthy" is **not proof**. The notes treated an HTTP 200 on the admin page plus the rows in `_prisma_migrations` as proof. That is not enough on its own: compare the migrations the release is expected to carry against the `_prisma_migrations` rows, and require a successful row (with a finish time) for every expected migration. A failed attempt that was later marked rolled back and retried leaves a historical row without a finish time. That row is not itself a failure, so flag only unresolved rows.
- Migrations apply from the container's startup hook within about 2 seconds of boot. The deploy tool's later `prisma migrate deploy` then says "No pending migrations", which is correct, not a miss.
- The deploy tool records `HEAD` for the image app (pinned `:latest`). The notes verified the image through the label `org.opencontainers.image.revision`, which equals the release merge commit. That identifies the image only; it does not show that migrations completed.
- Follow-up recorded, not a blocker: install curl or use node or wget so the healthcheck is real.
- When a release adds Orbit migrations, regenerate `prisma/migration-manifest.json` at the cut.

## Release cuts (game and Orbit)

- Game: a release branch `release/0.5.x` gets one commit whose tree equals `universe-develop` plus the `VERSION` file, with parents the old release head and the new develop head. It is a normal push, no force. Re-cut once after fix PRs merge.
- Orbit: re-cut by merging develop into the release branch. Never force-push.
- CodeRabbit skips game release PRs (over 100 files). Findings can arrive on the release PR for already-merged code, so fix PRs go into `universe-develop`.
- Auto-version is the newest tag plus one unless `VERSION` or `package.json` is ahead.
- The notes record that a release desk pushes only on a "GO" from the checks desk plus a code-read OK, fast-forward only. The current rule is the guide's; this is history.

## The October dev train (history)

During early October the dev desk kept a "carrier" branch per repo that merged ready PR heads so work reached the dev server continuously. Facts worth keeping:

- Each push to the game carrier starts about 50 CI jobs on the saturated shared runner pool. Push only when none of ours is waiting, or when the push replaces a pending dev run. The owner chose to keep waiting for free runners and keep every test on every PR. Never cancel CI.
- The dev switch workflow builds, then switches. Its build lookup once took an **old** image run as its own and switched dev back. The fix: the new run's id must exceed every id seen before dispatch.
- Labelling a PR for dev builds the PR merged into its base. Stacked PRs (base = another feature branch) never trigger it because those bases lack the workflow. Labelling one PR removes the label from the previous holder, because there is one slot.
- Dev always builds every game image, so a batch of PRs costs the same as one (about 16 to 23 minutes).
- A game push cancels CI, e2e and dev-switch runs in flight: merge extra PRs before pushing, not after.
- Cloud containers are reclaimed when a session sits idle, so background runs die. Run long jobs inside a turn with a foreground wait loop (at most about 590 seconds a call), or in resumable chunks.
- A "safety net" test pack picked a tier per candidate (skip, quick, full). In its first baseline, 670 of 709 tests passed against 13 reported differences and 26 known gaps. The tier script's `--prs` argument is a count, not a PR number.
- The owner's early-October rules behind this: nothing built waits, and security holes and open issues never hold a feature deploy. Both are superseded by the current guide where they differ.
