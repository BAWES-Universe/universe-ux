// The proof that matters: a planted key is blocked, history counts, and removing it from the history passes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { writeFileSync, readFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scanRepo, report, safePath, withoutXmlNamespaces, annotationData, annotationValue } from '../tools/scan.mjs';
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
    execFileSync('git', ['-c', 'user.name=Sam', '-c', j('user.email=sam.real', '@', 'gmail.com'), '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', 'work'], { cwd: r.dir });
    const head = r.git('rev-parse', 'HEAD');
    const res = scanRepo({ repo: r.dir, base, head });
    assert.deepEqual(blocks(res), []);
    assert.ok(res.findings.some((f) => f.rule === 'author-email' && f.severity === 'warn'));
  } finally { r.done(); }
});

test('a token in a commit author NAME is blocked even when the email is a safe one', () => {
  const r = makeRepo();
  try {
    r.write('a.md', 'x\n');
    const base = r.commit('base');
    r.write('b.md', 'y\n');
    r.git('add', '-A');
    execFileSync('git', ['-c', `user.name=${fake.github()}`, '-c', 'user.email=dev@example.com', '-c', 'commit.gpgsign=false', 'commit', '-q', '-m', 'work'], { cwd: r.dir });
    const res = scanRepo({ repo: r.dir, base, head: r.git('rev-parse', 'HEAD') });
    assert.ok(blocks(res).some((f) => f.rule === 'github-token'), JSON.stringify(res.findings.map((f) => f.rule)));
  } finally { r.done(); }
});

test('a file NAME that holds a key is blocked, and the key is not printed in the log, summary or annotation', () => {
  const { r, base } = setup();
  const logs = [];
  const orig = console.log; console.log = (...a) => logs.push(a.join(' '));
  try {
    r.write(`notes/${fake.github()}.md`, 'hello\n');
    const head = r.commit('odd name');
    const res = scanRepo({ repo: r.dir, base, head });
    assert.ok(blocks(res).length > 0);
    const summaryFile = join(mkdtempSync(join(tmpdir(), 'ux-summary-')), 'summary.md');
    report(res, { github: true, summaryFile });
    report(res, {});
    assert.ok(!logs.join('\n').includes(fake.github()), 'the key from the file name was printed');
    const summary = readFileSync(summaryFile, 'utf8');
    assert.ok(summary.length > 0 && !summary.includes(fake.github()), 'the key from the file name was written to the job summary');
    assert.equal(safePath('docs/readme.md').text, 'docs/readme.md');
    assert.equal(safePath(`x/${fake.github()}.md`).safe, false);
  } finally { console.log = orig; r.done(); }
});

test('padding in front of a key on one very long line does not hide it, in text or inside a binary', () => {
  const { r, base } = setup();
  try {
    r.write('notes/long.md', `${'a'.repeat(25000)} ${fake.github()}\n`);
    r.write('pics/p.png', png({ trailing: `${'A'.repeat(25000)} ${fake.github()}` }));
    const head = r.commit('padded');
    const res = scanRepo({ repo: r.dir, base, head });
    const keyHits = blocks(res).filter((f) => f.rule === 'github-token').map((f) => f.where.path);
    assert.ok(keyHits.includes('notes/long.md'), 'text file');
    assert.ok(keyHits.includes('pics/p.png'), 'binary file');
  } finally { r.done(); }
});

test('a key stored as UTF-16 starting at an odd byte is found in a picture file', () => {
  const { r, base } = setup();
  try {
    const key = Buffer.from(fake.github(), 'utf16le');
    r.write('pics/odd.png', png({ trailing: Buffer.concat([Buffer.from([7]), key]) }));
    const head = r.commit('odd alignment');
    const res = scanRepo({ repo: r.dir, base, head });
    assert.ok(blocks(res).some((f) => f.rule === 'github-token'), JSON.stringify(res.findings.map((f) => `${f.rule}`)));
  } finally { r.done(); }
});

test('content the base branch already holds is still judged by its NEW name', () => {
  const r = makeRepo();
  try {
    r.write('README.md', 'x\n');
    r.write('snippets/example.txt', j('<svg xmlns="ht', 'tp://www.w3.org/2000/svg"><script>alert(1)</script></svg>\n'));
    r.write('snippets/vars.txt', 'plain notes\n');
    const base = r.commit('base');
    r.git('checkout', '-q', '-b', 'pr');
    r.write('pics/image.svg', j('<svg xmlns="ht', 'tp://www.w3.org/2000/svg"><script>alert(1)</script></svg>\n'));
    r.write('.env', 'plain notes\n');
    const head = r.commit('copies under new names');
    const res = scanRepo({ repo: r.dir, base, head });
    assert.ok(blocks(res).some((f) => f.rule === 'svg-active-content' && f.where.path === 'pics/image.svg'), JSON.stringify(res.findings.map((f) => f.rule)));
    assert.ok(blocks(res).some((f) => f.rule === 'file-name' && f.where.path === '.env'));
  } finally { r.done(); }
});

test('a pull request that changes only the link check or the self-test shows the "checks changed" notice', () => {
  const { r, base } = setup();
  try {
    r.write('tools/check-links.mjs', '// x\n');
    r.write('tools/scan-selftest.mjs', '// x\n');
    r.write('tests/links.test.mjs', '// x\n');
    const head = r.commit('touch the checks');
    const res = scanRepo({ repo: r.dir, base, head });
    assert.deepEqual(res.protectedChanged.sort(), ['tests/links.test.mjs', 'tools/check-links.mjs', 'tools/scan-selftest.mjs']);
  } finally { r.done(); }
});

test('a clean SVG with its normal w3.org namespace declarations passes; a real insecure link in it still blocks', () => {
  const { r, base } = setup();
  try {
    const ns = j('ht', 'tp://www.w3.org/2000/svg');
    const xl = j('ht', 'tp://www.w3.org/1999/xlink');
    r.write('pics/clean.svg', `<svg xmlns="${ns}" xmlns:xlink='${xl}' viewBox="0 0 2 2"><rect width="2" height="2"/></svg>\n`);
    const head = r.commit('clean svg');
    assert.deepEqual(blocks(scanRepo({ repo: r.dir, base, head })), []);
    const dc = j('ht', 'tp://purl.org/dc/elements/1.1/');
    const dt = j('ht', 'tp://www.w3.org/Graphics/SVG/1.1/DTD/svg11.dtd');
    r.write('pics/tool.svg', `<!DOCTYPE svg PUBLIC "-//W3C//DTD SVG 1.1//EN" "${dt}"><svg xmlns:dc="${dc}" xmlns="${ns}"><rect width="2" height="2"/></svg>\n`);
    const head3 = r.commit('svg from a design tool');
    assert.deepEqual(blocks(scanRepo({ repo: r.dir, base, head: head3 })), []);
    const unclosed = '<!DOCTYPE svg PUBLIC "x" "y" '.repeat(20000);
    const t0 = Date.now();
    assert.equal(withoutXmlNamespaces(unclosed), unclosed);
    assert.ok(Date.now() - t0 < 2000, 'a file of unclosed DOCTYPE openings is handled in linear time');
    const shifted = `${'\u0130'.repeat(5)}<!DOCTYPE svg SYSTEM "${j('ht', 'tp://sample.org/a.dtd')}">`;
    assert.equal(withoutXmlNamespaces(shifted), `${'\u0130'.repeat(5)}<!DOCTYPE svg SYSTEM "https://sample.org/a.dtd">`);
    // A bracket inside a quoted value or a comment does not open a subset, so a link after the DOCTYPE is still judged as written.
    const plain = j('ht', 'tp://sample.org/page');
    const tail = `<svg><text>${plain}</text></svg>]>`;
    assert.equal(withoutXmlNamespaces(`<!DOCTYPE svg PUBLIC "x[" "y">${tail}`), `<!DOCTYPE svg PUBLIC "x[" "y">${tail}`);
    assert.equal(withoutXmlNamespaces(`<!DOCTYPE svg [<!-- a [ here --><!ENTITY e "]">]>${tail}`), `<!DOCTYPE svg [<!-- a [ here --><!ENTITY e "]">]>${tail}`);
    r.write('pics/linked.svg', `<svg xmlns="${ns}"><desc>${j('ht', 'tp://tracker.sample.org/pixel')}</desc></svg>\n`);
    const head2 = r.commit('svg with a plain http link');
    assert.ok(blocks(scanRepo({ repo: r.dir, base, head: head2 })).some((f) => f.rule === 'insecure-link' && f.where.path === 'pics/linked.svg'));
  } finally { r.done(); }
});

test('a blocked file name does not stop its content being read under another name', () => {
  const { r, base } = setup();
  try {
    const body = `${fake.generic()}\n`;
    r.write('.env', body);
    r.write('notes/readme.md', body);
    const head = r.commit('same content under two names');
    const res = scanRepo({ repo: r.dir, base, head });
    assert.ok(res.findings.some((f) => f.rule === 'file-name'));
    assert.ok(res.findings.some((f) => f.rule === 'secret-assignment'));
    // Allowing only the name finding leaves the content finding in place.
    const nameOnly = res.findings.find((f) => f.rule === 'file-name');
    const allowed = res.findings.filter((f) => !(f.rule === nameOnly.rule && f.fingerprint === nameOnly.fingerprint));
    assert.ok(allowed.some((f) => f.rule === 'secret-assignment'));
  } finally { r.done(); }
});

test('the notice about changed checks never prints a file name that looks like a secret', () => {
  const secretName = `.github/workflows/${fake.github()}.yml`;
  const seen = [];
  const original = console.log;
  console.log = (...a) => seen.push(a.join(' '));
  try { report({ findings: [], suppressed: [], scanned: { commits: 1, files: 1, bytes: 0 }, protectedChanged: [secretName, 'tools/scan.mjs'] }, { github: true }); } finally { console.log = original; }
  const out = seen.join('\n');
  assert.ok(!out.includes(fake.github()));
  assert.match(out, /tools\/scan\.mjs/);
});

test('allowing one picture finding does not allow the same kind of finding in another file', () => {
  const { r, base } = setup();
  try {
    r.write('a.svg', '<svg><script>one()</script></svg>\n');
    r.write('b.svg', '<svg><script>two()</script></svg>\n');
    const head = r.commit('two bad svgs');
    const res = scanRepo({ repo: r.dir, base, head });
    const mine = res.findings.filter((f) => f.rule === 'svg-active-content');
    assert.equal(mine.length, 2);
    assert.notEqual(mine[0].fingerprint, mine[1].fingerprint);
  } finally { r.done(); }
});

test('an SVG address written with character references is blocked as an insecure link too', () => {
  const { r, base } = setup();
  try {
    r.write('c.svg', `<svg><desc>${j('&#104;', 'ttp://tracker.sample.org/pixel')}</desc></svg>\n`);
    const head = r.commit('encoded http address');
    assert.ok(blocks(scanRepo({ repo: r.dir, base, head })).some((f) => f.rule === 'insecure-link'));
  } finally { r.done(); }
});

test('merging the base branch back into the pull request does not make its files the pull request\'s own', () => {
  const { r, base } = setup();
  try {
    r.write('pr.md', 'only the pull request\n');
    r.commit('pr work');
    r.git('checkout', '-q', '-');
    r.write('main-only.md', `already on main: ${fake.github()}\n`);
    const mainTip = r.commit('main moves on');
    r.git('checkout', '-q', '-');
    r.git('merge', '-q', '--no-edit', mainTip);
    const head = r.git('rev-parse', 'HEAD').trim();
    const res = scanRepo({ repo: r.dir, base: mainTip, head });
    assert.deepEqual(res.findings.map((f) => f.rule), [], 'files already on the base branch are not re-reported');
    assert.ok(res.scanned.files <= 2, `scanned ${res.scanned.files} file versions`);
  } finally { r.done(); }
});

test('a file the pull request copies from the base branch under a new name is still scanned', () => {
  const { r, base } = setup();
  try {
    r.git('checkout', '-q', '-');
    r.write('main-only.md', `already on main: ${fake.github()}\n`);
    const mainTip = r.commit('main moves on');
    r.git('checkout', '-q', '-');
    r.git('merge', '-q', '--no-edit', mainTip);
    r.write('copy.md', `already on main: ${fake.github()}\n`);
    const head = r.commit('copy under a new name');
    const res = scanRepo({ repo: r.dir, base: mainTip, head });
    assert.ok(blocks(res).some((f) => f.where.path === 'copy.md'));
  } finally { r.done(); }
});

test('annotation text cannot end the line or start another command', () => {
  assert.equal(annotationData('a%b\r\n::error::x'), 'a%25b%0D%0A::error::x');
  assert.equal(annotationValue('a,b:c%d\n'), 'a%2Cb%3Ac%25d%0A');
  const { r, base } = setup();
  try {
    r.write('a,b%c.md', `key ${fake.github()}\n`);
    r.write('x\ny.md', `key ${fake.anthropic()}\n`);
    const head = r.commit('odd names');
    const out = spawnSync('node', [SCAN, '--repo', r.dir, '--base', base, '--head', head, '--config', '/nonexistent'], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: 'true', GITHUB_STEP_SUMMARY: '' } });
    assert.match(out.stdout, /::error file=a%2Cb%25c\.md,/);
    assert.match(out.stdout, /file=x%0Ay\.md,/);
    for (const line of out.stdout.split('\n')) if (line.startsWith('::')) assert.ok(/^::(error|warning) [^\n]*::/.test(line));
    assert.ok(!/^y\.md/m.test(out.stdout), 'a file name with a line break does not start a new log line');
  } finally { r.done(); }
});

test('a plain-byte PDF or archive with a text name is a binary file, but ordinary text that begins with "true" or "MZ" is text', () => {
  const { r, base } = setup();
  try {
    r.write('notes.txt', '%PDF-1.4\nno zero bytes in this one\n');
    r.write('readme-extra', 'PK\u0003\u0004 plain bytes\n');
    r.write('ok1.txt', 'true story, told plainly\n');
    r.write('ok2.txt', 'MZ is a pair of letters\n');
    const head = r.commit('odd files');
    const res = scanRepo({ repo: r.dir, base, head });
    const bad = blocks(res).filter((f) => f.rule === 'file-type').map((f) => f.where.path).sort();
    assert.deepEqual(bad, ['notes.txt', 'readme-extra']);
    assert.ok(!blocks(res).some((f) => /^ok\d\.txt$/.test(f.where.path)));
  } finally { r.done(); }
});

test('a file added in a pull request commit is still scanned when the base branch later gets the same file', () => {
  const { r, base } = setup();
  try {
    r.write('early.md', `pr only: ${fake.github()}\n`);
    r.commit('add early');
    r.remove('early.md');
    r.commit('remove early');
    r.git('checkout', '-q', '-');
    r.write('early.md', `pr only: ${fake.github()}\n`); // main independently gets the same bytes at the same path
    const mainTip = r.commit('main adds the same file');
    r.git('checkout', '-q', '-');
    const head = r.git('rev-parse', 'HEAD').trim();
    const res = scanRepo({ repo: r.dir, base: mainTip, head });
    assert.ok(blocks(res).some((f) => f.where.path === 'early.md'), 'the pull request\'s own earlier version is judged');
  } finally { r.done(); }
});

test('renaming a protected check file still gives the checks-changed notice', () => {
  const { r, base } = setup();
  try {
    r.write('tools/check-links.mjs', '// the link check\n');
    const withFile = r.commit('add');
    r.git('checkout', '-q', '-b', 'rename');
    r.git('mv', 'tools/check-links.mjs', 'moved.mjs');
    const head = r.commit('rename');
    const res = scanRepo({ repo: r.dir, base: withFile, head });
    assert.ok(res.protectedChanged.includes('tools/check-links.mjs'), JSON.stringify(res.protectedChanged));
  } finally { r.done(); }
});

test('a very large number of findings in one file is reported, not a crash', () => {
  const { r, base } = setup();
  try {
    const keyLine = `x ${fake.github()}\n`;
    r.write('many.md', keyLine.repeat(150000));
    const head = r.commit('many');
    const res = scanRepo({ repo: r.dir, base, head });
    assert.ok(blocks(res).length >= 1);
  } finally { r.done(); }
});
