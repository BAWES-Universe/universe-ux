#!/usr/bin/env node
// Reads the live GitHub state of every pull request the status board names and writes generated/status-github.json.
// Prints the rows whose hand-written state disagrees with GitHub (drift), so a person, agent or Brick can fix the row.
// Read-only. Never writes to GitHub. `npm run build` does the same read itself, so the hosted site is current at every deploy.
//   node tools/status-sync.mjs [--root <dir>] [--out <file>] [--summary <file>] [--github <saved read>]
// --github reuses a saved read (for example one made elsewhere) instead of asking GitHub again.
import { mkdirSync, writeFileSync, appendFileSync, readFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { loadAll } from './lib/load.mjs';
import { readGithubState, driftRows } from './lib/status-github.mjs';
import { effectiveState, countStates } from '../site/status-lib.mjs';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
const root = resolve(flag('--root') ?? process.cwd());
const outFile = resolve(flag('--out') ?? join(root, 'generated', 'status-github.json'));
const summary = flag('--summary');

const board = loadAll(root).board.filter((b) => b.ok);
const saved = flag('--github');
const gh = saved ? JSON.parse(readFileSync(resolve(saved), 'utf8')) : await readGithubState(board);
mkdirSync(dirname(outFile), { recursive: true });
writeFileSync(outFile, JSON.stringify(gh, null, 2) + '\n');

const drift = driftRows(board, gh, effectiveState);
const c = countStates(board.map((b) => b.data), gh);
const lines = [
  `### Status board, GitHub read at ${gh.read_at} (${gh.calls} reads${gh.complete ? '' : ', INCOMPLETE'})`,
  '',
  `Rows ${c.rows}: ${Object.entries(c.by_state).map(([k, v]) => `${k} ${v}`).join(', ')}. Looks lost: ${c.lost}.`,
  '',
  drift.length ? `**${drift.length} row(s) say one thing and GitHub another.** Update the row's \`state\` (and its waiting and next step):` : 'Every row with a PR agrees with GitHub.',
  ...drift.map((d) => `- ${d.id} (${d.section}) "${d.title}": written \`${d.written}\`, GitHub says \`${d.github}\``),
  ...(gh.errors.length ? ['', 'Not read:', ...gh.errors.map((e) => `- ${e}`)] : []),
];
console.log(lines.join('\n'));
if (summary) appendFileSync(summary, lines.join('\n') + '\n');
