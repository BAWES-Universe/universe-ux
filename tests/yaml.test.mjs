import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseYaml, parseFrontMatter, YamlError } from '../tools/lib/yaml.mjs';

test('reads maps, lists, nested lists of maps and flow collections', () => {
  const v = parseYaml(`id: A-J01
flags: [Missing, Stale]
evidence:
  - label: CAPTURED
    source: IMP-04  # a comment
  - {label: MOCK, source: "a: b"}
queue:
- Q-1
- Q-2
n: 5
empty:
quoted: 'it''s'
`);
  assert.deepEqual(v, {
    id: 'A-J01', flags: ['Missing', 'Stale'],
    evidence: [{ label: 'CAPTURED', source: 'IMP-04' }, { label: 'MOCK', source: 'a: b' }],
    queue: ['Q-1', 'Q-2'], n: 5, empty: null, quoted: "it's",
  });
});

test('dates, urls and hashes in text stay text', () => {
  const v = parseYaml('date: 2026-12-05\nurl: https://example.com/a#b\nissue: "#12"\nrev: R6 · 4 Dec 2026\n');
  assert.deepEqual(v, { date: '2026-12-05', url: 'https://example.com/a#b', issue: '#12', rev: 'R6 · 4 Dec 2026' });
});

test('text blocks keep their lines', () => {
  const v = parseYaml('text: |\n  one\n  two\nafter: x\n');
  assert.equal(v.text, 'one\ntwo\n');
  assert.equal(v.after, 'x');
});

test('refuses what it does not support instead of guessing', () => {
  for (const bad of ['a: &x 1', 'a: *x', 'a: !!str 1', '\tkey: 1', 'a: 1\na: 2', 'a: [1, 2', '<<: x', '__proto__: 1', 'a: 1\n---\nb: 2']) {
    assert.throws(() => parseYaml(bad), YamlError, bad);
  }
});

test('front matter is required and must be a map', () => {
  assert.throws(() => parseFrontMatter('no front matter'), YamlError);
  assert.throws(() => parseFrontMatter('---\n- a\n---\n'), YamlError);
  const { data, body } = parseFrontMatter('---\nid: x\n---\nBody here\n');
  assert.equal(data.id, 'x');
  assert.equal(body, 'Body here\n');
});
