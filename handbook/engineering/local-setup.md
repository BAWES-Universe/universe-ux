# Local setup for checks and renders

**Revision 1 · 15 December 2026 · exported by the Claude seat under universe-ux #76 (item P7, batch 5). Label: `imported from Claude notes`.**
**Single source, historical.** Each fact comes from one Claude working note written between September and December 2026. The notes cite PR numbers and test counts that this export did not re-read on GitHub. Check the code and the repo before relying on one, and say what you checked. Nothing here is an approval, a decision or a release record.

**Historical recipes (dated September to December 2026).** The commands, reruns and workarounds below were written for the repositories and tools of that time. Before you run anything, check the repository manifest, the current workflow files and your own permissions. Do not rerun a recipe on trust. The current review checks are in [the guide, section 6](../how-we-work.md#6-checks). The release order (Orbit first, then the game) is in [the guide, section 3, step 7](../how-we-work.md#3-the-pipeline).

Replace every `<placeholder>` yourself. Use throwaway local databases and local test credentials only.

## Game repo (`workadventure-universe`)

- Work branches off `universe-develop`, which people call "develop". The default branch is `universe` (see [branches-and-release.md](branches-and-release.md)).
- Install: `npm ci --ignore-scripts` at the repo root, and again in `messages/`.
- **Protobuf output.** The `grpc-tools` binary download can be blocked in restricted networks. A workaround that earlier sessions used (verify before use):
  1. `cd messages && npm ci --ignore-scripts`
  2. `python3 -m pip install grpcio-tools`
  3. `python3 -m grpc_tools.protoc --plugin=protoc-gen-ts_proto=./node_modules/.bin/protoc-gen-ts_proto --ts_proto_out=../libs/messages/src/ts-proto-generated --ts_proto_opt=outputServices=grpc-js --ts_proto_opt=oneof=unions --ts_proto_opt=esModuleInterop=true -I ./protos protos/*.proto`
  4. Put `//@ts-nocheck` on the first line of each generated file. The output is git-ignored.
  If `messages/node_modules` cannot be installed at all, `npm i ts-proto@2.4.2` in a temp folder and point `--plugin` there. With generated protos the whole bots suite passed (5509 tests on 24 Nov).
- **Play checks** (from `play/`): `npm run typesafe-i18n` first, then typecheck, svelte-check, eslint on changed files, `prettier --check` on changed files, `vitest run <path>`. For vitest, set `PLAY_URL` to the local play address the repo's own test docs name, and leave `ADMIN_URL` empty. svelte-check needs `NODE_OPTIONS=--max-old-space-size=6144` (8192 for large runs).
- **Stale i18n types.** `play/src/i18n/i18n-types.ts` is generated and git-ignored. A fresh clone shows dozens of bogus "property does not exist" errors from svelte-check until you run `cd play && npx typesafe-i18n --no-watch`. A count of about 48 "standing" errors reported through several rounds was entirely this. After regenerating it was 0 errors. Revert the `play/.typesafe-i18n.json` rewrite that the generator makes.
- **Bots** (from `bots/`): `npx vitest run`. Run it from `bots/`, because from the root it also picks up `play/` tests that fail on a missing tsconfig. `tsc` includes test files, so compare with a baseline taken with the same generated protos. Bots has no prettier or eslint in CI. Some bots tests need a local Redis (`redis-server --daemonize yes`), otherwise they fail with connection refused.
- **Never run prettier** on `BotClient.ts` or `BotDetailView.svelte`: it reformats thousands of lines. Play prettier is enforced by CI (`prettier --check 'src/**/*.{ts,svelte}'`), so run it on the files you changed.
- Pushes to GitHub sometimes fail with "Internal Server Error": retry with growing waits and check the exit code of the push, not of the last command in a pipe.

## Orbit repo (`workadventure-universe-admin`)

- Work branches off `develop`. `main` is the release branch.
- Install: `npm ci` needs a dummy `DATABASE_URL` for the `prisma generate` postinstall (or `--ignore-scripts`). Orbit uses Prisma 7.
- Database: start a local Postgres (`service postgresql start` and wait for `pg_isready`; it stops between turns in some sandboxes, and "Can't reach database server" then means exactly that). Create a throwaway database per branch, then `npx prisma migrate deploy`. Recreate the database when two PRs differ in migrations.
- DB suites run only locally, never in CI: `ROLES_DB_TEST=yes DATABASE_URL=<local url> npx jest -i <file>`. Put `DATABASE_URL` on the same command line. Run one jest per database, never two at once, and run nothing else that touches `node_modules/.prisma` during a run. `prisma generate` in a second worktree caused about 200 false failures.
- Types: `NODE_OPTIONS=--max-old-space-size=6144 npx tsc --noEmit`. The clean baseline had 3 old test-file errors.
- Baseline test failures on a clean develop (as of late Nov): a few DB suites around ownership transfer, brick visits, brick items and computer sweeps, plus 4 suites that need a running server. A stopped run can leave ended jobs, so re-check on a freshly migrated database before calling a failure "baseline".
- Do not run `prettier --write` on Orbit `lib/` files. The repo is not prettier-formatted.
- To test a PR head: `git fetch origin pull/N/head && git checkout --detach FETCH_HEAD`, then print `git log -1`.
- **Before every push**, run `git fetch origin develop; git log HEAD..origin/develop`. On one PR, develop moved during a 40-minute suite and the miss showed only after pushing. If it moved: merge, `migrate deploy` on both test databases, `prisma generate`, run the release-manifest test, then push once.
- **Mutation checks.** Mutate each guard yourself and run three to five times before calling it killed. A builder's "all fail" claim was false once. Same-instant sweep fixtures tie on ordering, so give the target a later start time. A test that loses leadership in the first of two chained waits never reaches the second, so mutate each wait separately.

## Rendering the real component for a mock

Every visible change needs a before and after picture drawn from the real component, not a hand drawing.

- Use a throwaway vite harness in a folder such as `play/.render-check/`. Add it to `.git/info/exclude` and never commit it.
- Start vite with a loader that fixes the design-system package's extensionless imports (`node --import ./.render-check/register.mjs node_modules/vite/bin/vite.js --config <harness config>`). Use play's vite, because the root vite 3 breaks.
- A first shot is slow; 14 screenshots took about 90 seconds. Run long shoots in the background.
- The harness files themselves live in the Claude project folder and are **not public yet**. Reconstructing a harness took about 30 minutes each time, so importing the harness is worth a separate PR (batch 6).
- Artifact pages could only be published from files in the session scratch area, not from the project folder. Copy first.

## Running the whole game without Docker

The full stack can run in a container: maps (http-server), back (tsx), pusher (tsx watch), front (vite dev), iframe-api (vite build --watch), map-storage, and a small gateway that joins them on one port. It gives real phone and desktop screenshots through Playwright.

- Test room path: `/_/global/localhost:8081/tests/Areas/AreaFromTiledMap/map.json` behind the gateway.
- Editor rooms need a three-segment path (`/~/<universe>/<world>/starter.wam`), or entity collections throw. Map-storage uses fixed ports, so move the pusher.
- Vite dev serves assets under 4 KB as separate files, while the production build inlines them. Import modules before going offline in a test. The gateway must send real MIME types for sub-paths.
- iPhone emulation: override `navigator.platform` to "iPhone" to switch on the iOS-only viewport guard.
- To see a real chat bubble without Matrix, build `MatrixChatMessage` objects from fake events in the page. Import the modules by the exact URLs the app loaded (after a hot update vite adds `?t=`, and a plain import gives a second, empty manager). To compare old and new code, add a separate worktree (`git worktree add <path> origin/universe-develop`). Do not run `git checkout origin/universe-develop -- <files>` on files with uncommitted edits, because it overwrites them. Stash does nothing on committed work.
- A restricted-network session may not be able to reach a shared dev server, so check that before planning a test against it.
- Setup from scratch took about 15 minutes. The scripts are in the Claude project folder, not yet public.

## The Brick take-over screen

The take-over screen (`BrickScreen.svelte`) can be drawn alone with a render harness. Flags `offered=1|0` and `vp` switch the offer state and viewport. The harness is in the Claude folder, awaiting import.
