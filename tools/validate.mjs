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
    // Its status files must load, and its watermark must be unambiguous (one next_id, every row below it). Only the
    // watermark rules are applied to the base, so a change that tightens another board rule is never failed by the old
    // board it replaces. A base with no board yet passes both and sets no limit.
    const bad = [...(base.problems ?? []), ...checkWatermark(base.board ?? [])].filter((p) => p.level === 'error' && String(p.file).startsWith('status/'));
    for (const p of bad) problems.push({ ...p, file: `base:${p.file}`, message: `${p.message} (in the base, so row numbers could not be compared)` });
    if (!bad.length) problems.push(...checkNumbering(base.board ?? [], loaded.board ?? []));
  }
}
printProblems(problems);
const errors = problems.filter((p) => p.level === 'error').length;
const warnings = problems.length - errors;
const count = loaded.records.length;
console.log(`\n${count} record(s), ${loaded.queue.length} queue item(s), ${loaded.imports.length} import(s): ${errors} error(s), ${warnings} warning(s).`);
process.exit(errors || (strict && warnings) ? 1 : 0);
