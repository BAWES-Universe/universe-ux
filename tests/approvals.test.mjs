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

test('the index lists decision ID, title, and issue link', () => {
  const before = JSON.stringify(fixture);
  const markdown = indexDecisions(fixture, 'example/repo');
  assert.equal(JSON.stringify(fixture), before, 'the issue body stays unchanged');

  const clean = row(markdown, 'DEC-TEST-clean');
  assert.equal(clean[1], '`DEC-TEST-clean`');
  assert.equal(clean[2], 'Periods stay on the issue');
  assert.equal(clean[3], '[#1](https://example.com/decisions/1)');
  assert.equal(clean.length, 5);

  const other = row(markdown, 'DEC-TEST-other');
  assert.equal(other[2], 'A second row');
  assert.equal(other[3], '[#2](https://example.com/decisions/2)');
  assert.match(markdown, /\| Decision ID \| What \| Issue \|/);
  assert.match(markdown, /example\/repo/);
  assert.match(markdown, /navigation index only/);
});

test('approval status, versions, and chat text stay off the index', () => {
  const markdown = indexDecisions(fixture, 'example/repo');
  for (const hidden of [
    'recorded, second source',
    'secretly-approved',
    'alpha-status',
    'v0.5.7',
    'v0.5.8',
    'v9.9.9',
    'Ship the private draft now',
    'household-note-DO-NOT-COPY',
    'Owner words',
    'Verification',
    'Corrections',
    'unresolved',
    'imported from Claude notes',
  ]) {
    assert.equal(markdown.includes(hidden), false, hidden);
  }
});
