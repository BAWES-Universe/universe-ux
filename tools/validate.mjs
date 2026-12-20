#!/usr/bin/env node
// Checks every record: shape, cross-references, and that each status is backed by evidence.
// Usage: node tools/validate.mjs [--root <dir>] [--strict] [--base <dir>]   (--strict also fails on warnings)
// --base <dir>: a checkout of the pull request's base; status row numbers are checked against it (checkNumbering).
import { resolve } from 'node:path';
import { existsSync, statSync, realpathSync } from 'node:fs';
import { loadAndCheck, printProblems } from './lib/problems.mjs';
import { loadAll } from './lib/load.mjs';
import { checkNumbering, checkWatermark, issuedInFiles } from './lib/rules.mjs';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
const root = resolve(flag('--root') ?? process.cwd());
const strict = args.includes('--strict');

const { loaded, problems } = loadAndCheck(root);
if (args.includes('--base')) {
  // The base must be readable: a missing checkout, or a base status file that fails its own checks, would otherwise
  // drop the comparison silently. A base without status/ (from before the board) is fine: it sets no limit.
  const baseRoot = flag('--base') ? resolve(flag('--base')) : null;
  if (!baseRoot || !existsSync(baseRoot) || !statSync(baseRoot).isDirectory()) {
    problems.push({ level: 'error', file: String(flag('--base') ?? '--base'), path: 'base', message: 'the base checkout does not exist, so row numbers could not be compared' });
  } else {
    const base = loadAll(baseRoot);
    // Its status files must load: rows in a file that does not load cannot be counted, so the comparison stops there.
    // A base with no board yet sets no limit. Only the watermark rules are applied to the base (never the other board
    // rules, so a change that tightens one is not failed by the old board it replaces). A broken watermark on the base
    // is reported as a warning, not a stop: checkNumbering then compares against the HIGHEST number the base shows (any
    // next_id, any row + 1), which refuses every lowering and still lets a repair that sets one correct next_id through.
    const bad = (base.problems ?? []).filter((p) => p.level === 'error' && String(p.file).startsWith('status/'));
    for (const p of bad) problems.push({ ...p, file: `base:${p.file}`, message: `${p.message} (in the base, so row numbers could not be compared)` });
    if (!bad.length) {
      // The base's history (CI checks it out in full) holds every number ever issued there: it is the bound a broken
      // watermark cannot give, and it is read on every comparison.
      const history = readHistory(baseRoot);
      const broken = checkWatermark(base.board ?? []);
      for (const p of broken) problems.push({ ...p, level: 'warning', file: `base:${p.file}`, message: `${p.message} (in the base: row numbers are compared against the highest number it shows or its history holds)` });
      // Without the history the comparison is blind: a board (or its next_id) that a broken change took away looks the
      // same as one that never existed. So an unreadable history always stops the check, whatever the base shows.
      if (history.error) {
        problems.push({ level: 'error', file: 'base:status/', path: 'history', message: `the base's history could not be read (${history.error}), so the last issued row number is not known` });
      }
      problems.push(...checkNumbering(base.board ?? [], loaded.board ?? [], { issued: history.issued ?? 0 }));
    }
  }
}
/** The bound read from the base checkout's own git history of status/ (README excluded), or why it could not be read. */
function readHistory(dir) {
  const git = (...a) => spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  // The base must be a checkout of its own: git would otherwise find a parent checkout and read the wrong history.
  const top = git('rev-parse', '--show-toplevel');
  if (top.status !== 0 || realpathSync(top.stdout.trim()) !== realpathSync(dir)) return { error: 'not a git checkout' };
  const shallow = git('rev-parse', '--is-shallow-repository');
  if (shallow.status !== 0) return { error: 'not a git checkout' };
  if (shallow.stdout.trim() === 'true') return { error: 'the checkout is shallow; fetch its full history' };
  // Every version a board file ever had on the base: the new side of every change to status/, merges included (each
  // merge against each parent, so a version made only while resolving a merge counts), with no history simplification.
  const log = git('log', '--format=', '--raw', '--no-abbrev', '--no-renames', '--full-history', '-m', '--root', '--', 'status/');
  if (log.status !== 0) return { error: 'git log failed' };
  const blobs = new Set();
  for (const line of log.stdout.split('\n')) {
    const m = /^:\d+ \d+ [0-9a-f]+ ([0-9a-f]+) [A-Z]\d*\t(.+)$/.exec(line);
    // Board files are status/<name>.md, README excluded, as the loader lists them.
    if (m && !/^0+$/.test(m[1]) && /^status\/[^/]+\.md$/.test(m[2]) && m[2] !== 'status/README.md') blobs.add(m[1]);
  }
  if (!blobs.size) return { issued: 0 };
  const cat = spawnSync('git', ['-C', dir, 'cat-file', '--batch'], { input: [...blobs].join('\n') + '\n', maxBuffer: 256 * 1024 * 1024 });
  if (cat.status !== 0) return { error: 'git cat-file failed' };
  const texts = [];
  const out = cat.stdout;
  let at = 0;
  while (at < out.length) {
    const nl = out.indexOf(10, at);
    const head = out.subarray(at, nl).toString('utf8').split(' ');
    if (head[1] !== 'blob') return { error: `a board file version could not be read (${head[1] ?? 'unknown'})` };
    const size = Number(head[2]);
    texts.push(out.subarray(nl + 1, nl + 1 + size).toString('utf8'));
    at = nl + 1 + size + 1;
  }
  return { issued: issuedInFiles(texts) };
}

printProblems(problems);
const errors = problems.filter((p) => p.level === 'error').length;
const warnings = problems.length - errors;
const count = loaded.records.length;
console.log(`\n${count} record(s), ${loaded.queue.length} queue item(s), ${loaded.imports.length} import(s): ${errors} error(s), ${warnings} warning(s).`);
process.exit(errors || (strict && warnings) ? 1 : 0);
