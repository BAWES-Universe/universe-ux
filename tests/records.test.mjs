import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tempRoot, put } from './helpers.mjs';
import { loadAndCheck } from '../tools/lib/problems.mjs';

const errorsOf = (dir) => loadAndCheck(dir).problems.filter((p) => p.level === 'error').map((p) => `${p.file} ${p.path}: ${p.message}`);
const rec = (extra, id = 'A-J09', kind = 'journey') => `---\nid: ${id}\nkind: ${kind}\narea: A\ntitle: T\n${extra}---\n`;

test('the sample set is valid', () => {
  const t = tempRoot();
  try { assert.deepEqual(errorsOf(t.dir), []); } finally { t.done(); }
});

test('the real repository records validate', () => {
  assert.deepEqual(errorsOf(process.cwd()), []);
});

test('a status needs the evidence behind it: Observed without a dated CAPTURED entry fails', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J09.md', rec('status: Observed\n'));
    assert.match(errorsOf(t.dir).join('\n'), /A-J09\.md status: is "Observed" but there is no CAPTURED evidence entry with a date/);
    put(t.dir, 'records/a/A-J09.md', rec('status: Observed\nevidence:\n  - label: MOCK\n    source: IMP-04\n    date: 2026-12-01\n'));
    assert.match(errorsOf(t.dir).join('\n'), /Observed/, 'a MOCK is not a CAPTURED picture');
  } finally { t.done(); }
});

test('Interactive, Checked and Verified live each need their own kind of evidence', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J09.md', rec('status: Interactive\n'));
    assert.match(errorsOf(t.dir).join('\n'), /BUILT RENDER/);
    put(t.dir, 'records/a/A-J09.md', rec('status: Checked\nchecks:\n  - {id: c-one, result: passed on retry, date: 2026-12-01}\n'));
    assert.match(errorsOf(t.dir).join('\n'), /"first pass"/);
    put(t.dir, 'records/a/A-J09.md', rec('status: Checked\nchecks:\n  - {id: c-one, result: first pass, date: 2026-12-01}\n'));
    assert.match(errorsOf(t.dir).join('\n'), /pin the platform/);
    put(t.dir, 'records/a/A-J09.md', rec('status: Verified live\nevidence:\n  - {label: CAPTURED, source: IMP-04, date: 2026-12-01}\n'));
    assert.match(errorsOf(t.dir).join('\n'), /live: true/);
    put(t.dir, 'records/a/A-J09.md', rec('status: Verified live\nevidence:\n  - {label: CAPTURED, source: IMP-04, date: 2026-12-01, live: true, version: "0.5.4"}\n'));
    assert.deepEqual(errorsOf(t.dir), []);
  } finally { t.done(); }
});

test('Checked needs EVERY required check to pass first time, not just one', () => {
  const t = tempRoot();
  const pin = 'revisions: {platform: "ux-0.1", game: "0.5.4", browser: "chromium 130"}';
  const one = `  - {id: c-one, result: first pass, date: 2026-12-01, ${pin}}\n`;
  try {
    // One first pass is not enough while another check failed, was skipped, is not run, passed on retry, or is missing.
    for (const [other, word] of [['failed', 'failed: c-two'], ['skipped', 'skipped: c-two'], ['not run', 'not run: c-two'], ['passed on retry', 'passed on retry only: c-two'], ['known gap', 'known gap or manual: c-two']]) {
      put(t.dir, 'records/a/A-J09.md', rec(`status: Checked\nchecks:\n${one}  - {id: c-two, result: ${other}, date: 2026-12-01, ${pin}}\n`));
      assert.match(errorsOf(t.dir).join('\n'), new RegExp(`every required check must be a "first pass".*${word}`), other);
    }
    // A required check that is not listed at all.
    put(t.dir, 'records/a/A-J09.md', rec(`status: Checked\nrequired_checks: [c-one, c-two]\nchecks:\n${one}`));
    assert.match(errorsOf(t.dir).join('\n'), /missing: c-two/);
    // Each kind is named separately in one message.
    put(t.dir, 'records/a/A-J09.md', rec(`status: Checked\nrequired_checks: [c-one, c-two, c-three, c-four]\nchecks:\n${one}  - {id: c-two, result: failed, date: 2026-12-01}\n  - {id: c-three, result: skipped, date: 2026-12-01}\n`));
    const msg = errorsOf(t.dir).join('\n');
    assert.match(msg, /missing: c-four; failed: c-two; skipped: c-three/);
    // Every required check passes, each pinned: Checked reads as Checked.
    put(t.dir, 'records/a/A-J09.md', rec(`status: Checked\nrequired_checks: [c-one, c-two]\nchecks:\n${one}  - {id: c-two, result: first pass, date: 2026-12-01, ${pin}}\n`));
    assert.deepEqual(errorsOf(t.dir), []);
    // A check that is not required may fail without blocking.
    put(t.dir, 'records/a/A-J09.md', rec(`status: Checked\nrequired_checks: [c-one]\nchecks:\n${one}  - {id: c-extra, result: failed, date: 2026-12-01}\n`));
    assert.deepEqual(errorsOf(t.dir), []);
    // Without required_checks, every listed check is required, and each needs its revisions pinned.
    put(t.dir, 'records/a/A-J09.md', rec(`status: Checked\nchecks:\n${one}  - {id: c-two, result: first pass, date: 2026-12-01}\n`));
    assert.match(errorsOf(t.dir).join('\n'), /pin the platform.*c-two/);
    // No check at all.
    put(t.dir, 'records/a/A-J09.md', rec('status: Checked\n'));
    assert.match(errorsOf(t.dir).join('\n'), /lists no check/);
  } finally { t.done(); }
});

test('references must exist: imports, queue items, pictures, surfaces, counterparts', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J09.md', rec('status: Discovered\nqueue: [Q-99]\nevidence:\n  - {label: MOCK, source: IMP-77}\n  - {label: MOCK, source: media/nope.png}\ncounterparts: [A-J77]\n'));
    const e = errorsOf(t.dir).join('\n');
    assert.match(e, /Q-99/); assert.match(e, /IMP-77/); assert.match(e, /media\/nope\.png/); assert.match(e, /A-J77 does not exist/);
    put(t.dir, 'records/a/A-J09.md', '');
    put(t.dir, 'records/a/A-ST09.md', rec('status: Discovered\nreach: x\nsurface: A-S99\n', 'A-ST09', 'state'));
    assert.match(errorsOf(t.dir).join('\n'), /A-S99 does not exist/);
  } finally { t.done(); }
});

test('ids must match the file, the folder and the kind', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J09.md', rec('status: Discovered\n').replace('id: A-J09', 'id: A-J10'));
    assert.match(errorsOf(t.dir).join('\n'), /file is named A-J09\.md/);
    put(t.dir, 'records/a/A-J09.md', rec('status: Discovered\n', 'A-J09', 'surface'));
    assert.match(errorsOf(t.dir).join('\n'), /journey id/);
    put(t.dir, 'records/a/A-J09.md', '');
    put(t.dir, 'records/b/A-J11.md', rec('status: Discovered\n', 'A-J11'));
    assert.match(errorsOf(t.dir).join('\n'), /in records\/b\//);
  } finally { t.done(); }
});

test('a held-back picture cannot also point at a media file', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J09.md', rec('status: Discovered\nevidence:\n  - {label: CAPTURED, source: media/sample-start.png, public: no}\n'));
    assert.match(errorsOf(t.dir).join('\n'), /held back/);
  } finally { t.done(); }
});

test('duplicate step ids, bad item refs and a front matter typo are reported', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J09.md', rec('status: Discovered\nsteps:\n  - {id: s, title: A, text: a, items: [A-S77]}\n  - {id: s, title: B, text: b}\n'));
    const e = errorsOf(t.dir).join('\n');
    assert.match(e, /duplicate step id "s"/); assert.match(e, /A-S77/);
    put(t.dir, 'records/a/A-J09.md', '---\nid: A-J09\nkind journey\n---\n');
    assert.match(errorsOf(t.dir).join('\n'), /front matter/);
  } finally { t.done(); }
});

test('every area needs its _area.md', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/c/_area.md', '---\nid: C\n---\n');
    assert.match(errorsOf(t.dir).join('\n'), /records\/c\/_area\.md/);
  } finally { t.done(); }
});

test('the editor\'s real shape is accepted: quoted values, free-text driver and class, README files beside queue items', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-S09.md', `---
id: "A-S09"
kind: "surface"
area: "A"
title: "Quoted values"
driver: "Owner A (seat open)"
acknowledges:
  - "B"
status: "Discovered"
flags: []
maturity: "Candidate"
evidence:
  - label: "MOCK"
    source: "IMP-04"
    revision: "R6 · 4 Dec 2026 (fingerprint 526d71d9cfe3)"
    public: "no"
    date: "2026-12-04"
reserved_authority: "Default opening (the owner's call). Screenshots or written agreement cannot change it, and a long sentence is fine here."
epic: "E6"
queue:
  - "Q-14"
recorded: "2026-12-05"
recorded_by: "Editor"
---
Body.
`);
    put(t.dir, 'queue/Q-15.md', `---
id: "Q-15"
title: "Import \\"quoted\\" title"
type: "import"
class: "Ordinary; the counting change is High impact (money)"
affected_areas:
  - "A"
flags:
  consensus_reached: false
  ready_to_implement: false
records:
  - "A-S09"
---
`);
    put(t.dir, 'queue/README.md', '# Queue\nNo front matter here, on purpose.\n');
    put(t.dir, 'imports/README.md', '# Imports\n');
    assert.deepEqual(errorsOf(t.dir), []);
  } finally { t.done(); }
});

test('a date must be a real day: 2026-02-30 cannot back a status', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J09.md', rec('status: Observed\nevidence:\n  - {label: CAPTURED, source: IMP-04, date: 2026-02-30}\n'));
    assert.match(errorsOf(t.dir).join('\n'), /not a real day/);
    put(t.dir, 'records/a/A-J09.md', rec('status: Observed\nevidence:\n  - {label: CAPTURED, source: IMP-04, date: 2028-02-29}\n'));
    assert.deepEqual(errorsOf(t.dir), []);
  } finally { t.done(); }
});

test('picture and file paths cannot climb out of media/ or records/', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J09.md', rec('status: Discovered\nevidence:\n  - {label: MOCK, source: media/../outside.png}\n'));
    assert.match(errorsOf(t.dir).join('\n'), /wrong form/);
  } finally { t.done(); }
});

test('an imports/IMP-nn.md reference must name an import that exists', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J09.md', rec('status: Discovered\nevidence:\n  - {label: MOCK, source: imports/IMP-99.md}\n'));
    assert.match(errorsOf(t.dir).join('\n'), /IMP-99\.md, which is not in imports/);
  } finally { t.done(); }
});

test('a broken counterpart does not crash the check; its own errors are reported', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J09.md', rec('status: Discovered\ncounterparts: [A-J10]\nsteps:\n  - {id: one, title: One, text: x, moved_to: x}\n'));
    put(t.dir, 'records/a/A-J10.md', rec('status: Discovered\nsteps: broken\n', 'A-J10'));
    const e = errorsOf(t.dir).join('\n');
    assert.match(e, /A-J10\.md steps/);
  } finally { t.done(); }
});
