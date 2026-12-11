// The drift check must catch real drift and must not fire on the read stamp.
import test from 'node:test';
import assert from 'node:assert/strict';
import { stripGeneratedAt, compareIndex } from '../tools/check-approvals.mjs';

const stampLine = 'Generated at 2026-12-11T13:14Z by `tools/generate-approvals.mjs` from the issues labelled `decision` in example/repo.';
const body = [
  '# Approvals index (generated)',
  '',
  stampLine,
  '',
  'Decisions: 1.',
  '',
  '| Decision ID | What | Issue |',
  '|---|---|---|',
  '| `DEC-one` | First | [#1](https://github.com/example/repo/issues/1) |',
  '',
];

test('the read stamp is not content', () => {
  const stripped = stripGeneratedAt(body.join('\n'));
  assert.equal(stripped.includes('Generated at'), false);
  assert.equal(stripped.includes('Decisions: 1.'), true);
});

test('two files that differ only in the stamp are current', () => {
  const other = body.map((line) => (/^Generated at /.test(line) ? 'Generated at 2026-12-12T09:00Z by `tools/generate-approvals.mjs` from the issues labelled `decision` in example/repo.' : line));
  assert.deepEqual(compareIndex(other.join('\n'), body.join('\n')), []);
});

test('a changed title is drift, named by line', () => {
  const edited = body.map((line) => line.replace('| First |', '| First, renamed |'));
  const diffs = compareIndex(edited.join('\n'), body.join('\n'));
  assert.equal(diffs.length, 1);
  assert.equal(diffs[0].line, 9);
  assert.equal(diffs[0].committed.includes('renamed'), true);
  assert.equal(diffs[0].expected.includes('| First |'), true);
});

test('a decision added live and missing from the file is drift', () => {
  const diffs = compareIndex(body.join('\n'), [...body, '| `DEC-two` | Second | [#2](https://github.com/example/repo/issues/2) |'].join('\n'));
  assert.equal(diffs.length, 1);
  assert.equal(diffs[0].expected.includes('DEC-two'), true);
});
