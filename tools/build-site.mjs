#!/usr/bin/env node
// Builds the static viewer into dist/: the site files, the generated data, and the cleaned pictures.
// Refuses to build from records that fail validation. Deploying dist/ is a separate step (not done here).
// The status board's pull request states are read from GitHub here (read-only, best effort), so every deploy shows
// GitHub's current state. --no-sync (or UX_STATUS_SYNC=off) skips the read; --github <file> uses a saved read instead.
// Save that read without status-sync's --work-only: such a read lacks the pictures What's new needs.
//   node tools/build-site.mjs [--root <dir>] [--out <dir>] [--no-sync] [--github <file>]
import { mkdirSync, writeFileSync, cpSync, copyFileSync, rmSync, statSync, readFileSync } from 'node:fs';
import { resolve, join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAndCheck, printProblems } from './lib/problems.mjs';
import { generateAll } from './lib/generate.mjs';
import { publicView, verifyBuild, PICTURE_EXT, SITE_FILES } from './lib/publish.mjs';
import { buildHeadersFile, checkHeadersFile } from './lib/policy.mjs';
import { readGithubState, boardPrNumbers, scopeToBoard } from './lib/status-github.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
const root = resolve(flag('--root') ?? join(HERE, '..'));
const out = resolve(flag('--out') ?? join(root, 'dist'));
// A saved GitHub read is read before anything is cleared: it may sit inside the output folder (a previous build's
// data/status-github.json), which the build deletes. A file that cannot be read stops the build with nothing changed.
// A file that parses but is not shaped like a read (null, a list, errors that are not a list, prs or repos that are
// not objects) stops it the same way. With --github given, the build never falls back to a live read.
const useSaved = args.includes('--github');
let savedGithub = null;
if (useSaved) {
  const stop = (why) => { console.error(`Not building: the saved GitHub read could not be read (${String(why).slice(0, 200)}).`); process.exit(1); };
  if (!flag('--github')) stop('--github needs a file');
  try { savedGithub = JSON.parse(readFileSync(resolve(flag('--github')), 'utf8')); } catch (e) { stop(e?.message ?? e); }
  const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
  if (!isObject(savedGithub)) stop('it is not a JSON object');
  if (!Array.isArray(savedGithub.errors)) stop('`errors` is not a list');
  for (const k of ['prs', 'repos']) if (!isObject(savedGithub[k])) stop(`\`${k}\` is not an object`);
}

const { loaded, problems } = loadAndCheck(root);
printProblems(problems.filter((p) => p.level === 'error'));
if (problems.some((p) => p.level === 'error')) { console.error('Not building: fix the records first.'); process.exit(1); }

// Only what may be public: records marked `public: no` are left out, and only pictures that included records name are copied.
const view = publicView(loaded, root);
if (view.problems.length) {
  printProblems(view.problems);
  rmSync(out, { recursive: true, force: true }); // an older build must not stay behind to be served
  console.error('Not building: a public record points at a record that is held back (public: no).');
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'data'), { recursive: true });
for (const f of SITE_FILES) cpSync(join(HERE, '..', 'site', f), join(out, f));
// The host's headers come from the same module the local server uses, and must fit the host's limits.
const headers = buildHeadersFile(SITE_FILES);
const headerProblems = checkHeadersFile(headers);
if (headerProblems.length) { for (const p of headerProblems) console.error(`ERROR  ${p}`); rmSync(out, { recursive: true, force: true }); console.error('Not building: _headers does not fit the host limits.'); process.exit(1); }
writeFileSync(join(out, '_headers'), headers);
const files = generateAll(view.loaded);
for (const [name, text] of Object.entries(files)) writeFileSync(join(out, 'data', name), text);
// GitHub's state for the board's PRs. Never blocks the build: if it cannot be read, the page says so and shows the written states.
let github = { read_at: null, complete: false, calls: 0, errors: ['not read in this build'], repos: {}, prs: {} };
const board = view.loaded.board.filter((b) => b.ok);
if (useSaved) {
  github = savedGithub;
} else if (!args.includes('--no-sync') && process.env.UX_STATUS_SYNC !== 'off' && Object.keys(boardPrNumbers(board)).length) {
  try { github = await readGithubState(board); } catch (e) { github.errors = [String(e?.message ?? e).slice(0, 200)]; }
  console.log(`Status board: GitHub read ${github.complete ? 'complete' : 'INCOMPLETE'} (${github.calls} reads)${github.errors.length ? ': ' + github.errors.join('; ') : ''}`);
}
// Only what the current board names is published, field by field, whether the read is live or saved.
github = scopeToBoard(github, board); // always, also for a saved read without a read time
writeFileSync(join(out, 'data', 'status-github.json'), JSON.stringify(github, null, 2) + '\n');
let pictures = 0;
for (const rel of [...view.media].sort()) {
  const from = join(root, rel);
  if (!PICTURE_EXT.has(extname(rel).toLowerCase()) || !statSync(from).isFile()) continue;
  mkdirSync(dirname(join(out, rel)), { recursive: true });
  copyFileSync(from, join(out, rel)); // follows a link, so the build holds the picture itself
  pictures++;
}
// The finished output is checked against the allowlist before anything can be served from it.
const leaks = verifyBuild(out, { media: new Set([...view.media].filter((m) => PICTURE_EXT.has(extname(m).toLowerCase()) && statSync(join(root, m)).isFile())), withheld: view.withheld });
if (leaks.length) { for (const l of leaks) console.error(`ERROR  ${l}`); rmSync(out, { recursive: true, force: true }); console.error('Not publishing: the build holds something that is not allowlisted.'); process.exit(1); }
console.log(`Built ${out}: ${view.loaded.records.length} record(s)${view.withheld.length ? ` (${view.withheld.length} held back)` : ''}, ${pictures} picture(s), data/ ${[...Object.keys(files), 'status-github.json'].join(', ')}`);
