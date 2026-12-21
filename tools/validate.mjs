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
    // The base's history (CI checks it out in full) holds every number ever issued there: it is the bound a broken
    // watermark cannot give, and it is read on every comparison.
    const history = readHistory(baseRoot);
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
      const rows = [...named.items];
      const nexts = named.nexts.map((v) => Number(v.slice(3)));
      if (!named.parsed) {
        unparsed.push(file);
        // A file that does not parse cannot say which rows it still holds (a lost closing --- hides them all). Its
        // rows are the ones its text still names plus those of its last readable version on the base branch, but only
        // the number is carried over: what a row holds is compared with the newest version of it on the base branch
        // (`known`), which may sit in another file it moved to. A number the base branch's readable history last saw
        // dropped (taken off a readable file, or its file deleted) stays retired: the damaged text or an older snapshot
        // never brings it back as a continuing row. Its number still counts as issued (the history bound holds it).
        const good = history.lastGood?.get(file);
        const named2 = [...rows.map((r) => r.id), ...(good?.items ?? []).map((it) => it.id)];
        rows.length = 0;
        for (const id of new Set(named2)) if (!history.retired?.has(id)) rows.push({ id });
        for (const v of good?.nexts ?? []) nexts.push(Number(v.slice(3)));
      }
      recovered.push({ ok: true, file, data: { ...(nexts.length ? { next_id: `SB-${String(Math.max(...nexts)).padStart(3, '0')}` } : {}), items: rows } });
    }
    if (!unreadable) {
      const baseBoard = [...(base.board ?? []).filter((x) => x.ok && !badFiles.includes(x.file)), ...recovered];
      const broken = checkWatermark(baseBoard);
      for (const p of broken) problems.push({ ...p, level: 'warning', file: `base:${p.file}`, message: `${p.message} (in the base: row numbers are compared against the highest number it shows or its history holds)` });
      // Without the history the comparison is blind: a board (or its next_id) that a broken change took away looks the
      // same as one that never existed. So an unreadable history always stops the check, whatever the base shows.
      // Recovery that never read a watermark is not trusted: a base file that does not parse, and no next_id read
      // anywhere on the base or in any version of its history, means the line read may have missed the watermark itself
      // (a bound from rows alone is not a watermark).
      if (unparsed.length && !baseBoard.some((x) => x.data?.next_id) && !history.error && !history.watermarkSeen) {
        problems.push({ level: 'error', file: `base:${unparsed[0]}`, path: 'next_id', message: 'does not parse, and no next_id could be read from it, from any other base file or from any version in the history (rows alone never prove the watermark), so the last issued row number is not known' });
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
/**
 * The bound read from the base checkout's own git history of status/ (README excluded), or why it could not be read.
 * The bound comes from every version on every branch the base ever merged (`issued`). What a row was issued for
 * (`known`: its newest asked / asked_on / correction) and the last readable version of each board file (`lastGood`:
 * path -> what it names) come only from the base branch's own snapshots: the first-parent line, where each version is
 * the state the base branch itself held. A side branch's older copy of a row, or a draft that reused a number in another
 * file, never decides what a row holds, whatever order git lists them in.
 */
function readHistory(dir) {
  if (!ownCheckout(dir)) return { error: 'not a git checkout' };
  const shallow = shallowProblem(dir);
  if (shallow) return { error: shallow };
  const read = readVersions(dir, []);
  if (read.error) return read;
  const main = readVersions(dir, [], { firstParent: true });
  if (main.error) return main;
  const known = new Map();
  const lastGood = new Map();
  // Newest first along the first-parent line: the first readable version of a file is its last good snapshot.
  // A deletion newer than any readable version ends the file's line: nothing behind it comes back (null).
  for (const { path, text, deleted } of main.versions) {
    if (deleted) { if (!lastGood.has(path)) lastGood.set(path, null); continue; }
    const named = boardNamedIn(text);
    if (!named.parsed) continue;
    if (!lastGood.has(path)) lastGood.set(path, named);
    for (const it of named.items) if (!known.has(it.id) && it.asked !== undefined && it.asked_on !== undefined) known.set(it.id, { asked: it.asked, asked_on: it.asked_on, correction: it.correction });
  }
  // What the readable history last saw of each number, file by file in commit order (oldest first): held, or dropped
  // (a readable version of the file without it, or the file deleted). A version that does not parse says nothing.
  // A number whose newest such event is a drop is retired; in one commit a hold wins (a row moved between files).
  const last = new Map(); // id -> { at, held }
  const see = (id, at, held) => { const e = last.get(id); if (!e || at < e.at || (at === e.at && held)) last.set(id, { at, held }); };
  const byPath = new Map();
  for (const v of main.versions) { if (!byPath.has(v.path)) byPath.set(v.path, []); byPath.get(v.path).push(v); }
  for (const list of byPath.values()) {
    let before = new Set();
    for (const v of [...list].reverse()) {
      if (v.deleted) { for (const id of before) see(id, v.at, false); before = new Set(); continue; }
      const named = boardNamedIn(v.text);
      if (!named.parsed) continue;
      const now = new Set(named.items.map((it) => it.id));
      for (const id of now) see(id, v.at, true);
      for (const id of before) if (!now.has(id)) see(id, v.at, false);
      before = now;
    }
  }
  const retired = new Set([...last].filter(([, e]) => !e.held).map(([id]) => id));
  // Whether any version anywhere in the history held a readable next_id (rows alone never prove the watermark).
  const watermarkSeen = read.texts.some((t) => boardNamedIn(t).nexts.length > 0);
  return { issued: read.issued, known, lastGood, retired, watermarkSeen };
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
/**
 * Every version of a board file in `range` (all of history when empty) with the bound they name, or why they could
 * not be read. `versions` lists { path, at, text } (or { path, at, deleted } for a deletion) newest first; `at` counts
 * commits from the newest (0). With `firstParent`, only the base branch's own line is
 * read, each merge against its first parent (the state the branch held after it).
 */
function readVersions(dir, range, { firstParent = false } = {}) {
  const git = gitIn(dir);
  // Every version a board file had: the new side of every change to status/, merges included (each merge against each
  // parent, so a version made only while resolving a merge counts), with no history simplification.
  // -z: paths come NUL-separated and unquoted, so a board file whose name git would quote (non-ASCII) is still read.
  const walk = firstParent ? ['--first-parent', '--diff-merges=first-parent'] : ['--full-history', '-m'];
  const log = git('log', '-z', '--format=commit %H', '--raw', '--no-abbrev', '--no-renames', ...walk, '--root', ...range, '--', 'status/');
  if (log.status !== 0) return { error: 'git log failed' };
  const order = [];
  let commit = -1; // the commit a version belongs to: 0 is the newest
  const fields = log.stdout.split('\0');
  for (let i = 0; i < fields.length; i++) {
    if (/^\n*commit [0-9a-f]+$/.test(fields[i])) { commit++; continue; }
    const m = /^\n*:\d+ \d+ [0-9a-f]+ ([0-9a-f]+) [A-Z]\d*$/.exec(fields[i]);
    if (!m) continue;
    const path = fields[++i] ?? '';
    // Board files are status/<name>.md, README excluded, as the loader lists them.
    if (!/^status\/[^/]+\.md$/.test(path) || path === 'status/README.md') continue;
    // A deletion (no new blob) names no number, but it is kept in `versions`: it ends a file's line for recovery.
    order.push({ blob: /^0+$/.test(m[1]) ? null : m[1], path, at: commit });
  }
  const blobs = [...new Set(order.filter((v) => v.blob).map((v) => v.blob))];
  if (!blobs.length) return { issued: 0, texts: [], versions: order.map((v) => ({ path: v.path, at: v.at, deleted: true })) };
  const cat = spawnSync('git', ['-C', dir, 'cat-file', '--batch'], { input: blobs.join('\n') + '\n', maxBuffer: 256 * 1024 * 1024 });
  if (cat.status !== 0) return { error: 'git cat-file failed' };
  const byBlob = new Map();
  const out = cat.stdout;
  let at = 0;
  for (const blob of blobs) {
    if (at >= out.length) return { error: 'a board file version could not be read (missing)' };
    const nl = out.indexOf(10, at);
    const head = out.subarray(at, nl).toString('utf8').split(' ');
    if (head[1] !== 'blob') return { error: `a board file version could not be read (${head[1] ?? 'unknown'})` };
    const size = Number(head[2]);
    byBlob.set(blob, out.subarray(nl + 1, nl + 1 + size).toString('utf8'));
    at = nl + 1 + size + 1;
  }
  const texts = blobs.map((b) => byBlob.get(b));
  return { issued: issuedInFiles(texts), texts, versions: order.map((v) => (v.blob ? { path: v.path, at: v.at, text: byBlob.get(v.blob) } : { path: v.path, at: v.at, deleted: true })) };
}

printProblems(problems);
const errors = problems.filter((p) => p.level === 'error').length;
const warnings = problems.length - errors;
const count = loaded.records.length;
console.log(`\n${count} record(s), ${loaded.queue.length} queue item(s), ${loaded.imports.length} import(s): ${errors} error(s), ${warnings} warning(s).`);
process.exit(errors || (strict && warnings) ? 1 : 0);
