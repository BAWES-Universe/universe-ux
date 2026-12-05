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

test('an apostrophe inside a plain value does not hide a comment', () => {
  assert.deepEqual(parseYaml("summary: see 'help # editor note\n"), { summary: "see 'help" });
  assert.deepEqual(parseYaml("a: 'x # kept'  # dropped\nb: \"y # kept\" # dropped\n"), { a: 'x # kept', b: 'y # kept' });
});

test('a malformed unicode escape is refused, a valid one works', () => {
  assert.throws(() => parseYaml('title: "\\uZZZZ"'), YamlError);
  assert.throws(() => parseYaml('title: "\\u12"'), YamlError);
  assert.equal(parseYaml('title: "\\u0041"').title, 'A');
});

test('flow maps refuse merge keys and prototype keys too', () => {
  for (const bad of ['a: {<<: x}', 'a: {__proto__: 1}', 'a: {constructor: 1}']) assert.throws(() => parseYaml(bad), YamlError, bad);
  assert.deepEqual(parseYaml('a: {b: 1, c: two}'), { a: { b: 1, c: 'two' } });
});

test('comment-shaped lines inside a text block are text', () => {
  const v = parseYaml('summary: |\n  # Heading\n  body\n\n  # Another\nnext: 1\n');
  assert.equal(v.summary, '# Heading\nbody\n\n# Another\n');
  assert.equal(v.next, 1);
});

test('a quoted value right after a quoted key keeps its # (compact flow pair)', () => {
  const v = parseYaml('evidence: [{label: MOCK, source: "https://example.com", "note":"Keep # as text"}]\n');
  assert.equal(v.evidence[0].note, 'Keep # as text');
  assert.equal(v.evidence[0].source, 'https://example.com');
});

test('a comment less indented than the text block ends the block and stays out of it', () => {
  const v = parseYaml('summary: |\n    body\n  # editor note\nnext: value\n');
  assert.equal(v.summary, 'body\n');
  assert.equal(v.next, 'value');
});
