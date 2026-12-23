#!/usr/bin/env node
// Checks every record: shape, cross-references, and that each status is backed by evidence.
// Usage: node tools/validate.mjs [--root <dir>] [--strict] [--base <dir>]   (--strict also fails on warnings)
// --base <dir>: a checkout of the pull request's base; status row numbers are checked against it and its history, and
// the commits the checked-out head brings in are read too (checkNumbering).
import { resolve, join } from 'node:path';
import { existsSync, statSync, realpathSync, readFileSync, readdirSync, mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { loadAndCheck, printProblems } from './lib/problems.mjs';
import { loadAll, notRegular, boardRootProblem, MAX_TEXT } from './lib/load.mjs';
import { checkNumbering, checkWatermark, checkHistoryIdentity, issuedInFiles, boardNamedIn, identityStep } from './lib/rules.mjs';
// History is read a bounded batch at a time (see eachBlob): at most this many blobs, and about this many bytes, per git call.
const BATCH_BLOBS = 64;
const BATCH_BYTES = 32 * 1024 * 1024;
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
    // Every base status file is judged by the base's own rules (its own schema/status.schema.json; today's when it has
    // none, or one this checker cannot read):
    // - it breaks a rule only this change adds (a tightened schema): its rows are read as parsed, shown as a warning,
    //   so a change that tightens a rule is never failed by the older board it replaces;
    // - it cannot be read, does not parse, or breaks the base's own rules: the base is damaged. Nothing is taken from
    //   a damaged board (it can hide a row, revive a retired one or carry an unchecked ask). The comparison uses the
    //   newest version on the base's first-parent line whose every board file is sound by that version's own rules
    //   (status/README.md rule 1): its rows keep their identity, and any other row below the history bound is new.
    // Only the watermark rules are applied to the base (never the other board rules). A broken watermark on a sound
    // base is a warning: checkNumbering then compares against the HIGHEST number the base shows or its history holds.
    const tip = judgeTip(baseRoot);
    let baseBoard = tip.board;
    let blocked = false;
    if (tip.damage.length) {
      const sound = lastSound(baseRoot);
      for (const d of tip.damage) {
        problems.push({ level: 'warning', file: `base:${d.file}`, path: d.path, message: `${d.message} on the base, by the base's own rules, so nothing is taken from its board: row numbers are compared against ${sound.board ? `the newest sound version of the base (${sound.back} commit(s) back on its first-parent line)` : 'no version (see the error)'} and the base's history` });
      }
      if (sound.error) {
        blocked = true;
        problems.push({ level: 'error', file: 'base:status/', path: 'history', message: `the base is damaged and ${sound.error}, so row numbers cannot be compared: repair main under the manual exception (status/README.md rule 1)` });
      } else {
        baseBoard = sound.board;
        if (sound.retired.size) problems.push({ level: 'warning', file: 'base:status/', path: 'items', message: `${[...sound.retired].sort().join(', ')} ${sound.retired.size === 1 ? 'was' : 'were'} taken off by a readable version newer than the sound one, so ${sound.retired.size === 1 ? 'it stays' : 'they stay'} retired` });
      }
    } else {
      const badFiles = new Set((base.problems ?? []).filter((p) => p.level === 'error' && /^status\/[^/]+\.md$/.test(String(p.file))).map((p) => String(p.file)));
      for (const p of (base.problems ?? []).filter((x) => badFiles.has(String(x.file)))) {
        problems.push({ ...p, level: 'warning', file: `base:${p.file}`, message: `${p.message} (in the base: a rule this change adds; the base's own rules accept it, so its rows are read as they are)` });
      }
    }
    if (!blocked) {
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
      // with every number they name, so they are read too: CI checks out the head in full, at the top of its own checkout.
      const admitted = history.error ? null : readAdmitted(root, baseRoot);
      if (admitted?.error) {
        problems.push({ level: 'error', file: 'status/', path: 'history', message: `the commits this change brings in could not be read (${admitted.error}), so the numbers they would issue are not known` });
      }
      problems.push(...checkNumbering(baseBoard, loaded.board ?? [], { issued: history.issued ?? 0, admitted: admitted?.issued ?? 0 }));
      // A merge keeps every version the change's commits hold, so a number must name one ask across all of them too.
      if (admitted?.texts) problems.push(...checkHistoryIdentity(baseBoard, loaded.board ?? [], admitted.texts, { issued: history.issued ?? 0 }));
    }
  }
}
/** The board file names a folder or commit holds, as the loader lists them: status/<name>.md, README excluded. */
function BOARD_FILE(path) { return /^status\/[^/]+\.md$/.test(path) && path !== 'status/README.md'; }
/**
 * The base checkout's board as it stands, each file judged by the base's own schema: `board` (sound files, parsed) and
 * `damage` (files that cannot be read, do not parse, or break those rules).
 */
function judgeTip(dir) {
  const ownSchema = join(dir, 'schema', 'status.schema.json');
  // The board root itself must be a folder, as history keeps it: a linked status/ is never followed.
  const rootKind = boardRootProblem(dir);
  if (rootKind) return { board: [], damage: [{ file: 'status/', path: '', message: `cannot be read (${rootKind}, not a folder)` }] };
  const names = existsSync(join(dir, 'status')) ? readdirSync(join(dir, 'status')).filter((f) => f.endsWith('.md') && f !== 'README.md').sort() : [];
  const board = []; const damage = [];
  for (const name of names) {
    const file = `status/${name}`;
    let text;
    // Read as history reads it: a link is not a regular file (git keeps it as mode 120000, which no version can count
    // as sound), so the checkout's link is never followed, wherever it points.
    const kind = notRegular(join(dir, file));
    if (kind) { damage.push({ file, path: '', message: `cannot be read (${kind}, not a regular file)` }); continue; }
    try { text = readFileSync(join(dir, file), 'utf8'); } catch (e) { damage.push({ file, path: '', message: `cannot be read (${e.code ?? e.message})` }); continue; }
    const why = baseDamage(text, ownSchema);
    if (why.damaged) damage.push({ file, path: why.path, message: why.message });
    else board.push({ ok: true, file, data: why.data });
  }
  // Two rows with one number (in one file or two) leave it unknown which ask the number belongs to: the board is
  // damaged, so its rows are not taken as the numbers' identity.
  const twice = twiceNamed(board);
  if (twice) damage.push({ file: 'status/', path: 'items', message: `names row ${twice} twice` });
  return { board, damage };
}
/** The first row number a board names more than once, or null. */
function twiceNamed(board) {
  const seen = new Set();
  for (const f of board) for (const row of f.data?.items ?? []) {
    const id = row && typeof row === 'object' ? row.id : undefined;
    if (typeof id !== 'string') continue;
    if (seen.has(id)) return id;
    seen.add(id);
  }
  return null;
}
/**
 * The newest version on the base checkout's first-parent line (its own line of main, merges entered from their
 * first parent) whose every board file is sound by that version's own schema: `board` and how many commits `back`
 * it is, or why there is none.
 */
function lastSound(dir) {
  if (!ownCheckout(dir)) return { error: 'its history could not be read (not a git checkout)' };
  const shallow = shallowProblem(dir);
  if (shallow) return { error: `its history could not be read (${shallow})` };
  const git = gitIn(dir);
  const line = git('rev-list', '--first-parent', 'HEAD');
  if (line.status !== 0) return { error: `its history could not be read (git rev-list failed: ${failure(line)})` };
  const work = mkdtempSync(join(tmpdir(), 'ux-sound-'));
  try {
    const commits = line.stdout.split('\n').filter(Boolean);
    // Readable versions newer than the sound one (carryForward): a row a sound file of theirs took off (or a deleted file
    // took away) stays retired, and a newer readable ask or date is kept, so damage elsewhere in the same commit can
    // neither bring a removed row back nor roll a correction back through the older version.
    const newer = [];
    for (const [back, commit] of commits.entries()) {
      // A version whose status is not a folder (a link, a file) keeps no board file git can show: not sound.
      const top = git('ls-tree', '-z', '--full-tree', commit, '--', 'status');
      if (top.status !== 0) return { error: `its history could not be read (git ls-tree failed: ${failure(top)})` };
      if (top.stdout.split('\0').filter(Boolean).some((e) => e.slice(e.indexOf('\t') + 1) === 'status' && e.split(' ')[1] !== 'tree')) continue;
      const tree = git('ls-tree', '-z', '--full-tree', commit, '--', 'status/', 'schema/');
      if (tree.status !== 0) return { error: `its history could not be read (git ls-tree failed: ${failure(tree)})` };
      const entries = tree.stdout.split('\0').filter(Boolean).map((e) => { const cut = e.indexOf('\t'); const [mode, type, blob] = e.slice(0, cut).split(' '); return { mode, type, blob, path: e.slice(cut + 1) }; });
      const files = entries.filter((e) => BOARD_FILE(e.path));
      const schemas = entries.filter((e) => /^schema\/[^/]+\.json$/.test(e.path) && e.type === 'blob');
      // A board file that is not a regular file in this version (a link, a folder) cannot be read: not sound. Git
      // records a regular file as 100644 or, with the executable bit, 100755; the loader reads both.
      const regular = files.filter((e) => e.type === 'blob' && /^100(?:644|755)$/.test(e.mode));
      const texts = catBlobs(dir, [...regular, ...schemas].map((e) => e.blob));
      if (texts.error) return { error: `its history could not be read (${texts.error})` };
      const at = join(work, String(back));
      mkdirSync(join(at, 'schema'), { recursive: true });
      schemas.forEach((e, i) => writeFileSync(join(at, e.path), texts.list[regular.length + i]));
      const board = [];
      const held = new Map();
      for (const [i, e] of regular.entries()) {
        const why = baseDamage(texts.list[i], join(at, 'schema', 'status.schema.json'));
        if (why.damaged) continue;
        board.push({ ok: true, file: e.path, data: why.data });
        held.set(e.path, Array.isArray(why.data.items) ? why.data.items : []);
      }
      // A version that names one row number twice is not evidence of which ask that number belongs to.
      if (board.length === files.length && !twiceNamed(board)) return { back, ...carryForward(board, newer) };
      newer.push({ rows: held, present: new Set(files.map((e) => e.path)) });
    }
    return { error: 'no version on its first-parent line has a sound board' };
  } finally { rmSync(work, { recursive: true, force: true }); }
}
/**
 * The sound version's board carried forward through the readable parts of every newer first-parent version (`newer`,
 * newest first), oldest to newest: a row a sound file of a newer commit lists moves to that file and takes its ask and
 * date when the numbering rule allows that step (unchanged, or a recorded correction); any other claim is unverified, so
 * the row keeps its last verified ask, date and section; a row two entries of that commit list keeps its last
 * unambiguous ask, date and section, since that commit does not say which is the number's; whatever any other section
 * claims, the row is retired when the section that last held it is gone there or readable without it; otherwise (that
 * section unreadable, or still listing it) it is kept as it was.
 * Returns the board with those identities and the retired numbers left out, and the retired numbers.
 */
function carryForward(board, newer) {
  const state = new Map();
  for (const f of board) for (const row of f.data?.items ?? []) if (typeof row?.id === 'string') state.set(row.id, { file: f.file, row });
  const retired = new Set();
  for (const ev of [...newer].reverse()) {
    const listed = new Map();
    const twice = new Set();
    for (const [path, items] of ev.rows) for (const row of items) if (typeof row?.id === 'string') (listed.has(row.id) ? twice.add(row.id) : listed.set(row.id, { file: path, row }));
    for (const [id, now] of state) {
      const seen = listed.get(id);
      // Named twice there: that commit does not say which ask the number has, so neither claim is followed; the row keeps
      // its last ask, date and section, and that section can still take it off below.
      // A readable entry is followed (a move, a new ask or date) only through a step the numbering rule allows (unchanged,
      // or a recorded correction). Any other claim is unverified: it neither becomes the number's ask nor takes the row
      // over, so the row stays where and as it was last verified, and only that section can take it off.
      if (!twice.has(id) && seen && ['same', 'corrected'].includes(identityStep(now.row, seen.row).step)) { state.set(id, seen); continue; }
      // That section takes it off when it is gone, or readable without the row, whatever another section claims.
      const home = ev.rows.get(now.file);
      if (!ev.present.has(now.file) || (home && !home.some((r) => r?.id === id))) { retired.add(id); state.delete(id); }
    }
  }
  const carried = board.map((f) => ({ ...f, data: { ...f.data, items: (f.data.items ?? []).filter((r) => state.has(r?.id)).map((r) => state.get(r.id).row) } }));
  return { board: carried, retired };
}
/** The contents of git blobs, in order, or why they could not be read. */
function catBlobs(dir, blobs) {
  const list = [];
  const read = eachBlob(dir, blobs, (text) => { list.push(text); });
  return read.error ? read : { list };
}
/**
 * Reads git blobs in order, a bounded batch at a time (at most BATCH_BLOBS blobs and about BATCH_BYTES bytes per git
 * call; a larger blob is read alone), handing each one's text to `each`: a history of any length never needs one
 * output buffer for all of it. Returns why it could not be read, or {}.
 */
function eachBlob(dir, blobs, each) {
  if (!blobs.length) return {};
  const sizes = spawnSync('git', ['-C', dir, 'cat-file', '--batch-check=%(objecttype) %(objectsize)'], { input: blobs.join('\n') + '\n', encoding: 'utf8', maxBuffer: Infinity });
  if (sizes.status !== 0) return { error: `git cat-file failed (${failure(sizes)})` };
  const kinds = sizes.stdout.split('\n').slice(0, blobs.length).map((l) => l.split(' '));
  for (const k of kinds) if (k[0] !== 'blob') return { error: `a board file version could not be read (${k[1] === 'missing' ? 'missing' : k[0] || 'unknown'})` };
  let from = 0;
  while (from < blobs.length) {
    let to = from; let bytes = 0;
    while (to < blobs.length && to - from < BATCH_BLOBS && (to === from || bytes + Number(kinds[to][1]) <= BATCH_BYTES)) { bytes += Number(kinds[to][1]); to++; }
    const part = blobs.slice(from, to);
    const cat = spawnSync('git', ['-C', dir, 'cat-file', '--batch'], { input: part.join('\n') + '\n', maxBuffer: bytes + part.length * 128 + 1024 });
    if (cat.status !== 0) return { error: `git cat-file failed (${failure(cat)})` };
    const out = cat.stdout;
    let at = 0;
    for (let n = 0; n < part.length; n++) {
      if (at >= out.length) return { error: 'a board file version could not be read (missing)' };
      const nl = out.indexOf(10, at);
      const head = out.subarray(at, nl).toString('utf8').split(' ');
      if (head[1] !== 'blob') return { error: `a board file version could not be read (${head[1] ?? 'unknown'})` };
      const size = Number(head[2]);
      each(out.subarray(nl + 1, nl + 1 + size).toString('utf8'));
      at = nl + 1 + size + 1;
    }
    from = to;
  }
  return {};
}
/**
 * Whether a base board file is damaged by the base's own rules: it does not parse, or breaks the base's own status
 * schema (the head's when the base has none, or one this checker cannot read). Otherwise its parsed front matter.
 */
function baseDamage(text, ownSchema) {
  // The loader's own admission rules come first: a file it refuses to read (too long) is never a sound version.
  if (text.length > MAX_TEXT) return { damaged: true, path: '', message: 'is larger than 400 KB, so the loader refuses it' };
  let data;
  try { data = parseFrontMatter(text).data; } catch (e) { return { damaged: true, path: '', message: `does not parse (${e.message})` }; }
  let result = null;
  if (existsSync(ownSchema)) { try { result = validate(ownSchema, data); } catch { result = null; } }
  if (!result) result = validate('status.schema.json', data);
  if (result.errors.length) return { damaged: true, path: result.errors[0].path, message: `${result.errors[0].message}` };
  return { damaged: false, data };
}
/** A git runner for one folder. */
/** Why a git run failed: its spawn error (ENOBUFS when its output outgrew the buffer) or its exit status. */
function failure(r) { return r.error?.code ?? (r.status === null ? `signal ${r.signal}` : `exit ${r.status}`); }
function gitIn(dir) {
  return (...a) => spawnSync('git', ['-C', dir, ...a], { encoding: 'utf8', maxBuffer: Infinity });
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
  return { issued: read.issued, watermarkSeen: read.watermarkSeen };
}
/**
 * The bound read from the versions of the board in the commits the checked-out head adds to the base commit (the
 * base checkout's HEAD), or why they could not be read. The head must be the top of a git checkout of its own, as CI
 * checks it out: a plain folder (or one inside another checkout) cannot show the commits it would bring in, so the
 * check stops rather than count none.
 */
function readAdmitted(dir, baseDir) {
  if (!ownCheckout(dir)) return { error: 'the head is not the top of a git checkout of its own' };
  const shallow = shallowProblem(dir);
  if (shallow) return { error: shallow };
  const sha = gitIn(baseDir)('rev-parse', '--verify', 'HEAD^{commit}');
  if (sha.status !== 0) return { error: 'the base commit is not known' };
  const base = sha.stdout.trim();
  if (gitIn(dir)('cat-file', '-e', `${base}^{commit}`).status !== 0) return { error: "the base commit is not in this checkout's history" };
  // A commit kept by the merge whose status is a link or a file holds a board git cannot show (its rows sit wherever
  // the link points), so the numbers it names cannot be read: the change is refused until no commit has one. Every
  // commit's own root is read (not only the commits that change status), so a link a commit only inherits counts too.
  const list = gitIn(dir)('rev-list', `${base}..HEAD`);
  if (list.status !== 0) return { error: `git rev-list failed (${failure(list)})` };
  const commits = list.stdout.split('\n').filter(Boolean);
  // Every commit's whole board is read too, not only the files it changes: a commit that only inherits a board version
  // (one that does not parse, say) still keeps it in the merged history.
  const snapshots = [];
  if (commits.length) {
    const check = spawnSync('git', ['-C', dir, 'cat-file', '--batch-check=%(objecttype) %(objectname)'], { input: commits.map((c) => `${c}:status`).join('\n') + '\n', encoding: 'utf8', maxBuffer: Infinity });
    if (check.status !== 0) return { error: `git cat-file failed (${failure(check)})` };
    const kinds = check.stdout.split('\n').slice(0, commits.length);
    if (kinds.length !== commits.length || kinds.some((k) => !k)) return { error: 'git cat-file answered short' };
    if (kinds.some((k) => !k.startsWith('tree ') && !/ missing$/.test(k))) return { error: 'a commit in this change has status as a link or a file, not a folder; rewrite the branch so every commit keeps status/ a real folder' };
    for (const tree of new Set(kinds.filter((k) => k.startsWith('tree ')).map((k) => k.slice(5)))) {
      const ls = gitIn(dir)('ls-tree', '-z', tree);
      if (ls.status !== 0) return { error: `git ls-tree failed (${failure(ls)})` };
      for (const e of ls.stdout.split('\0').filter(Boolean)) {
        const cut = e.indexOf('\t');
        const [mode, type, blob] = e.slice(0, cut).split(' ');
        if (type === 'blob' && /^100(?:644|755)$/.test(mode) && BOARD_FILE(`status/${e.slice(cut + 1)}`)) snapshots.push(blob);
      }
    }
  }
  return readVersions(dir, [`${base}..HEAD`], snapshots, { keep: true });
}
/**
 * The bound read from every version of a board file in `range` (all of history when empty), and from the blobs in
 * `extra` (board files read from whole commit trees), or why it could not be read.
 */
function readVersions(dir, range, extra = [], { keep = false } = {}) {
  const git = gitIn(dir);
  // Every version a board file had: the new side of every change to status/, merges included (each merge against each
  // parent, so a version made only while resolving a merge counts), with no history simplification.
  // -z: paths come NUL-separated and unquoted, so a board file whose name git would quote (non-ASCII) is still read.
  const log = git('log', '-z', '--format=', '--raw', '--no-abbrev', '--no-renames', '--full-history', '-m', '--root', ...range, '--', 'status/');
  if (log.status !== 0) return { error: `git log failed (${failure(log)})` };
  const blobs = new Set();
  const fields = log.stdout.split('\0');
  for (let i = 0; i < fields.length; i++) {
    const m = /^\n*:\d+ (\d+) [0-9a-f]+ ([0-9a-f]+) [A-Z]\d*$/.exec(fields[i]);
    if (!m) continue;
    const path = fields[++i] ?? '';
    // Board files are status/<name>.md, README excluded, as the loader lists them, and only as regular files (100644 or
    // 100755): a link's blob holds its target's path, never a board, so it names no number.
    if (!/^0+$/.test(m[2]) && /^100(?:644|755)$/.test(m[1]) && BOARD_FILE(path)) blobs.add(m[2]);
  }
  for (const blob of extra) blobs.add(blob);
  // Read a batch at a time: the bound and whether a watermark was ever seen are kept as it goes, and the texts only
  // when asked (the commits a change brings in, for the identity check).
  let issued = 0; let watermarkSeen = false;
  const texts = keep ? [] : undefined;
  const read = eachBlob(dir, [...blobs], (text) => {
    issued = Math.max(issued, issuedInFiles([text]));
    if (!watermarkSeen && boardNamedIn(text).nexts.length > 0) watermarkSeen = true;
    if (keep) texts.push(text);
  });
  if (read.error) return read;
  return { issued, watermarkSeen, texts };
}

printProblems(problems);
const errors = problems.filter((p) => p.level === 'error').length;
const warnings = problems.length - errors;
const count = loaded.records.length;
console.log(`\n${count} record(s), ${loaded.queue.length} queue item(s), ${loaded.imports.length} import(s): ${errors} error(s), ${warnings} warning(s).`);
process.exit(errors || (strict && warnings) ? 1 : 0);
