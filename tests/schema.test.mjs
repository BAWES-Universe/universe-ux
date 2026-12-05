import { test } from 'node:test';
import assert from 'node:assert/strict';
import { validate } from '../tools/lib/schema.mjs';

const ok = { id: 'A-J01', kind: 'journey', area: 'A', title: 'T', status: 'Discovered' };

test('a minimal record passes', () => {
  assert.deepEqual(validate('record.schema.json', ok).errors, []);
});

test('wrong words are named with what was allowed', () => {
  const { errors } = validate('record.schema.json', { ...ok, status: 'Seen', flags: ['Broken'], maturity: 'Maybe' });
  const text = errors.map((e) => `${e.path}: ${e.message}`).join('\n');
  assert.match(text, /status: must be one of: Discovered, Observed, Interactive, Checked, Verified live/);
  assert.match(text, /flags\[0\]/);
  assert.match(text, /maturity/);
});

test('missing required keys and bad ids are errors', () => {
  const { errors } = validate('record.schema.json', { id: 'Z-J1', kind: 'journey' });
  const paths = errors.map((e) => e.path);
  assert.ok(paths.includes('id'));
  assert.ok(paths.includes('area') && paths.includes('title') && paths.includes('status'));
});

test('unknown keys are warnings, not errors', () => {
  const r = validate('record.schema.json', { ...ok, mood: 'happy' });
  assert.deepEqual(r.errors, []);
  assert.equal(r.warnings[0].path, 'mood');
});

test('an unknown key inside a step is an error (steps are strict)', () => {
  const { errors } = validate('record.schema.json', { ...ok, steps: [{ id: 'a', title: 'T', text: 'x', colour: 'red' }] });
  assert.ok(errors.some((e) => e.path === 'steps[0].colour'));
});

test('evidence needs a label and a source; public accepts yes/no or true/false', () => {
  assert.ok(validate('record.schema.json', { ...ok, evidence: [{ label: 'CAPTURED' }] }).errors.some((e) => e.path === 'evidence[0].source'));
  assert.deepEqual(validate('record.schema.json', { ...ok, evidence: [{ label: 'CAPTURED', source: 'IMP-04', public: 'no' }] }).errors, []);
  assert.deepEqual(validate('record.schema.json', { ...ok, evidence: [{ label: 'CAPTURED', source: 'IMP-04', public: false }] }).errors, []);
  assert.ok(validate('record.schema.json', { ...ok, evidence: [{ label: 'CAPTURED', source: 'IMP-04', public: 'maybe' }] }).errors.length);
});

test('a source must be a link, a media file, or an id, never a local path or plain http', () => {
  for (const s of ['http://example.com/x', '/etc/passwd', 'C:\\x.png', '../x.png', 'file:///x']) {
    assert.ok(validate('record.schema.json', { ...ok, evidence: [{ label: 'MOCK', source: s }] }).errors.length, s);
  }
});

test('a picture must live under media/', () => {
  const step = (image) => ({ ...ok, steps: [{ id: 's', title: 'T', text: 'x', frames: [{ image, label: 'MOCK' }] }] });
  assert.deepEqual(validate('record.schema.json', step('media/a/b.png')).errors, []);
  assert.ok(validate('record.schema.json', step('elsewhere/b.png')).errors.length);
  assert.ok(validate('record.schema.json', step('media/b.exe')).errors.length);
});
