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
    // A base status file that fails its checks (it does not parse, or breaks the schema, a next_id like "SB-14"
    // included) is still counted: its rows and next_id are read from the file as the history read reads every version
    // (boardNamedIn), and the base's history bounds every number it ever held. Its problems are shown as warnings, so a
    // repair of a broken main goes through, and the push that lands the repair is checked the same way. Only a file
    // that cannot be read at all stops the comparison. A base with no board yet sets no limit. Only the watermark rules
    // are applied to the base (never the other board rules, so a change that tightens one is not failed by the old
    // board it replaces). A broken watermark on the base is a warning too: checkNumbering then compares against the
    // HIGHEST number the base shows (any next_id, any row + 1) or its history holds, which refuses every lowering and
    // still lets a repair that sets one correct next_id through.
    const badFiles = [...new Set((base.problems ?? []).filter((p) => p.level === 'error' && /^status\/[^/]+\.md$/.test(String(p.file))).map((p) => String(p.file)))];
    const recovered = [];
    const unparsed = [];
    let unreadable = false;
    for (const file of badFiles) {
      let text;
      try { text = readFileSync(join(baseRoot, file), 'utf8'); } catch (e) {
        unreadable = true;
        problems.push({ level: 'error', file: `base:${file}`, path: '', message: `cannot be read (${e.code ?? e.message}), so row numbers could not be compared` });
        continue;
      }
      for (const p of base.problems.filter((x) => x.file === file)) {
        problems.push({ ...p, level: 'warning', file: `base:${p.file}`, message: `${p.message} (in the base: its rows and next_id are read from the file line by line and compared with its history)` });
      }
      const named = boardNamedIn(text);
      const nexts = named.nexts.map((v) => Number(v.slice(3)));
      if (!named.parsed) unparsed.push(file);
      recovered.push({ ok: true, file, data: { ...(nexts.length ? { next_id: `SB-${String(Math.max(...nexts)).padStart(3, '0')}` } : {}), items: named.items } });
    }
    if (!unreadable) {
      const baseBoard = [...(base.board ?? []).filter((x) => x.ok && !badFiles.includes(x.file)), ...recovered];
      // The base's history (CI checks it out in full) holds every number ever issued there: it is the bound a broken
      // watermark cannot give, and it is read on every comparison.
      const history = readHistory(baseRoot);
      const broken = checkWatermark(baseBoard);
      for (const p of broken) problems.push({ ...p, level: 'warning', file: `base:${p.file}`, message: `${p.message} (in the base: row numbers are compared against the highest number it shows or its history holds)` });
      // Without the history the comparison is blind: a board (or its next_id) that a broken change took away looks the
      // same as one that never existed. So an unreadable history always stops the check, whatever the base shows.
      // Recovery that leaves no bound at all is not trusted: a base file that does not parse, no next_id read anywhere
      // on the base, and no number in its history means the line read may have missed the watermark itself.
      if (unparsed.length && !baseBoard.some((x) => x.data?.next_id) && !history.error && !(history.issued > 0)) {
        problems.push({ level: 'error', file: `base:${unparsed[0]}`, path: 'next_id', message: 'does not parse, and no next_id could be read from it, from any other base file or from the history, so the last issued row number is not known' });
      }
      if (history.error) {
        problems.push({ level: 'error', file: 'base:status/', path: 'history', message: `the base's history could not be read (${history.error}), so the last issued row number is not known` });
      }
      // The commits this change brings in (from the base commit up to the checked-out head) become history once merged,
      // with every number they name, so they are read too: CI checks out the head in full.
      const admitted = history.error ? { issued: 0 } : readAdmitted(root, baseRoot);
      if (admitted.error) {
        problems.push({ level: 'error', file: 'status/', path: 'history', message: `the commits this change brings in could not be read (${admitted.error}), so the numbers they would issue are not known` });
      }
      problems.push(...checkNumbering(baseBoard, loaded.board ?? [], { issued: history.issued ?? 0, admitted: admitted.issued ?? 0, known: history.known }));
    }
  }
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
/** The bound read from the base checkout's own git history of status/ (README excluded), or why it could not be read. */
function readHistory(dir) {
  if (!ownCheckout(dir)) return { error: 'not a git checkout' };
  const shallow = shallowProblem(dir);
  if (shallow) return { error: shallow };
  const read = readVersions(dir, []);
  if (read.error) return read;
  // The newest version of each row that the history holds with its fields (git log lists newest first), so a row of a
  // base file that does not parse is still compared with the ask it was issued for.
  const known = new Map();
  for (const text of read.texts) {
    const named = boardNamedIn(text);
    if (!named.parsed) continue;
    for (const it of named.items) if (!known.has(it.id) && it.asked !== undefined && it.asked_on !== undefined) known.set(it.id, { asked: it.asked, asked_on: it.asked_on, correction: it.correction });
  }
  return { issued: read.issued, known };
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
  while (at < out.length) {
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
