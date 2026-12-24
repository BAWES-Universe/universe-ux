#!/usr/bin/env node
// Reads the live GitHub state of every pull request the status board names and writes generated/status-github.json.
// Prints the rows whose hand-written state disagrees with GitHub (drift), so a person, agent or Brick can fix the row.
// Read-only. Never writes to GitHub. `npm run build` does the same read itself, so the hosted site is current at every deploy.
//   node tools/status-sync.mjs [--root <dir>] [--out <file>] [--summary <file>] [--github <saved read>] [--work-only]
// --github reuses a saved read (for example one made elsewhere) instead of asking GitHub again.
// --work-only leaves out the picture references only "What's new" uses: the comparison does not rest on them, and the
// reads count against the same hourly limit as a build.
import { mkdirSync, writeFileSync, appendFileSync, readFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { loadAll } from './lib/load.mjs';
import { readGithubState, driftReport, scopeToBoard } from './lib/status-github.mjs';
import { checkModel } from './lib/rules.mjs';
import { effectiveState, countStates } from '../site/status-lib.mjs';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
const root = resolve(flag('--root') ?? process.cwd());
const outFile = resolve(flag('--out') ?? join(root, 'generated', 'status-github.json'));
const summary = flag('--summary');

const model = loadAll(root);
// The report speaks for the board as written, so a board file that fails its checks is named, left out of the read and
// the counts, and no agreement is claimed.
const boardProblems = [...model.problems, ...checkModel(model, root)].filter((p) => p.level === 'error' && /^status\//.test(p.file));
const failing = new Set(boardProblems.map((p) => p.file));
const board = model.board.filter((b) => b.ok && !failing.has(b.file));
const saved = flag('--github');
// A saved read only speaks for the PRs it holds: one made before a PR was added is marked incomplete.
const pictures = !args.includes('--work-only');
const gh = scopeToBoard(saved ? JSON.parse(readFileSync(resolve(saved), 'utf8')) : await readGithubState(board, { pictures }), board, { pictures });
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(gh, null, 2) + '\n');

const lines = driftReport(board, gh, effectiveState, countStates, boardProblems);
console.log(lines.join('\n'));
if (summary) appendFileSync(summary, lines.join('\n') + '\n');
if (boardProblems.length) process.exitCode = 1;
