// The drift check must catch real drift and must not fire on the read stamp.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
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

const script = fileURLToPath(new URL('../tools/check-approvals.mjs', import.meta.url));

async function runCheck({ file, issues }) {
  const dir = await mkdtemp(join(tmpdir(), 'approvals-'));
  const from = join(dir, 'issues.json');
  await writeFile(from, JSON.stringify(issues));
  return spawnSync(process.execPath, [script, '--from', from], {
    env: {
      ...process.env,
      APPROVALS_FILE: file,
      APPROVALS_REPO: 'example/repo',
      GITHUB_STEP_SUMMARY: '',
    },
    encoding: 'utf8',
  });
}

test('the read stamp keeps its place and loses only its moment', () => {
  const stripped = stripGeneratedAt(body.join('\n')).split('\n');
  assert.equal(stripped.length, body.length);
  assert.equal(stripped[2].includes('13:14Z'), false);
  assert.equal(stripped[2].includes('in example/repo.'), true);
  assert.equal(stripped[4], 'Decisions: 1.');
});

test('two files that differ only in the stamp are current', () => {
  const other = body.map((line) => (/^Generated at /.test(line) ? 'Generated at 2026-12-12T09:00Z by `tools/generate-approvals.mjs` from the issues labelled `decision` in example/repo.' : line));
  assert.deepEqual(compareIndex(other.join('\n'), body.join('\n')), []);
});

test('a change elsewhere on the stamp line is drift', () => {
  const edited = body.map((line) => line.replace('in example/repo.', 'in other/repo.'));
  const diffs = compareIndex(edited.join('\n'), body.join('\n'));
  assert.equal(diffs.length, 1);
  assert.equal(diffs[0].line, 3);
  assert.equal(diffs[0].committed.includes('other/repo'), true);
});

test('a changed title is drift, named by the line a reader sees', () => {
  const edited = body.map((line) => line.replace('| First |', '| First, renamed |'));
  const diffs = compareIndex(edited.join('\n'), body.join('\n'));
  assert.equal(diffs.length, 1);
  assert.equal(diffs[0].line, 9);
  assert.equal(diffs[0].committed.includes('renamed'), true);
  assert.equal(diffs[0].expected.includes('| First |'), true);
});

test('a decision added live and missing from the file is drift, named once', () => {
  const live = [...body.slice(0, -1), '| `DEC-two` | Second | [#2](https://github.com/example/repo/issues/2) |', ''];
  const diffs = compareIndex(body.join('\n'), live.join('\n'));
  assert.equal(diffs.length, 1);
  assert.equal(diffs[0].expected.includes('DEC-two'), true);
});

test('an index the check cannot find is a failure, not a pass', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'approvals-'));
  const result = await runCheck({ file: join(dir, 'nope.md'), issues: [] });
  assert.equal(result.status, 1, `${result.stdout}${result.stderr}`);
  assert.match(result.stdout, /approvals index: missing/);
});

test('an index the check cannot read is not a pass either', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'approvals-'));
  const result = await runCheck({ file: dir, issues: [] });
  assert.equal(result.status, 2, `${result.stdout}${result.stderr}`);
  assert.match(result.stdout, /approvals index: not checked/);
});
