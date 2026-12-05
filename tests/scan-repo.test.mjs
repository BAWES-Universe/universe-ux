// The proof that matters: a planted key is blocked, history counts, and removing it from the history passes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { scanRepo } from '../tools/scan.mjs';
import { makeRepo, fake, j } from './scan-helpers.mjs';
import { png, chunk } from './scan-png.mjs';

const SCAN = join(process.cwd(), 'tools', 'scan.mjs');
const blocks = (r) => r.findings.filter((f) => f.severity === 'block');

function setup() {
  const r = makeRepo();
  r.write('README.md', '# Hello\nA made-up readme.\n');
  const base = r.commit('base');
  r.git('checkout', '-q', '-b', 'pr');
  return { r, base };
}

test('PROOF 1: a planted fake API key in a changed file is blocked', () => {
  const { r, base } = setup();
  try {
    r.write('notes/idea.md', `Use this: ${fake.anthropic()}\n`);
    const head = r.commit('add notes');
    const res = scanRepo({ repo: r.dir, base, head });
    assert.deepEqual(blocks(res).map((f) => f.rule), ['anthropic-key']);
    assert.equal(blocks(res)[0].where.path, 'notes/idea.md');
    assert.equal(blocks(res)[0].line, 1);
    assert.ok(!JSON.stringify(res).includes(fake.anthropic()), 'the report never holds the key');
  } finally { r.done(); }
});

test('PROOF 2: deleting the file in a later commit does NOT pass: the history still holds the key', () => {
  const { r, base } = setup();
  try {
    r.write('notes/idea.md', `Use this: ${fake.anthropic()}\n`);
    r.commit('add notes');
    r.remove('notes/idea.md');
    const head = r.commit('remove the key (too late)');
    const res = scanRepo({ repo: r.dir, base, head });
    const b = blocks(res);
    assert.equal(b.length, 1);
    assert.equal(b[0].rule, 'anthropic-key');
    assert.equal(b[0].where.inFinalFiles, false, 'reported as history-only');
  } finally { r.done(); }
});

test('PROOF 3: removing the key from the history (a clean rewrite) passes', () => {
  const { r, base } = setup();
  try {
    r.write('notes/idea.md', `Use this: ${fake.anthropic()}\n`);
    r.commit('add notes');
    r.git('checkout', '-q', '-B', 'pr', base);
    r.write('notes/idea.md', 'Use the key from your own settings.\n');
    const head = r.commit('add notes, clean');
    const res = scanRepo({ repo: r.dir, base, head });
    assert.deepEqual(blocks(res), []);
    assert.equal(res.scanned.commits, 1);
  } finally { r.done(); }
});

test('the CLI exits 1 on the planted key and 0 once it is gone from the history, and never prints the key', () => {
  const { r, base } = setup();
  try {
    r.write('notes/idea.md', `Use this: ${fake.anthropic()}\n`);
    const bad = r.commit('add notes');
    const run = (head) => spawnSync('node', [SCAN, '--repo', r.dir, '--base', base, '--head', head, '--config', '/nonexistent'], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '', GITHUB_STEP_SUMMARY: '' } });
    const failed = run(bad);
    assert.equal(failed.status, 1);
    assert.match(failed.stdout, /BLOCKED \[anthropic-key\] notes\/idea\.md:1/);
    assert.ok(!(failed.stdout + failed.stderr).includes(fake.anthropic().slice(6)), 'no part of the key past the prefix is printed');
    r.git('checkout', '-q', '-B', 'pr', base);
    r.write('notes/idea.md', 'Clean.\n');
    const good = r.commit('clean');
    const passed = run(good);
    assert.equal(passed.status, 0, passed.stdout);
    assert.match(passed.stdout, /0 blocked/);
  } finally { r.done(); }
});

test('GitHub annotations are written when running in Actions, with the file and line', () => {
  const { r, base } = setup();
  try {
    r.write('a.md', `\n\nkey ${fake.github()}\n`);
    const head = r.commit('x');
    const out = spawnSync('node', [SCAN, '--repo', r.dir, '--base', base, '--head', head, '--config', '/nonexistent'], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: 'true', GITHUB_STEP_SUMMARY: '' } });
    assert.match(out.stdout, /::error file=a\.md,line=3,title=Scan blocked \(github-token\)::/);
  } finally { r.done(); }
});

test('a key in a commit message, a branch name or a PR title or description is blocked', () => {
  const { r, base } = setup();
  try {
    r.write('a.md', 'fine\n');
    const head = r.commit(`fix thing ${fake.stripe()}`);
    assert.ok(blocks(scanRepo({ repo: r.dir, base, head })).some((f) => f.rule === 'stripe-key' && f.where.commit));
    r.git('checkout', '-q', '-B', 'pr', base);
    r.write('a.md', 'fine\n');
    const clean = r.commit('fine');
    const ev = join(r.dir, '..', `event-${Date.now()}.json`);
    writeFileSync(ev, JSON.stringify({ pull_request: { title: 'ok', body: `token ${fake.github()}`, head: { ref: 'branch' } } }));
    const res = scanRepo({ repo: r.dir, base, head: clean, event: ev });
    assert.ok(blocks(res).some((f) => f.rule === 'github-token' && f.where.pr === 'description'));
  } finally { r.done(); }
});

test('forbidden file names are blocked whatever they hold', () => {
  const { r, base } = setup();
  try {
    for (const name of ['.env', '.env.local', 'deploy/id_rsa', 'cert.pem', 'session.har', 'debug.log', 'data.sqlite', 'bundle.zip', 'report.pdf']) r.write(name, 'harmless\n');
    const head = r.commit('files');
    const res = scanRepo({ repo: r.dir, base, head });
    assert.equal(blocks(res).filter((f) => f.rule === 'file-name').length, 9);
  } finally { r.done(); }
});

test('a picture with hidden text and one with bytes after its end are blocked; a clean one passes', () => {
  const { r, base } = setup();
  try {
    r.write('media/clean.png', png());
    r.write('media/text.png', png({ extra: [chunk('tEXt', Buffer.from('Author\0Sam Example'))] }));
    r.write('media/tail.png', png({ trailing: 'extra bytes after the end' }));
    const head = r.commit('pictures');
    const res = scanRepo({ repo: r.dir, base, head });
    const byPath = Object.fromEntries(blocks(res).map((f) => [f.where.path, f.rule]));
    assert.deepEqual(byPath, { 'media/text.png': 'picture-metadata', 'media/tail.png': 'picture-trailing-data' });
  } finally { r.done(); }
});

test('only what is new in the pull request is judged; older content on the base branch is not', () => {
  const r = makeRepo();
  try {
    r.write('old.md', `legacy ${fake.github()}\n`);
    const base = r.commit('legacy content already on main');
    r.git('checkout', '-q', '-b', 'pr');
    r.write('new.md', 'clean\n');
    const head = r.commit('clean change');
    assert.deepEqual(blocks(scanRepo({ repo: r.dir, base, head })), []);
  } finally { r.done(); }
});

test('.uxscan.json can let one reviewed match through by fingerprint, and only with a reason', () => {
  const { r, base } = setup();
  try {
    r.write('a.md', 'see ' + j('ht', 'tp://example.com/license') + ' for the standard text\n');
    const head = r.commit('license link');
    const first = scanRepo({ repo: r.dir, base, head });
    const f = blocks(first)[0];
    assert.equal(f.rule, 'insecure-link');
    const cfg = join(r.dir, '..', `cfg-${Date.now()}.json`);
    writeFileSync(cfg, JSON.stringify({ allow: [{ rule: f.rule, fingerprint: f.fingerprint, reason: 'Standard license wording, reviewed.' }] }));
    const second = scanRepo({ repo: r.dir, base, head, config: cfg });
    assert.deepEqual(blocks(second), []);
    assert.equal(second.suppressed.length, 1);
    writeFileSync(cfg, JSON.stringify({ allow: [{ rule: f.rule, fingerprint: f.fingerprint, reason: 'ok' }] }));
    assert.throws(() => scanRepo({ repo: r.dir, base, head, config: cfg }), /reason/);
  } finally { r.done(); }
});

test('a pull request that changes the checks themselves says so', () => {
  const { r, base } = setup();
  try {
    r.write('tools/scan/rules.mjs', '// changed\n');
    r.write('.github/workflows/scan.yml', 'name: x\n');
    const head = r.commit('change the checks');
    assert.deepEqual(scanRepo({ repo: r.dir, base, head }).protectedChanged.sort(), ['.github/workflows/scan.yml', 'tools/scan/rules.mjs']);
  } finally { r.done(); }
});

test('a personal-looking commit author email is a warning, not a block', () => {
  const r = makeRepo();
  try {
    r.write('a.md', 'x\n');
    const base = r.commit('base');
    r.write('b.md', 'y\n');
    r.git('add', '-A');
    execFileSync('git', ['-c', 'user.name=Sam', '-c', j('user.email=sam.real', '@', 'gmail.com'), 'commit', '-q', '-m', 'work'], { cwd: r.dir });
    const head = r.git('rev-parse', 'HEAD');
    const res = scanRepo({ repo: r.dir, base, head });
    assert.deepEqual(blocks(res), []);
    assert.ok(res.findings.some((f) => f.rule === 'author-email' && f.severity === 'warn'));
  } finally { r.done(); }
});
