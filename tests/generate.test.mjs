import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tempRoot, put } from './helpers.mjs';
import { loadAndCheck } from '../tools/lib/problems.mjs';
import { generateAll } from '../tools/lib/generate.mjs';

function gen(dir) {
  const { loaded, problems } = loadAndCheck(dir);
  assert.deepEqual(problems.filter((p) => p.level === 'error'), []);
  return generateAll(loaded);
}

test('the same records give the same bytes, and the order of files does not matter', () => {
  const a = tempRoot(); const b = tempRoot();
  try {
    assert.deepEqual(gen(a.dir), gen(b.dir));
  } finally { a.done(); b.done(); }
});

test('counts are made from the records, never typed in', () => {
  const t = tempRoot();
  try {
    const out = gen(t.dir);
    const cov = JSON.parse(out['coverage.json']);
    const a = cov.by_area.A;
    assert.equal(a.surfaces, 1); assert.equal(a.states, 2); assert.equal(a.transitions, 1); assert.equal(a.journeys, 2);
    assert.equal(a.flags.Missing, 1);
    assert.equal(a.unknown, 2, 'one listed unknown plus one Missing flag');
    assert.equal(a.journeys_by_maturity.Today, 1); assert.equal(a.journeys_by_maturity.Proposed, 1);
    assert.equal(a.by_status.Observed, 2); assert.equal(a.by_status.Discovered, 4);
    assert.equal(cov.by_area.D.check_results['first pass'], 1);
    assert.equal(cov.by_area.D.check_results.failed, 1);
    assert.equal(cov.total.journeys, 3);
    assert.equal(cov.by_area.D.flags.Stale, 1);
    assert.equal(a.unverified, 4, 'state/transition/journey without evidence are Unverified');
  } finally { t.done(); }
});

test('changing one record changes the fingerprint; the export carries every record, step and label', () => {
  const t = tempRoot();
  try {
    const before = JSON.parse(gen(t.dir)['index.json']).fingerprint;
    put(t.dir, 'records/a/A-ST01.md', '---\nid: A-ST01\nkind: state\narea: A\ntitle: "Sample: renamed"\nstatus: Discovered\nsurface: A-S01\nreach: x\n---\n');
    const out = gen(t.dir);
    assert.notEqual(JSON.parse(out['index.json']).fingerprint, before);
    const md = out['export.md'];
    assert.match(md, /### A-J01 · Sample: open a link to a room/);
    assert.match(md, /Picture \[MOCK\]: media\/sample-name\.png, phone, ar/);
    assert.match(md, /Moved to step `pick-name` in a counterpart/);
    assert.match(md, /No equal on the other side/);
    assert.match(md, /Prose for the sample journey/);
    assert.match(md, /Sample queue item/); assert.match(md, /Sample import pack/);
    assert.match(md, /Never edited by hand/);
  } finally { t.done(); }
});

test('record bodies cannot break the export structure: headings are demoted below the record heading', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J09.md', '---\nid: A-J09\nkind: journey\narea: A\ntitle: T\nstatus: Discovered\n---\n# Big\n```\n# not a heading\n```\n');
    const md = gen(t.dir)['export.md'];
    assert.match(md, /^#### Big$/m);
    assert.match(md, /^# not a heading$/m, 'inside a code fence it is left alone');
    assert.equal((md.match(/^# /gm) ?? []).length, 2, 'the document title plus the one in the code fence');
  } finally { t.done(); }
});

test('the generator refuses to run on bad records', async () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J09.md', '---\nid: A-J09\nkind: journey\narea: A\ntitle: T\nstatus: Verified live\n---\n');
    const { execFileSync } = await import('node:child_process');
    assert.throws(() => execFileSync('node', ['tools/generate.mjs', '--root', t.dir, '--out', t.dir + '/gen'], { stdio: 'pipe' }), /Not generating/);
  } finally { t.done(); }
});

test('a record whose only checks are "not run" or "skipped" stays Unverified; a retry pass does not', async () => {
  const { isUnverified } = await import('../tools/lib/generate.mjs');
  assert.equal(isUnverified({ checks: [{ result: 'not run' }, { result: 'skipped' }, { result: 'known gap' }] }), true);
  assert.equal(isUnverified({}), true);
  assert.equal(isUnverified({ checks: [{ result: 'passed on retry' }] }), false);
  assert.equal(isUnverified({ evidence: [{ label: 'MOCK' }] }), false);
});

test('the index advertises every maturity a record may carry', () => {
  const t = tempRoot();
  try {
    const idx = JSON.parse(gen(t.dir)['index.json']);
    assert.deepEqual(idx.vocabulary.maturities, ['Today', 'Proposed', 'Candidate', 'Superseded', 'Unreviewed']);
  } finally { t.done(); }
});

test('indentation at the start of a body survives into the records and the export', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-S09.md', '---\nid: A-S09\nkind: surface\narea: A\ntitle: T\nstatus: Discovered\nreach: x\n---\n\n    example()\n');
    const out = gen(t.dir);
    assert.match(JSON.parse(out['records.json']).records.find((r) => r.id === 'A-S09').body, /^ {4}example\(\)$/);
  } finally { t.done(); }
});
