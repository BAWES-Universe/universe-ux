// Builds everything that is generated from the records: the machine index, the coverage counts and the ONE
// markdown export. Nothing here is ever edited by hand, and nothing generated is committed.
// Output is deterministic: the same records always give the same bytes (no clock, no randomness).

import { createHash } from 'node:crypto';
import { AREA_LETTERS, STATUSES, FLAGS, EVIDENCE_LABELS, MATURITIES, ALL_MATURITIES, CHECK_RESULTS, INDEX_VERSION } from './constants.mjs';
import { sortSections, countStates, BOARD_STATES } from '../../site/status-lib.mjs';

const KINDS = ['surface', 'state', 'transition', 'journey'];
const PLURAL = { surface: 'surfaces', state: 'states', transition: 'transitions', journey: 'journeys' };

function sortKeys(v) {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') return Object.fromEntries(Object.keys(v).sort().map((k) => [k, sortKeys(v[k])]));
  return v;
}
export const canonical = (v) => JSON.stringify(sortKeys(v));
export const fingerprint = (v) => createHash('sha256').update(canonical(v)).digest('hex').slice(0, 12);

const asList = (x) => (x === undefined || x === null ? [] : Array.isArray(x) ? x : [x]);
const isHeldBack = (e) => e.public === 'no' || e.public === false;

/** A record is Unverified until something has run: no evidence and no check that actually ran.
 *  `not run`, `skipped` and `known gap` say nothing ran; a pass, a retry pass, a failure or a manual check did. */
const RAN = new Set(['first pass', 'passed on retry', 'failed', 'manual']);
export const isUnverified = (d) => !(d.evidence?.length || (d.checks ?? []).some((c) => RAN.has(c.result)));

function zeroCounts() {
  return {
    surfaces: 0, states: 0, transitions: 0, journeys: 0,
    by_status: Object.fromEntries(STATUSES.map((s) => [s, 0])),
    flags: Object.fromEntries(FLAGS.map((s) => [s, 0])),
    unknown: 0,
    unverified: 0,
    evidence_labels: Object.fromEntries(EVIDENCE_LABELS.map((s) => [s, 0])),
    pictures_held_back: 0,
    journeys_by_maturity: Object.fromEntries([...ALL_MATURITIES, 'unset'].map((s) => [s, 0])),
    check_results: Object.fromEntries(CHECK_RESULTS.map((s) => [s, 0])),
    epics: {},
  };
}

function addInto(total, c) {
  for (const k of KINDS) total[PLURAL[k]] += c[PLURAL[k]];
  for (const k of ['unknown', 'unverified', 'pictures_held_back']) total[k] += c[k];
  for (const group of ['by_status', 'flags', 'evidence_labels', 'journeys_by_maturity', 'check_results']) {
    for (const [k, v] of Object.entries(c[group])) total[group][k] += v;
  }
  for (const [k, v] of Object.entries(c.epics)) total.epics[k] = (total.epics[k] ?? 0) + v;
}

export function buildModel(loaded) {
  const areas = AREA_LETTERS.map((letter) => {
    const a = loaded.areas[letter]?.data ?? { id: letter, name: `Area ${letter}`, owner: 'Open', backup: 'Open', must_include: '', next_action: '' };
    return { ...a, id: letter, path: `records/${letter.toLowerCase()}/_area.md`, body: loaded.areas[letter]?.body ?? '' };
  });

  const records = loaded.records.filter((r) => r.ok).map((r) => {
    const d = r.data;
    return {
      ...d,
      driver: d.driver ?? (d.kind === 'journey' ? `Owner ${d.area}` : undefined),
      path: r.file,
      unverified: isUnverified(d),
      body: r.body,
    };
  }).sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  const coverage = { by_area: {}, total: zeroCounts() };
  for (const a of areas) {
    const c = zeroCounts();
    c.unknown += asList(a.unknowns).length;
    for (const r of records.filter((x) => x.area === a.id)) {
      c[PLURAL[r.kind]]++;
      c.by_status[r.status]++;
      for (const f of asList(r.flags)) c.flags[f]++;
      if (asList(r.flags).includes('Missing')) c.unknown++;
      c.unknown += asList(r.unknowns).length;
      if (r.unverified) c.unverified++;
      for (const e of asList(r.evidence)) { if (e.label in c.evidence_labels) c.evidence_labels[e.label]++; if (isHeldBack(e)) c.pictures_held_back++; } // the fixed text of a held-back entry is not a label
      for (const k of asList(r.checks)) c.check_results[k.result]++;
      if (r.kind === 'journey') c.journeys_by_maturity[r.maturity ?? 'unset']++;
      if (r.epic && r.epic !== 'none') c.epics[r.epic] = (c.epics[r.epic] ?? 0) + 1;
    }
    coverage.by_area[a.id] = c;
    addInto(coverage.total, c);
  }

  const queue = loaded.queue.map((q) => ({ ...q.data, path: q.file, body: q.body })).sort((a, b) => (a.id < b.id ? -1 : 1));
  const imports = loaded.imports.map((q) => ({ ...q.data, path: q.file, body: q.body })).sort((a, b) => (a.id < b.id ? -1 : 1));
  const board = sortSections((loaded.board ?? []).filter((b) => b.ok).map((b) => ({ ...b.data, path: b.file, body: b.body })));
  return { areas, records, queue, imports, board, coverage };
}

export function buildIndex(model) {
  const fp = fingerprint({ areas: model.areas, records: model.records, queue: model.queue, imports: model.imports, board: model.board });
  return {
    index_version: INDEX_VERSION,
    fingerprint: fp,
    note: 'Generated from the records. Never edit by hand. Fetch records.json for the full text and export.md for one readable file.',
    vocabulary: { statuses: STATUSES, flags: FLAGS, evidence_labels: EVIDENCE_LABELS, maturities: ALL_MATURITIES, check_results: CHECK_RESULTS },
    areas: model.areas.map(({ body, ...a }) => a),
    coverage: model.coverage,
    records: model.records.map((r) => ({
      id: r.id, kind: r.kind, area: r.area, title: r.title, status: r.status, maturity: r.maturity ?? null,
      flags: asList(r.flags), driver: r.driver ?? null, acknowledges: asList(r.acknowledges),
      epic: r.epic ?? null, queue: asList(r.queue), unverified: r.unverified,
      evidence_labels: [...new Set(asList(r.evidence).map((e) => e.label).filter((l) => EVIDENCE_LABELS.includes(l)))],
      steps: asList(r.steps).length, counterparts: asList(r.counterparts), summary: r.summary ?? null, path: r.path,
    })),
    queue: model.queue.map(({ body, ...q }) => q),
    imports: model.imports.map(({ body, ...q }) => q),
    // Hand-written states only: the site lays GitHub's state over them (data/status-github.json).
    board: { sections: model.board.map((b) => ({ id: b.id, title: b.title, area: b.area ?? null, rows: (b.items ?? []).length, path: b.path })), ...countStates(model.board, null) },
  };
}

export function buildRecordsBundle(model, fp) {
  return { index_version: INDEX_VERSION, fingerprint: fp, areas: model.areas, records: model.records, queue: model.queue, imports: model.imports, board: model.board };
}

// ---- the one markdown export -------------------------------------------------------------------------------

function demote(body, by) {
  let inFence = false;
  return body.split('\n').map((line) => {
    if (/^\s*(```|~~~)/.test(line)) { inFence = !inFence; return line; }
    if (inFence) return line;
    const m = /^(#{1,6})(\s.*)$/.exec(line);
    return m ? `${'#'.repeat(Math.min(6, m[1].length + by))}${m[2]}` : line;
  }).join('\n');
}

const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const nz = (o) => Object.entries(o).filter(([, v]) => v > 0).map(([k, v]) => `${k} ${v}`).join(', ') || 'none';

function evidenceLines(d) {
  const out = [];
  for (const e of asList(d.evidence)) {
    // A held-back entry in the public view has only its label, so there may be no source to show.
    out.push(`- ${e.label}${e.live ? ' (live ' + (e.version ?? '') + ')' : ''}${e.source ? ': ' + e.source : ''}${e.date ? ', ' + e.date : ''}${e.revision ? ', ' + e.revision : ''}${isHeldBack(e) ? ' (picture held back: no cleaned copy yet)' : ''}${e.cleaned_copy ? ' (cleaned copy)' : ''}${e.note ? ' — ' + e.note : ''}`);
  }
  return out;
}

export function buildExport(model, index) {
  const L = [];
  const t = model.coverage.total;
  L.push('# Universe UX: full export');
  L.push('');
  L.push(`Generated from the records. Never edited by hand. Index version ${index.index_version}, fingerprint \`${index.fingerprint}\`.`);
  L.push('');
  L.push('Vocabulary. Status: ' + STATUSES.join(', ') + '. Flags: ' + FLAGS.join(', ') + '. Evidence labels: ' + EVIDENCE_LABELS.join(', ') + '. Maturity: ' + ALL_MATURITIES.join(', ') + '. "Unverified" means nothing has run yet.');
  L.push('');
  L.push('## Coverage');
  L.push('');
  L.push('| Area | Owner | Backup | Surfaces | States | Transitions | Journeys | Unknown | Unverified | Next action |');
  L.push('|---|---|---|---|---|---|---|---|---|---|');
  for (const a of model.areas) {
    const c = model.coverage.by_area[a.id];
    L.push(`| ${a.id}. ${cell(a.name)} | ${cell(a.owner)} | ${cell(a.backup)} | ${c.surfaces} | ${c.states} | ${c.transitions} | ${c.journeys} | ${c.unknown} | ${c.unverified} | ${cell(a.next_action)} |`);
  }
  L.push(`| **Total** | | | ${t.surfaces} | ${t.states} | ${t.transitions} | ${t.journeys} | ${t.unknown} | ${t.unverified} | |`);
  L.push('');
  L.push(`Status of all records: ${nz(t.by_status)}. Flags: ${nz(t.flags)}. Evidence labels: ${nz(t.evidence_labels)}. Journeys by maturity: ${nz(t.journeys_by_maturity)}. Check results: ${nz(t.check_results)}. Pictures held back: ${t.pictures_held_back}.`);
  L.push('');

  for (const a of model.areas) {
    const c = model.coverage.by_area[a.id];
    L.push(`## Area ${a.id}. ${a.name}`);
    L.push('');
    L.push(`Owner: ${a.owner}. Backup: ${a.backup}${a.backup_role ? ' (role: Owner ' + a.backup_role + ')' : ''}. Next action: ${a.next_action}`);
    L.push('');
    L.push(`Must explicitly include: ${a.must_include}`);
    L.push('');
    L.push(`Counts: ${c.surfaces} surfaces, ${c.states} states, ${c.transitions} transitions, ${c.journeys} journeys, ${c.unknown} unknown, ${c.unverified} unverified. Status: ${nz(c.by_status)}.`);
    L.push('');
    for (const u of asList(a.unknowns)) L.push(`- Unknown: ${u.text}${u.issue ? ' (' + u.issue + ')' : ''}`);
    if (asList(a.unknowns).length) L.push('');
    const here = model.records.filter((r) => r.area === a.id);
    if (!here.length) { L.push('No records listed yet. "Not listed yet" does not mean "nothing there".'); L.push(''); }
    for (const r of here) {
      L.push(`### ${r.id} · ${r.title}`);
      L.push('');
      const bits = [`kind: ${r.kind}`, `status: ${r.status}`];
      if (r.maturity) bits.push(`maturity: ${r.maturity}`);
      if (r.class) bits.push(`class: ${r.class}`);
      if (asList(r.flags).length) bits.push(`flags: ${asList(r.flags).join(', ')}`);
      if (r.unverified) bits.push('Unverified');
      if (r.driver) bits.push(`driver: ${r.driver}`);
      if (asList(r.acknowledges).length) bits.push(`acknowledged by: ${asList(r.acknowledges).join(', ')}`);
      if (r.epic && r.epic !== 'none') bits.push(`epic: ${r.epic}`);
      if (asList(r.queue).length) bits.push(`queue: ${asList(r.queue).join(', ')}`);
      if (r.reserved_authority && r.reserved_authority !== 'none') bits.push(`reserved authority: ${asList(r.reserved_authority).join(', ')}`);
      if (r.surface) bits.push(`surface: ${r.surface}`);
      if (r.from) bits.push(`from: ${r.from}, to: ${r.to}`);
      if (asList(r.counterparts).length) bits.push(`counterparts: ${asList(r.counterparts).join(', ')}`);
      L.push(bits.join(' · '));
      L.push('');
      if (r.summary) { L.push(r.summary); L.push(''); }
      if (r.reach) { L.push(`How to reach it: ${r.reach}`); L.push(''); }
      for (const k of ['expected_impact', 'observed_changes', 'checks_outstanding']) {
        if (asList(r[k]).length) { L.push(`${k.replace(/_/g, ' ')}:`); for (const x of r[k]) L.push(`- ${x}`); L.push(''); }
      }
      const ev = evidenceLines(r);
      if (ev.length) { L.push('Evidence:'); L.push(...ev); L.push(''); }
      if (asList(r.checks).length) {
        L.push('Checks:');
        for (const k of r.checks) L.push(`- ${k.id}: ${k.result}, ${k.date}${k.revisions ? ' (' + Object.entries(k.revisions).map(([a2, b]) => `${a2} ${b}`).join(', ') + ')' : ''}`);
        L.push('');
      }
      for (const u of asList(r.unknowns)) L.push(`- Unknown: ${u.text}${u.issue ? ' (' + u.issue + ')' : ''}`);
      if (asList(r.unknowns).length) L.push('');
      if (asList(r.steps).length) {
        L.push('Steps:');
        L.push('');
        r.steps.forEach((s, i) => {
          L.push(`${i + 1}. **${s.title}** (\`${s.id}\`): ${s.text.trim().replace(/\n+/g, ' ')}`);
          if (s.expected) L.push(`   - Expected: ${s.expected.trim().replace(/\n+/g, ' ')}`);
          if (asList(s.allowed_actions).length) L.push(`   - Allowed: ${s.allowed_actions.join('; ')}`);
          if (s.moved_to) L.push(`   - Moved to step \`${s.moved_to}\` in a counterpart`);
          if (s.no_equal) L.push(`   - No equal on the other side: ${s.no_equal}`);
          for (const f of asList(s.frames)) L.push(`   - Picture [${f.label}]: ${f.image}${f.device ? ', ' + f.device : ''}${f.lang ? ', ' + f.lang : ''}${f.caption ? ' — ' + f.caption : ''}`);
        });
        L.push('');
      }
      if (r.body) { L.push(demote(r.body, 3)); L.push(''); }
    }
  }

  L.push('## Status board');
  L.push('');
  L.push('States as written by hand in status/*.md. The site lays the live GitHub state of each PR over them (data/status-github.json); this export does not.');
  L.push('');
  const bc = countStates(model.board, null);
  L.push(`Rows: ${bc.rows}. ${BOARD_STATES.map((s) => `${s} ${bc.by_state[s]}`).join(', ')}. Unclaimed (no owner, no live PR): ${bc.unclaimed}. Looks lost (unclaimed and not queued): ${bc.lost}.`);
  L.push('');
  for (const sec of model.board) {
    if (!(sec.items ?? []).length && !(sec.journeys ?? []).length) continue;
    L.push(`### ${sec.title}${sec.area ? ` (area ${sec.area})` : ''}`);
    L.push('');
    if (sec.intro) { L.push(sec.intro); L.push(''); }
    if ((sec.items ?? []).length) {
      L.push('| Row | Item | Asked | State | Mocks | PRs | Waiting on | Next | Owner |');
      L.push('|---|---|---|---|---|---|---|---|---|');
      for (const it of sec.items) L.push(`| ${it.id} | ${cell(it.title)}${it.unverified ? ' (UNVERIFIED: ' + cell(it.unverified) + ')' : ''} | ${cell(it.asked)} (${it.asked_on}) | ${it.state} | ${cell(asList(it.mocks).join(', '))} | ${cell([...asList(it.prs), ...asList(it.related).map((r) => r + ' (related)')].join('; '))} | ${cell(it.waiting_on)} | ${cell(it.next)} | ${cell(it.owner)} |`);
      L.push('');
    }
    if ((sec.journeys ?? []).length) {
      L.push('| Journey | Currency | Why | See |');
      L.push('|---|---|---|---|');
      for (const j of sec.journeys) L.push(`| ${j.record} | ${j.currency} | ${cell(j.why)} | ${cell(asList(j.see).join(', '))} |`);
      L.push('');
    }
  }

  L.push('## Queue');
  L.push('');
  if (!model.queue.length) { L.push('No queue items yet.'); L.push(''); }
  for (const q of model.queue) {
    L.push(`### ${q.id} · ${q.title}`);
    L.push('');
    const rest = Object.entries(q).filter(([k]) => !['id', 'title', 'path', 'body'].includes(k));
    for (const [k, v] of rest) L.push(`- ${k.replace(/_/g, ' ')}: ${typeof v === 'object' ? JSON.stringify(sortKeys(v)) : v}`);
    if (rest.length) L.push('');
    if (q.body) { L.push(demote(q.body, 3)); L.push(''); }
  }
  L.push('## Import ledger');
  L.push('');
  if (!model.imports.length) { L.push('No imports yet.'); L.push(''); }
  for (const q of model.imports) {
    L.push(`### ${q.id} · ${q.title}`);
    L.push('');
    const rest = Object.entries(q).filter(([k]) => !['id', 'title', 'path', 'body'].includes(k));
    for (const [k, v] of rest) L.push(`- ${k.replace(/_/g, ' ')}: ${typeof v === 'object' ? JSON.stringify(sortKeys(v)) : v}`);
    if (rest.length) L.push('');
    if (q.body) { L.push(demote(q.body, 3)); L.push(''); }
  }
  return L.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
}

/** Everything generated, as { relativePath: text }. */
export function generateAll(loaded) {
  const model = buildModel(loaded);
  const index = buildIndex(model);
  return {
    'index.json': JSON.stringify(index, null, 2) + '\n',
    'coverage.json': JSON.stringify({ index_version: INDEX_VERSION, fingerprint: index.fingerprint, ...model.coverage }, null, 2) + '\n',
    'records.json': JSON.stringify(buildRecordsBundle(model, index.fingerprint), null, 2) + '\n',
    'export.md': buildExport(model, index),
  };
}
