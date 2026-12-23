// Rules that look across records. The schemas check the shape of one file; these check that the
// whole set holds together, and that a status is never claimed without the evidence behind it.
// Missing evidence never passes.

import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { parseMockRef, parsePrRef } from '../../site/status-lib.mjs';
import { parseFrontMatter, parseYaml, stripComment } from './yaml.mjs';

// A row number: SB- and three digits, more only past SB-999 (never a leading zero there), at most six so every number
// compares exactly. Shared by the bound, the line read and the schema (schema/status.schema.json).
const SB_ID = /^SB-(?:\d{3}|[1-9]\d{3,5})$/;
// A next_id: a row number, or SB-1000000 once SB-999999 is taken (the board is full: no row can take it).
const SB_NEXT = /^SB-(?:\d{3}|[1-9]\d{3,5}|1000000)$/;

const err = (file, path, message) => ({ level: 'error', file, path, message });
const warn = (file, path, message) => ({ level: 'warning', file, path, message });

const hasRevision = (r, ...keys) => r && keys.some((k) => typeof r[k] === 'string' && r[k].trim() !== '');

/** What a status needs behind it. Returns a list of problems (empty when the claim is backed). */
export function checkStatusBacking(rec) {
  const d = rec.data;
  const f = rec.file;
  const out = [];
  const ev = Array.isArray(d.evidence) ? d.evidence : [];
  const checks = Array.isArray(d.checks) ? d.checks : [];
  const need = (what) => out.push(err(f, 'status', `is "${d.status}" but ${what}. Lower the status, or add the evidence`));
  switch (d.status) {
    case 'Discovered':
      if (d.kind !== 'journey' && !d.reach) out.push(warn(f, 'reach', 'Discovered means a permanent name, an owner and a way to reach it: add `reach`'));
      break;
    case 'Observed':
      if (!ev.some((e) => e.label === 'CAPTURED' && e.date)) need('there is no CAPTURED evidence entry with a date (a dated, untouched picture of the real product)');
      break;
    case 'Interactive':
      if (!ev.some((e) => e.label === 'BUILT RENDER' && e.date)) need('there is no BUILT RENDER evidence entry with a date (a render of the real part with made-up data)');
      break;
    case 'Checked': {
      // Every check this record needs must have passed first time, at pinned revisions. One pass is not enough while
      // another required check failed, was skipped, is still to run, passed only on retry, or is missing.
      const listed = checks.map((c) => c.id);
      const required = Array.isArray(d.required_checks) && d.required_checks.length ? d.required_checks : listed;
      if (!required.length) { need('it lists no check (add `checks`, and `required_checks` if some are still to come)'); break; }
      const groups = { missing: [], failed: [], 'not run': [], skipped: [], 'passed on retry only': [], 'known gap or manual': [] };
      const unpinned = [];
      for (const id of required) {
        const mine = checks.filter((c) => c.id === id);
        if (!mine.length) { groups.missing.push(id); continue; }
        const bad = mine.find((c) => c.result !== 'first pass');
        if (bad) {
          const key = bad.result === 'failed' ? 'failed' : bad.result === 'skipped' ? 'skipped' : bad.result === 'passed on retry' ? 'passed on retry only'
            : bad.result === 'not run' ? 'not run' : 'known gap or manual';
          groups[key].push(id);
        } else if (!mine.every((c) => hasRevision(c.revisions, 'platform') && hasRevision(c.revisions, 'game', 'orbit') && hasRevision(c.revisions, 'browser'))) unpinned.push(id);
      }
      const parts = Object.entries(groups).filter(([, ids]) => ids.length).map(([k, ids]) => `${k}: ${ids.join(', ')}`);
      if (parts.length) need(`every required check must be a "first pass" (a retry, a skip or a blank does not count), but ${parts.join('; ')}`);
      else if (unpinned.length) need(`a passing check does not pin the platform, the game or Orbit, and the browser in \`revisions\` (${unpinned.join(', ')})`);
      break;
    }
    case 'Verified live':
      if (!ev.some((e) => e.live === true && e.version && e.date)) need('there is no evidence entry with `live: true`, a `version` and a `date` (taken from the deployed product)');
      break;
    default:
      break;
  }
  for (const [i, e] of ev.entries()) {
    if (e.live === true && !e.version) out.push(err(f, `evidence[${i}].version`, 'live evidence needs the deployed version'));
  }
  return out;
}

/** Cross-record checks. `model` comes from loadAll. `root` is the repository root (for media files). */
export function checkModel(model, root) {
  const out = [];
  const byId = new Map();
  const importIds = new Set(model.imports.map((i) => i.data.id));
  const queueIds = new Set(model.queue.map((q) => q.data.id));

  for (const rec of model.records) {
    if (byId.has(rec.data.id)) out.push(err(rec.file, 'id', `duplicate id ${rec.data.id} (also in ${byId.get(rec.data.id).file})`));
    else byId.set(rec.data.id, rec);
  }
  for (const [name, set] of [['queue', model.queue], ['imports', model.imports]]) {
    const seen = new Map();
    for (const r of set) {
      if (seen.has(r.data.id)) out.push(err(r.file, 'id', `duplicate id ${r.data.id} (also in ${seen.get(r.data.id)})`));
      seen.set(r.data.id, r.file);
    }
  }

  const refOk = (file, path, value) => {
    if (typeof value !== 'string') return;
    const impFile = /^imports\/(IMP-\d+)\.md$/.exec(value);
    if (impFile && !importIds.has(impFile[1])) out.push(err(file, path, `refers to ${value}, which is not in imports/`));
    else if (/^IMP-\d+$/.test(value) && !importIds.has(value)) out.push(err(file, path, `refers to ${value}, which is not in imports/`));
    else if (/^Q-\d+$/.test(value) && !queueIds.has(value)) out.push(err(file, path, `refers to ${value}, which is not in queue/`));
    else if (/^media\//.test(value) && !existsSync(join(root, value))) out.push(err(file, path, `refers to ${value}, which does not exist. A held-back picture uses \`public: no\` and an import id as source`));
    else if (/^records\//.test(value) && !existsSync(join(root, value))) out.push(err(file, path, `refers to ${value}, which does not exist`));
  };

  for (const rec of model.records) {
    if (!rec.ok) continue; // shape errors are already reported
    const d = rec.data;
    const f = rec.file;
    out.push(...checkStatusBacking(rec));

    // Only journeys carry steps and counterparts; only states and transitions carry their links.
    if (d.kind !== 'journey') {
      if (d.steps) out.push(err(f, 'steps', 'only a journey has steps'));
      if (d.counterparts) out.push(err(f, 'counterparts', 'only a journey has counterparts'));
    }
    if (d.kind === 'state') {
      const s = byId.get(d.surface);
      if (!d.surface) out.push(err(f, 'surface', 'a state names its surface'));
      else if (!s) out.push(err(f, 'surface', `${d.surface} does not exist`));
      else if (s.data.kind !== 'surface') out.push(err(f, 'surface', `${d.surface} is a ${s.data.kind}, not a surface`));
    }
    if (d.kind === 'transition') {
      for (const k of ['from', 'to']) {
        const s = byId.get(d[k]);
        if (!d[k]) out.push(err(f, k, 'a transition names its start and end state'));
        else if (!s) out.push(err(f, k, `${d[k]} does not exist`));
        else if (s.data.kind !== 'state') out.push(err(f, k, `${d[k]} is a ${s.data.kind}, not a state`));
      }
    }
    if (d.kind !== 'state' && d.surface) out.push(err(f, 'surface', 'only a state names a surface'));
    if (d.kind !== 'transition' && (d.from || d.to)) out.push(err(f, 'from', 'only a transition has from and to'));

    if (Array.isArray(d.acknowledges) && d.acknowledges.includes(d.area)) out.push(warn(f, 'acknowledges', `lists ${d.area}, which is the record's own area; an area does not acknowledge itself`));

    for (const c of d.counterparts ?? []) {
      const o = byId.get(c);
      if (c === d.id) out.push(err(f, 'counterparts', 'a journey is not its own counterpart'));
      else if (!o) out.push(err(f, 'counterparts', `${c} does not exist`));
      else if (o.data.kind !== 'journey') out.push(err(f, 'counterparts', `${c} is not a journey`));
      else if (o.data.maturity && d.maturity && o.data.maturity === d.maturity) out.push(warn(f, 'counterparts', `${c} has the same maturity (${d.maturity}); counterparts are the same journey at another maturity`));
    }

    const ids = new Set();
    for (const [i, s] of (d.steps ?? []).entries()) {
      if (ids.has(s.id)) out.push(err(f, `steps[${i}].id`, `duplicate step id "${s.id}"`)); ids.add(s.id);
      for (const it of s.items ?? []) if (!byId.has(it)) out.push(err(f, `steps[${i}].items`, `${it} does not exist`));
      for (const [j, fr] of (s.frames ?? []).entries()) {
        refOk(f, `steps[${i}].frames[${j}].image`, fr.image);
      }
      if (s.moved_to) {
        const known = (d.counterparts ?? []).some((c) => { const o = byId.get(c); return o?.ok && (o.data.steps ?? []).some((x) => x.id === s.moved_to); });
        if (!known) out.push(warn(f, `steps[${i}].moved_to`, `"${s.moved_to}" is not a step id in any counterpart`));
      }
    }

    for (const [i, e] of (d.evidence ?? []).entries()) refOk(f, `evidence[${i}].source`, e.source);
    for (const [i, c] of (d.checks ?? []).entries()) refOk(f, `checks[${i}].source`, c.source);
    for (const [i, q] of (d.queue ?? []).entries()) refOk(f, `queue[${i}]`, q);
    for (const [i, e] of (d.evidence ?? []).entries()) {
      if (e.public === 'no' || e.public === false) {
        if (/^media\//.test(e.source ?? '')) out.push(err(f, `evidence[${i}]`, '`public: no` means the picture is held back, so its source cannot be a file under media/'));
      }
    }
  }
  out.push(...checkBoard(model.board ?? [], byId));
  return out;
}

/**
 * The row-number watermark alone: one section holds next_id, a board with rows has it, and every row sits below it.
 * checkBoard runs it on the proposed board; validate --base runs it on the base too, so the comparison never rests on an
 * ambiguous base watermark.
 */
export function checkWatermark(board) {
  const out = [];
  const holders = board.filter((sec) => sec.ok && sec.data.next_id);
  const rowsAll = board.filter((sec) => sec.ok).flatMap((sec) => (sec.data.items ?? []).map((it) => [sec.file, it.id]));
  for (const extra of holders.slice(1)) out.push(err(extra.file, 'next_id', `only one section holds next_id (also in ${holders[0].file})`));
  // A section that can hold rows (an `items` list, even an empty one) needs the watermark, so removing the last row
  // cannot remove it too.
  const rowSections = board.filter((sec) => sec.ok && Array.isArray(sec.data.items));
  if (rowSections.length && !holders.length) out.push(err(rowSections[0].file, 'next_id', 'no board section holds next_id, the number the next new row takes (it stays even when no row is left)'));
  const watermark = holders.length ? Number(holders[0].data.next_id.slice(3)) : Infinity;
  for (const [f, id] of rowsAll) if (Number(String(id).slice(3)) >= watermark) out.push(err(f, 'id', `${id} is not below next_id (${holders[0].data.next_id}): a new row takes next_id, then raise next_id by one in the same change`));
  return out;
}

/** The status board: ids never repeat, every picture or record it names exists, and every PR reference is well formed. */
export function checkBoard(board, byId) {
  const out = [];
  const sections = new Map();
  const items = new Map();
  const pictured = new Map();
  // The row-number watermark: one section holds next_id, and every row sits below it. A new row takes next_id and
  // raises it in the same change; removing a row never lowers it, so a retired number is never free again.
  out.push(...checkWatermark(board));
  for (const sec of board) {
    if (!sec.ok) continue;
    const f = sec.file;
    const d = sec.data;
    if (sections.has(d.id)) out.push(err(f, 'id', `duplicate board section ${d.id} (also in ${sections.get(d.id)})`)); else sections.set(d.id, f);
    for (const [i, it] of (d.items ?? []).entries()) {
      if (items.has(it.id)) out.push(err(f, `items[${i}].id`, `duplicate row ${it.id} (also in ${items.get(it.id)})`)); else items.set(it.id, f);
      for (const [j, ref] of (it.mocks ?? []).entries()) {
        const m = parseMockRef(ref);
        if (!m) out.push(err(f, `items[${i}].mocks[${j}]`, `"${ref}" is not a record id, ux#N, game#N, orbit#N, artifact:<id> or a github.com/BAWES-Universe link`));
        else if (m.kind === 'record' && !byId.has(m.id)) out.push(err(f, `items[${i}].mocks[${j}]`, `${m.id} does not exist`));
      }
      const prs = [...(it.prs ?? []), ...(it.related ?? [])].map((p) => parsePrRef(p)?.key).filter(Boolean);
      if (new Set(prs).size !== prs.length) out.push(warn(f, `items[${i}].prs`, 'names the same PR twice'));
      if (['building', 'in review', 'merged', 'released'].includes(it.state) && !(it.prs ?? []).length && !(it.state === 'released' && it.shipped)) out.push(err(f, `items[${i}].state`, `is "${it.state}" but the row names no PR; list it under prs, give \`shipped\` for released work that predates the board, or lower the state`));
      if (['asked', 'mocked', 'agreed'].includes(it.state) && (it.prs ?? []).length) out.push(warn(f, `items[${i}].state`, `is "${it.state}" but the row names a PR; GitHub's state will be shown instead`));
    }
    for (const [i, j] of (d.journeys ?? []).entries()) {
      const r = byId.get(j.record);
      if (!r) out.push(err(f, `journeys[${i}].record`, `${j.record} does not exist`));
      else if (r.data.kind !== 'journey') out.push(err(f, `journeys[${i}].record`, `${j.record} is not a journey`));
      if (pictured.has(j.record)) out.push(err(f, `journeys[${i}].record`, `${j.record} is listed twice`)); else pictured.set(j.record, f);
      for (const [k, ref] of (j.see ?? []).entries()) {
        const m = parseMockRef(ref);
        if (!m) out.push(err(f, `journeys[${i}].see[${k}]`, `"${ref}" is not a record id, ux#N, artifact:<id> or a github.com/BAWES-Universe link`));
        else if (m.kind === 'record' && !byId.has(m.id)) out.push(err(f, `journeys[${i}].see[${k}]`, `${m.id} does not exist`));
      }
    }
  }
  return out;
}

/**
 * Row numbers across a change: the proposed board against the board it replaces (the pull request's base).
 * One board alone cannot tell an old row from a reused number, so this compares the two: next_id never goes down,
 * and a row that is new in the change must take a number at or above the base's next_id. A base with no board yet
 * (before the board first merges) sets no limit. Returns problems, as checkBoard does.
 */
/**
 * How a row's identity moved from one version (`old`) to the next (`it`) under the numbering rule: 'same'; 'corrected'
 * (one of asked and asked_on changed and the row's `correction` note was set or rewritten, with words); 'unexplained'
 * (one changed with no new note); or 'changed' (both changed: different work under the same number). Only what `old`
 * established is compared: a row without an asked (or asked_on), which an older schema allowed, gains one freely.
 */
export function identityStep(old, it) {
  // A note counts only with words in it, and only if its words changed (spaces alone are no reason).
  const note = (x) => (typeof x === 'string' ? x.trim().replace(/\s+/g, ' ') : '');
  const known = (v) => v !== undefined && v !== null;
  const askChanged = known(old.asked) && old.asked !== it.asked;
  const dayChanged = known(old.asked_on) && old.asked_on !== it.asked_on;
  const step = askChanged && dayChanged ? 'changed' : !(askChanged || dayChanged) ? 'same' : note(it.correction) && note(it.correction) !== note(old.correction) ? 'corrected' : 'unexplained';
  return { step, askChanged, dayChanged };
}

export function checkNumbering(baseBoard, headBoard, { issued = 0, admitted = 0 } = {}) {
  const out = [];
  const rows = (board) => board.filter((s) => s.ok).flatMap((s) => (s.data.items ?? []).map((it) => ({ file: s.file, id: it.id, n: Number(String(it.id).slice(3)) })));
  const nextOf = (board) => { const h = board.find((s) => s.ok && s.data.next_id); return h ? { file: h.file, n: Number(h.data.next_id.slice(3)) } : null; };
  const sb = (n) => `SB-${String(n).padStart(3, '0')}`;
  // `admitted` is the bound read from the versions of the board in the commits this change brings in (validate reads
  // them from the base commit up to the head). A merge that keeps those commits makes every number they name issued,
  // even one corrected before the merge; so the change's own next_id must already cover them, or the next change would
  // meet a bound it cannot reach (SB-999 in a dropped draft would ask for SB-1000). Checked even before the first board.
  const ownNext = nextOf(headBoard);
  if (!ownNext && admitted > 0) out.push(err(headBoard.find((x) => x.ok)?.file ?? 'status/', 'next_id', `is missing, but a commit in this change has a board version that reaches ${sb(admitted)}; a merge keeps that commit and every number it names stays issued, so keep a next_id at ${sb(admitted)} or higher (also when the board is taken away), or rewrite the branch so no commit names those numbers`));
  if (ownNext && admitted > ownNext.n) out.push(err(ownNext.file, 'next_id', `a commit in this change has a board version that reaches ${sb(admitted)} (a next_id, or one past a row); a merge keeps that commit and every number it names stays issued, so next_id must be ${sb(admitted)} or higher, or rewrite the branch so no commit names those numbers`));
  const base = rows(baseBoard);
  const baseHolders = baseBoard.filter((s) => s.ok && s.data.next_id).map((s) => Number(s.data.next_id.slice(3)));
  if (!base.length && !baseHolders.length && !issued) return out;
  // The highest number the base shows was issued: every next_id it holds (a broken base may hold two) and one past its
  // highest row (a row at or above next_id on a broken base). For a sound base that is simply its next_id. `issued` is
  // the bound read from the base's history (issuedInHistory): a number that was ever a row or under next_id on the
  // base branch stays issued, even after a broken change took both the row and next_id away.
  const baseNext = Math.max(issued, ...baseHolders, ...base.map((r) => r.n + 1));
  const headNext = ownNext;
  // Taking off the last row, or the whole board, never takes the watermark with it: next_id stays.
  if (!headNext) out.push(err(headBoard.find((x) => x.ok)?.file ?? 'status/', 'next_id', `was removed; it stays (at ${sb(baseNext)} or higher) even when no row is left, so retired numbers are never free again`));
  if (headNext && headNext.n < baseNext) out.push(err(headNext.file, 'next_id', `went down from ${sb(baseNext)} to ${sb(headNext.n)}: next_id only goes up, also when a row is taken off`));
  const before = new Set(base.map((r) => r.id));
  for (const r of rows(headBoard)) {
    if (!before.has(r.id) && r.n < baseNext) out.push(err(r.file, 'id', `${r.id} is new in this change but below the base's next_id (${sb(baseNext)}): it may reuse a retired number. Take ${sb(baseNext)} or later`));
  }
  // A number stays with the ask it was issued for: the ask (asked) and the day it was asked (asked_on) are its identity.
  // A row that keeps its number while both change now holds different work, which no duplicate check can see, so it is
  // refused. Changing one of them is allowed only as an explicit, recorded correction: the same change sets or
  // rewrites the row's `correction` note saying why.
  const was = new Map(baseBoard.filter((s) => s.ok).flatMap((s) => (s.data.items ?? []).map((it) => [it.id, it])));
  for (const s of headBoard.filter((x) => x.ok)) {
    for (const [i, it] of (s.data.items ?? []).entries()) {
      const old = was.get(it.id);
      if (!old) continue;
      const { askChanged, dayChanged } = identityStep(old, it);
      if (askChanged && dayChanged) out.push(err(s.file, `items[${i}].id`, `${it.id} now holds a different ask (both asked and asked_on changed): a number stays with the ask it was issued for, so give the new ask ${sb(baseNext)} or later and keep or retire this one`));
      else if (identityStep(old, it).step === 'unexplained') {
        const field = askChanged ? 'asked' : 'asked_on';
        out.push(err(s.file, `items[${i}].${field}`, `${it.id}: ${field} changed. If this corrects the same ask, say why in the row's \`correction\` (set or rewrite it in this change); different work takes a new number (${sb(baseNext)} or later)`));
      }
    }
  }
  return out;
}

/**
 * Every ask a number holds across the versions a merge keeps: the base board, each version of a board file in the
 * commits the change brings in (`texts`, as readAdmitted reads them) and the head board. A merge keeps every one of
 * those commits, so a fix at the tip never undoes what an earlier commit says; the only remedy is to rewrite the
 * branch. Refused:
 * - a number that one of those commits gives a different ask (both asked and asked_on differ from another version of
 *   the same number): the merged history would hold two asks under one number while the site shows only the last.
 *   Changing one of the two between drafts is a correction of the same ask, left to the head-against-base check;
 * - a number below the base's bound (`issued` from its history, every next_id it holds, one past its highest row) that
 *   a commit gives to a row the base board does not hold: it was issued before, and may have been retired, so the
 *   draft gives an old number new work (a row the head keeps is checkNumbering's to report);
 * - a version whose front matter does not parse: the asks its numbers name cannot be checked.
 * Only valid row numbers (SB-NNN) are compared: a placeholder is not an issued number. Head against base alone is
 * checkNumbering's.
 */
export function checkHistoryIdentity(baseBoard, headBoard, texts, { issued = 0 } = {}) {
  const out = [];
  const sb = (n) => `SB-${String(n).padStart(3, '0')}`;
  const known = (v) => v !== undefined && v !== null;
  const identity = (it) => (it && typeof it === 'object' && typeof it.id === 'string' && SB_ID.test(it.id) ? { id: it.id, asked: it.asked, asked_on: it.asked_on } : null);
  const differ = (a, b) => known(a.asked) && known(b.asked) && known(a.asked_on) && known(b.asked_on) && a.asked !== b.asked && a.asked_on !== b.asked_on;
  const drafts = new Map();
  let unparsed = 0;
  for (const text of texts) {
    let data;
    try { data = parseFrontMatter(text).data; } catch { unparsed++; continue; }
    for (const it of Array.isArray(data?.items) ? data.items : []) {
      const x = identity(it);
      if (!x) continue;
      if (!drafts.has(x.id)) drafts.set(x.id, []);
      drafts.get(x.id).push(x);
    }
  }
  if (unparsed) out.push(err('status/', 'history', `${unparsed} board version(s) in this change's commits do not parse, so the asks their numbers name cannot be checked; a merge keeps every commit, so rewrite the branch so every commit's board parses`));
  const side = (board) => new Map(board.filter((s) => s.ok).flatMap((s) => (s.data.items ?? []).map((it, i) => [it.id, { ...identity(it), file: s.file, i }])));
  const base = side(baseBoard);
  const head = side(headBoard);
  const holders = baseBoard.filter((s) => s.ok && typeof s.data.next_id === 'string').map((s) => Number(s.data.next_id.slice(3)));
  const bound = Math.max(issued, ...holders, ...[...base.keys()].filter((id) => SB_ID.test(id)).map((id) => Number(id.slice(3)) + 1));
  for (const [id, list] of [...drafts.entries()].sort(([a], [b]) => a.localeCompare(b))) {
    const at = head.get(id);
    const where = [at?.file ?? 'status/', at ? `items[${at.i}].id` : 'items'];
    if (!base.has(id) && !at && Number(id.slice(3)) < bound) {
      out.push(err(...where, `${id} is given to a row in this change's commits but is below the base's bound (${sb(bound)}) and not on the base board: it was issued before and may be retired. A merge keeps every commit, so rewrite the branch so no commit names ${id}`));
      continue;
    }
    const others = [base.get(id), at].filter(Boolean);
    const clash = list.some((d) => others.some((o) => differ(d, o)) || list.some((e) => differ(d, e)));
    if (clash) out.push(err(...where, `${id} holds two different asks in this change's commits (both asked and asked_on differ between versions). A merge keeps every commit, so a fix at the tip does not undo it: rewrite the branch so ${id} names one ask in every commit`));
  }
  return out;
}

/**
 * The lowest number never issued, from every version a board file ever had (`texts`: their contents). Only the front
 * matter counts, read as the loader reads it: one past every `items[].id` and every `next_id` of the SB-NNN form
 * (examples in the Markdown body never count). A version whose front matter does not parse is read line by line
 * inside its --- block (scanBrokenFrontMatter), only where the loader would find those keys, so a broken version cannot
 * hide a number and text inside a value cannot invent one. 0 when none is named.
 */
export function issuedInFiles(texts) {
  let bound = 0;
  for (const text of texts) {
    const { nexts, items } = boardNamedIn(text);
    for (const v of nexts) bound = Math.max(bound, Number(v.slice(3)));
    for (const it of items) bound = Math.max(bound, Number(it.id.slice(3)) + 1);
  }
  return bound;
}

/**
 * What one version of a board file names, read as issuedInFiles reads it: `nexts` (every next_id of the SB-NNN form)
 * and `items` (each row whose id has that form: the parsed row, or `{ id }` when the front matter does not parse and
 * the line-by-line read found it). Also how a base file that fails its checks is still counted (validate --base).
 */
export function boardNamedIn(text) {
  const SB = SB_ID;
  const out = { nexts: [], items: [], parsed: false };
  const t = String(text).replace(/^\ufeff/, '');
  const block = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(t);
  if (!block) {
    // An opening --- that is never closed: the loader refuses the file, so everything after it is front matter that
    // lost its end, never a body. It is read line by line to its end, so a lost closing --- hides no row and no number.
    const open = /^---[ \t]*\r?\n/.exec(t);
    if (open) scanBrokenFrontMatter(t.slice(open[0].length), (v, plus) => { if (plus) out.items.push({ id: v }); else out.nexts.push(v); });
    return out;
  }
  let data = null;
  try { data = parseFrontMatter(t).data; } catch { data = null; }
  if (data && typeof data === 'object') {
    out.parsed = true;
    if (typeof data.next_id === 'string' && SB_NEXT.test(data.next_id)) out.nexts.push(data.next_id);
    for (const it of Array.isArray(data.items) ? data.items : []) if (it && typeof it === 'object' && typeof it.id === 'string' && SB.test(it.id)) out.items.push(it);
    return out;
  }
  scanBrokenFrontMatter(block[1], (v, plus) => { if (plus) out.items.push({ id: v }); else out.nexts.push(v); });
  return out;
}

/**
 * Line-by-line read of a front matter that does not parse. Counts only a top-level `next_id` (at the root mapping's
 * column, set by the first line, as the loader accepts an indented root) and an `id` that is a field of an entry of
 * the top-level `items` list (`- id:` at the entries' dash, or `id:` at the entry's field column). Lines inside a `|` / `>` text block, or inside a quoted value that runs over several lines, are
 * text, never keys; nested lists and deeper keys never count. `take(value, plus)` gets the SB-NNN value.
 */
function scanBrokenFrontMatter(body, take) {
  // A `key: value` line, read by the loader's key rule (findKeyColon in yaml.mjs): a quoted key ("next_id" or
  // 'items', escapes undone) or plain text up to the first `: `. Returns [dash, name, value] like a regex match, or null.
  const KEY = { exec(text) {
    const dash = /^-\s+/.exec(text);
    const s = dash ? text.slice(dash[0].length) : text;
    let name; let i;
    if (s[0] === '"' || s[0] === "'") {
      const q = s[0];
      for (i = 1; i < s.length; i++) {
        if (q === '"' && s[i] === '\\') { i++; continue; }
        if (s[i] === q) { if (q === "'" && s[i + 1] === "'") { i++; continue; } break; }
      }
      if (i >= s.length) return null;
      const raw = s.slice(1, i);
      let decoded = null;
      try { const d = parseYaml(`${s.slice(0, i + 1)}: 1`); decoded = d && typeof d === 'object' ? Object.keys(d)[0] ?? null : null; } catch { decoded = null; }
      name = decoded ?? (q === '"' ? raw.replace(/\\(.)/g, '$1') : raw.replace(/''/g, "'"));
      i++;
      if (s[i] !== ':' || !(i + 1 === s.length || s[i + 1] === ' ')) return null;
    } else {
      if (s[0] === '[' || s[0] === '{') return null;
      i = s.search(/:(?: |$)/);
      if (i <= 0) return null;
      name = s.slice(0, i).trim();
    }
    return [text, dash ? dash[0] : undefined, name, s.slice(i + 1).trim() || undefined];
  } };
  const TEXT_BLOCK = /^[|>][-+0-9]*\s*(?:#.*)?$/;
  // A value as the loader reads it: a quoted scalar is decoded by the loader itself (escapes such as \u0053 included),
  // a plain one ends at a ` #` comment. Returns [, id] for a row number, like a regex match, or null.
  const SB_VALUE = { exec(v, form = SB_ID) {
    const raw = String(v).trim();
    let val;
    if (raw[0] === '"' || raw[0] === "'") {
      try { const d = parseYaml(`k: ${raw}`); val = d && typeof d.k === 'string' ? d.k : null; } catch { val = null; }
    } else val = raw.replace(/\s+#.*$/, '');
    return val !== null && form.test(val) ? [raw, val] : null;
  } };
  // A value that opens a quote and does not close it on the same line runs on; returns that quote, or null.
  const opensQuote = (v) => {
    const q = v[0];
    if (q === '"') return /^"(?:[^"\\]|\\.)*"/.test(v) ? null : q;
    if (q === "'") return /^'(?:[^']|'')*'(?!')/.test(v) ? null : q;
    return null;
  };
  // The top-level parts of a one-line flow value (`{a: 1, b: {c: 2}}` -> 'a: 1', 'b: {c: 2}'). A value that never
  // closes (a broken version lost its `]` or `}`) gives the parts it has, the cut-off last one included, so its rows
  // still count; only parts at the top level are split, so a nested id never does.
  const flowParts = (v) => {
    const parts = [];
    let depth = 0; let q = null; let part = '';
    for (let i = 0; i < v.length; i++) {
      const ch = v[i];
      if (q) {
        part += ch;
        if (q === '"' && ch === '\\' && i + 1 < v.length) { part += v[++i]; continue; } // an escaped character stays text
        if (ch === q) q = null;
        continue;
      }
      if (ch === '"' || ch === "'") { q = ch; part += ch; continue; }
      if (ch === '{' || ch === '[') { depth++; if (depth > 1) part += ch; continue; }
      if (ch === '}' || ch === ']') { depth--; if (depth === 0) { parts.push(part.trim()); return parts; } part += ch; continue; }
      if (ch === ',' && depth === 1) { parts.push(part.trim()); part = ''; continue; }
      part += ch;
    }
    if (depth >= 1 && part.trim()) parts.push(part.trim());
    return depth >= 1 ? parts : null;
  };
  // Row ids in a flow-style entry (`{id: "SB-050", ...}`) or a one-line flow list of them: only the map's own id key.
  const flowIds = (v) => {
    // A flow value the loader reads on its own (a compact quoted key such as {"id":SB-005} included) is taken as it
    // reads it; only a flow value it refuses is split by hand.
    let read;
    try { read = parseYaml(`k: ${v}`)?.k; } catch { read = undefined; }
    if (read !== undefined) {
      const maps = Array.isArray(read) ? read : [read];
      return maps.filter((x) => x && typeof x === 'object' && !Array.isArray(x) && typeof x.id === 'string' && SB_ID.test(x.id)).map((x) => x.id);
    }
    if (v.startsWith('{')) {
      for (const part of flowParts(v) ?? []) {
        const k = KEY.exec(part);
        // A flow map's keys carry no list dash: `{- id: SB-999}` is not an id field (KEY would strip the dash).
        const m = k && k[1] === undefined && k[2] === 'id' ? SB_VALUE.exec(k[3] ?? '') : null;
        if (m) return [m[1]];
      }
      return [];
    }
    if (v.startsWith('[')) return (flowParts(v) ?? []).filter((x) => x.startsWith('{')).flatMap((x) => flowIds(x));
    return [];
  };
  const closesQuote = (text, q) => (q === '"' ? /(?:^|[^\\])(?:\\\\)*"/.test(text) : /'/.test(text.replace(/''/g, '')));
  let top = null; // the top-level key the line sits under
  let dash = null; // column of the dash of the top-level items' entries
  let field = null; // column of the current entry's fields
  const OPEN = -1; // field value after a bare `-` entry line: the entry's first key line sets the column
  let textAbove = null; // inside a text block: lines indented past this column are text
  let quote = null; // inside a quoted value that runs on
  let quoteAt = 0; // its continuation lines sit past this column; a line at or left of it ends an unclosed quote
  let root = null; // column of the root mapping's keys: the first key line (the loader accepts an indented root)
  // A next_id or row id given as a `|` / `>` block (`id: |-` with SB-050 on the next line, which the loader reads as
  // SB-050): its lines are gathered and decoded by the loader when the block ends.
  let block = null;
  const endBlock = () => {
    if (!block) return;
    const { head, lines, col, plus } = block;
    block = null;
    const form = plus ? SB_ID : SB_NEXT;
    const decode = (ls) => { try { return parseYaml(`k: ${head}\n${ls.map((l) => (l.trim() === '' ? '' : l.slice(col))).join('\n')}`)?.k; } catch { return undefined; } };
    const val = decode(lines);
    if (typeof val === 'string' && form.test(val)) { take(val, plus); return; }
    // A broken version can run the block on past where its front matter ended (Markdown after a lost closing `---`
    // reads as more of the block). Its first line alone is the number it was written with: counted, so the
    // reservation is kept (counting a number too many only raises the bound).
    const first = lines.findIndex((l) => l.trim() !== '');
    const one = first === -1 ? undefined : decode(lines.slice(0, first + 1));
    if (typeof one === 'string' && form.test(one)) take(one, plus);
  };
  for (const raw of body.split(/\r?\n/)) {
    const text = raw.trimStart();
    const indent = raw.length - text.length;
    if (quote) {
      // A quoted value runs on only over lines indented past its key: a line at or left of the key's column is the next
      // key, so a quote left unterminated in a broken file does not hide the rows after it.
      if (text === '' || indent > quoteAt) { if (closesQuote(text, quote)) quote = null; continue; }
      quote = null;
    }
    if (textAbove !== null) {
      if (text === '' || indent > textAbove) { if (block) block.lines.push(raw); continue; }
      textAbove = null; endBlock();
    }
    if (text === '' || text.startsWith('#')) continue;
    // The line as the loader reads it: its comment is dropped first, so a comment's colon is never a key (`- # a: b` is
    // a bare entry) and a comment's comma never splits a flow value (`[{title: x # , id: SB-999` names no row).
    const line = stripComment(text);
    if (root === null || indent < root) root = indent; // a broken file may dedent later: that line is read as a root key
    const m = KEY.exec(line);
    if (!m) {
      const item = /^-(?:\s+(.*))?$/.exec(line);
      const rest = item ? (item[1] ?? '').trim() : '';
      const bare = Boolean(item) && (rest === '' || rest.startsWith('#'));
      if (item && !bare && TEXT_BLOCK.test(rest)) textAbove = indent;
      else if (item && !bare) { quote = opensQuote(rest); quoteAt = indent; }
      if (indent === root && !item) top = null;
      if (top !== 'items' || !item) continue;
      if (dash === null) dash = indent;
      if (indent === dash) {
        field = bare ? OPEN : null; // a bare dash opens a map entry; `- text` is no map
        for (const id of flowIds(rest)) take(id, 1); // `- {id: "SB-050", ...}`
      }
      else if (field === OPEN) field = null; // the entry is a nested list, not a map
      continue;
    }
    const col = indent + (m[1] ? m[1].length : 0);
    const value = (m[3] ?? '').trim();
    if (TEXT_BLOCK.test(value)) textAbove = col;
    else { quote = opensQuote(value); quoteAt = col; }
    if (indent === root && !m[1]) {
      top = m[2]; dash = null; field = null;
      if (m[2] === 'next_id') {
        if (TEXT_BLOCK.test(value)) block = { head: value, lines: [], col, plus: 0 };
        else { const v = SB_VALUE.exec(value, SB_NEXT); if (v) take(v[1], 0); }
      }
      if (m[2] === 'items') for (const id of flowIds(value)) take(id, 1); // `items: [{id: "SB-050"}, ...]`
      continue;
    }
    if (top !== 'items') continue;
    if (m[1]) {
      if (dash === null) dash = indent;
      if (indent !== dash) { if (field === OPEN) field = null; continue; } // a list nested in the entry
      field = col;
    } else {
      if (field === OPEN && dash !== null && indent > dash) field = indent;
      if (col !== field) continue;
    }
    if (m[2] === 'id') {
      if (TEXT_BLOCK.test(value)) block = { head: value, lines: [], col, plus: 1 };
      else { const v = SB_VALUE.exec(value); if (v) take(v[1], 1); }
    }
  }
  endBlock();
}
