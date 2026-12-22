#!/usr/bin/env node
// Checks every record: shape, cross-references, and that each status is backed by evidence.
// Usage: node tools/validate.mjs [--root <dir>] [--strict] [--base <dir>]   (--strict also fails on warnings)
// --base <dir>: a checkout of the pull request's base; status row numbers are checked against it and its history, and
// the commits the checked-out head brings in are read too (checkNumbering).
import { resolve, join } from 'node:path';
import { existsSync, statSync, realpathSync, readFileSync } from 'node:fs';
import { loadAndCheck, printProblems } from './lib/problems.mjs';
import { loadAll } from './lib/load.mjs';
import { checkNumbering, checkWatermark, issuedInFiles, boardNamedIn } from './lib/rules.mjs';
import { parseFrontMatter } from './lib/yaml.mjs';
import { validate } from './lib/schema.mjs';
import { spawnSync } from 'node:child_process';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
const root = resolve(flag('--root') ?? process.cwd());
const strict = args.includes('--strict');

const { loaded, problems } = loadAndCheck(root);
if (args.includes('--base')) {
  // The base must exist: a missing checkout would otherwise drop the comparison silently. A base without status/ (from
  // before the board) is fine: it sets no limit, and its history still bounds every number it ever held.
  const baseRoot = flag('--base') ? resolve(flag('--base')) : null;
  if (!baseRoot || !existsSync(baseRoot) || !statSync(baseRoot).isDirectory()) {
    problems.push({ level: 'error', file: String(flag('--base') ?? '--base'), path: 'base', message: 'the base checkout does not exist, so row numbers could not be compared' });
  } else {
    const base = loadAll(baseRoot);
    // A base status file that breaks its checks is judged by the base's own rules (its own schema/status.schema.json):
    // - it breaks a rule only this change adds (a tightened schema): its rows are read as parsed, shown as a warning,
    //   so a change that tightens a rule is never failed by the older board it replaces;
    // - it does not parse, or breaks the base's own rules: the base is damaged. Its rows cannot be trusted (a damaged
    //   file can hide a row, revive a retired one or carry an unchecked ask), so the comparison stops rather than guess:
    //   main is repaired under the manual exception in status/README.md rule 1.
    // Only the watermark rules are applied to the base (never the other board rules). A broken watermark on a sound
    // base is a warning: checkNumbering then compares against the HIGHEST number the base shows or its history holds.
    const badFiles = [...new Set((base.problems ?? []).filter((p) => p.level === 'error' && /^status\/[^/]+\.md$/.test(String(p.file))).map((p) => String(p.file)))];
    const ownSchema = join(baseRoot, 'schema', 'status.schema.json');
    const recovered = [];
    let damaged = false;
    for (const file of badFiles) {
      let text;
      try { text = readFileSync(join(baseRoot, file), 'utf8'); } catch (e) {
        damaged = true;
        problems.push({ level: 'error', file: `base:${file}`, path: '', message: `cannot be read (${e.code ?? e.message}), so row numbers could not be compared` });
        continue;
      }
      const why = baseDamage(text, ownSchema);
      if (why.damaged) {
        damaged = true;
        problems.push({ level: 'error', file: `base:${file}`, path: why.path, message: `${why.message} on the base, by the base's own rules, so its rows cannot be trusted and row numbers cannot be compared: repair main under the manual exception (status/README.md rule 1)` });
        continue;
      }
      for (const p of base.problems.filter((x) => x.file === file)) {
        problems.push({ ...p, level: 'warning', file: `base:${p.file}`, message: `${p.message} (in the base: a rule this change adds; the base's own rules accept it, so its rows are read as they are)` });
      }
      recovered.push({ ok: true, file, data: why.data });
    }
    if (!damaged) {
      const baseBoard = [...(base.board ?? []).filter((x) => x.ok && !badFiles.includes(x.file)), ...recovered];
      // The base's history (CI checks it out in full) holds every number ever issued there: it is the bound a broken
      // watermark cannot give, and it is read on every comparison.
      const history = readHistory(baseRoot);
      const broken = checkWatermark(baseBoard);
      for (const p of broken) problems.push({ ...p, level: 'warning', file: `base:${p.file}`, message: `${p.message} (in the base: row numbers are compared against the highest number it shows or its history holds)` });
      // Without the history the comparison is blind: a board (or its next_id) that a broken change took away looks the
      // same as one that never existed. So an unreadable history always stops the check, whatever the base shows.
      if (history.error) {
        problems.push({ level: 'error', file: 'base:status/', path: 'history', message: `the base's history could not be read (${history.error}), so the last issued row number is not known` });
      } else {
        // Rows alone never prove the watermark: a base that has (or had) rows, with no next_id on it now and none in
        // any version of its history, stops the check rather than take one past the highest row as the watermark. A
        // base that never had a board sets no limit.
        const hasRows = baseBoard.some((x) => (x.data?.items ?? []).length > 0) || history.issued > 0;
        if (hasRows && !baseBoard.some((x) => x.data?.next_id) && !history.watermarkSeen) {
          problems.push({ level: 'error', file: 'base:status/', path: 'next_id', message: 'the base has rows but no next_id, now or in any version of its history (rows alone never prove the watermark), so the last issued row number is not known: repair main under the manual exception (status/README.md rule 1)' });
        }
      }
      // The commits this change brings in (from the base commit up to the checked-out head) become history once merged,
      // with every number they name, so they are read too: CI checks out the head in full.
      const admitted = history.error ? { issued: 0 } : readAdmitted(root, baseRoot);
      if (admitted.error) {
        problems.push({ level: 'error', file: 'status/', path: 'history', message: `the commits this change brings in could not be read (${admitted.error}), so the numbers they would issue are not known` });
      }
      problems.push(...checkNumbering(baseBoard, loaded.board ?? [], { issued: history.issued ?? 0, admitted: admitted.issued ?? 0 }));
    }
  }
}
/**
 * Whether a base board file is damaged by the base's own rules: it does not parse, or breaks the base's own status
 * schema (the head's when the base has none, or one this checker cannot read). Otherwise its parsed front matter.
 */
function baseDamage(text, ownSchema) {
  let data;
  try { data = parseFrontMatter(text).data; } catch (e) { return { damaged: true, path: '', message: `does not parse (${e.message})` }; }
  let result = null;
  if (existsSync(ownSchema)) { try { result = validate(ownSchema, data); } catch { result = null; } }
  if (!result) result = validate('status.schema.json', data);
  if (result.errors.length) return { damaged: true, path: result.errors[0].path, message: `${result.errors[0].message}` };
  return { damaged: false, data };
}
/** A git runner for one folder. */
function gitIn(dir) {
  return (...a) => spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
}
/** Whether `dir` is the top of a git checkout of its own (git would otherwise find a parent checkout's history). */
function ownCheckout(dir) {
  const top = gitIn(dir)('rev-parse', '--show-toplevel');
  return top.status === 0 && realpathSync(top.stdout.trim()) === realpathSync(dir);
}
/** Why a checkout's full history cannot be read (shallow), or null. */
function shallowProblem(dir) {
  const shallow = gitIn(dir)('rev-parse', '--is-shallow-repository');
  if (shallow.status !== 0) return 'not a git checkout';
  return shallow.stdout.trim() === 'true' ? 'the checkout is shallow; fetch its full history' : null;
}
/**
 * The bound read from the base checkout's own git history of status/ (README excluded), or why it could not be read:
 * every version on every branch the base ever merged (`issued`), and whether any of them held a next_id
 * (`watermarkSeen`: rows alone never prove the watermark).
 */
function readHistory(dir) {
  if (!ownCheckout(dir)) return { error: 'not a git checkout' };
  const shallow = shallowProblem(dir);
  if (shallow) return { error: shallow };
  const read = readVersions(dir, []);
  if (read.error) return read;
  const watermarkSeen = read.texts.some((t) => boardNamedIn(t).nexts.length > 0);
  return { issued: read.issued, watermarkSeen };
}
/**
 * The bound read from the versions of the board in the commits the checked-out head adds to the base commit (the
 * base checkout's HEAD), or why they could not be read. A folder that is not a git checkout of its own has no commits
 * to bring in: only its files, which checkNumbering compares already.
 */
function readAdmitted(dir, baseDir) {
  if (!ownCheckout(dir)) return { issued: 0 };
  const shallow = shallowProblem(dir);
  if (shallow) return { error: shallow };
  const sha = gitIn(baseDir)('rev-parse', '--verify', 'HEAD^{commit}');
  if (sha.status !== 0) return { error: 'the base commit is not known' };
  const base = sha.stdout.trim();
  if (gitIn(dir)('cat-file', '-e', `${base}^{commit}`).status !== 0) return { error: "the base commit is not in this checkout's history" };
  return readVersions(dir, [`${base}..HEAD`]);
}
/** The bound read from every version of a board file in `range` (all of history when empty), or why it could not be read. */
function readVersions(dir, range) {
  const git = gitIn(dir);
  // Every version a board file had: the new side of every change to status/, merges included (each merge against each
  // parent, so a version made only while resolving a merge counts), with no history simplification.
  // -z: paths come NUL-separated and unquoted, so a board file whose name git would quote (non-ASCII) is still read.
  const log = git('log', '-z', '--format=', '--raw', '--no-abbrev', '--no-renames', '--full-history', '-m', '--root', ...range, '--', 'status/');
  if (log.status !== 0) return { error: 'git log failed' };
  const blobs = new Set();
  const fields = log.stdout.split('\0');
  for (let i = 0; i < fields.length; i++) {
    const m = /^\n*:\d+ \d+ [0-9a-f]+ ([0-9a-f]+) [A-Z]\d*$/.exec(fields[i]);
    if (!m) continue;
    const path = fields[++i] ?? '';
    // Board files are status/<name>.md, README excluded, as the loader lists them.
    if (!/^0+$/.test(m[1]) && /^status\/[^/]+\.md$/.test(path) && path !== 'status/README.md') blobs.add(m[1]);
  }
  if (!blobs.size) return { issued: 0, texts: [] };
  const cat = spawnSync('git', ['-C', dir, 'cat-file', '--batch'], { input: [...blobs].join('\n') + '\n', maxBuffer: 256 * 1024 * 1024 });
  if (cat.status !== 0) return { error: 'git cat-file failed' };
  const texts = [];
  const out = cat.stdout;
  let at = 0;
  for (let n = 0; n < blobs.size; n++) {
    if (at >= out.length) return { error: 'a board file version could not be read (missing)' };
    const nl = out.indexOf(10, at);
    const head = out.subarray(at, nl).toString('utf8').split(' ');
    if (head[1] !== 'blob') return { error: `a board file version could not be read (${head[1] ?? 'unknown'})` };
    const size = Number(head[2]);
    texts.push(out.subarray(nl + 1, nl + 1 + size).toString('utf8'));
    at = nl + 1 + size + 1;
  }
  return { issued: issuedInFiles(texts), texts };
}

printProblems(problems);
const errors = problems.filter((p) => p.level === 'error').length;
const warnings = problems.length - errors;
const count = loaded.records.length;
console.log(`\n${count} record(s), ${loaded.queue.length} queue item(s), ${loaded.imports.length} import(s): ${errors} error(s), ${warnings} warning(s).`);
process.exit(errors || (strict && warnings) ? 1 : 0);
