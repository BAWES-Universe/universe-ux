#!/usr/bin/env node
// Checks every record: shape, cross-references, and that each status is backed by evidence.
// Usage: node tools/validate.mjs [--root <dir>] [--strict] [--base <dir>]   (--strict also fails on warnings)
// --base <dir>: a checkout of the pull request's base; status row numbers are checked against it (checkNumbering).
import { resolve } from 'node:path';
import { existsSync, statSync } from 'node:fs';
import { loadAndCheck, printProblems } from './lib/problems.mjs';
import { loadAll } from './lib/load.mjs';
import { checkNumbering, checkWatermark } from './lib/rules.mjs';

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
      for (const p of checkWatermark(base.board ?? [])) problems.push({ ...p, level: 'warning', file: `base:${p.file}`, message: `${p.message} (in the base: row numbers are compared against the highest number it shows)` });
      problems.push(...checkNumbering(base.board ?? [], loaded.board ?? []));
    }
  }
}
printProblems(problems);
const errors = problems.filter((p) => p.level === 'error').length;
const warnings = problems.length - errors;
const count = loaded.records.length;
console.log(`\n${count} record(s), ${loaded.queue.length} queue item(s), ${loaded.imports.length} import(s): ${errors} error(s), ${warnings} warning(s).`);
process.exit(errors || (strict && warnings) ? 1 : 0);
