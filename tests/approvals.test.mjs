import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { indexDecisions } from '../tools/generate-approvals.mjs';

const fixturePath = new URL('./fixtures/approvals-offline.json', import.meta.url);
const fixture = JSON.parse(readFileSync(fixturePath, 'utf8'));

function row(markdown, id) {
  const line = markdown.split('\n').find((item) => item.startsWith(`| \`${id}\``));
  assert.ok(line, `missing row ${id}`);
  return line.split('|').map((cell) => cell.trim());
}

test('a recorded supersession updates status and keeps a version with periods', () => {
  const before = JSON.stringify(fixture);
  const markdown = indexDecisions(fixture, 'example/repo');
  assert.equal(JSON.stringify(fixture), before, 'the original issue body stays unchanged');

  const clean = row(markdown, 'DEC-TEST-clean');
  assert.equal(clean[3], 'recorded, second source');
  assert.equal(clean[5], 'verified: release v0.5.7');
  assert.equal(clean[7], 'applied');
  assert.equal(clean[3].includes('imported, unverified'), false);

  const unrecorded = row(markdown, 'DEC-TEST-unrecorded');
  assert.equal(unrecorded[3], 'unresolved');
  assert.equal(unrecorded[5], 'unverified: waiting on v0.5.7');
  assert.equal(unrecorded[7], 'unresolved');

  const disagree = row(markdown, 'DEC-TEST-disagree');
  assert.equal(disagree[3], 'unresolved');
  assert.equal(disagree[5], 'unverified: held for v0.5.7');
  assert.equal(disagree[7], 'unresolved');
});

test('chat quotes, private notes, and unrecorded or disagreeing values are not published', () => {
  const markdown = indexDecisions(fixture, 'example/repo');
  for (const hidden of [
    'Ship the private draft now',
    'household-note-DO-NOT-COPY',
    'v9.9.9',
    'secretly-approved',
    'alpha-status',
    'beta-status',
    'Owner words',
  ]) {
    assert.equal(markdown.includes(hidden), false, hidden);
  }
  assert.match(markdown, /publication choice \(guide section 5\) is open/);
  assert.match(markdown, /example\/repo/);
});
