import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync, cpSync, symlinkSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { j } from './scan-helpers.mjs';
import { isInside, isPrivateAddress, isPrivateHost, checkInternal, checkExternal, extractLinks, anchorsOf, slugify } from '../tools/check-links.mjs';

function tree(files) {
  const dir = mkdtempSync(join(tmpdir(), 'ux-links-'));
  for (const [rel, text] of Object.entries(files)) { mkdirSync(join(dir, rel, '..'), { recursive: true }); writeFileSync(join(dir, rel), text); }
  return { dir, done: () => rmSync(dir, { recursive: true, force: true }), all: Object.keys(files).filter((f) => f.endsWith('.md')).map((f) => join(dir, f)) };
}

test('relative links, images and heading anchors are checked', () => {
  const t = tree({
    'README.md': '# Top\n[ok](docs/a.md) [ok2](docs/a.md#second-part) ![pic](media/p.png) [self](#top)\n[bad](docs/missing.md) [badanchor](docs/a.md#nope) ![x](media/none.png)\n',
    'docs/a.md': '# A\n\n## Second part\n',
    'media/p.png': 'x',
  });
  try {
    const msgs = checkInternal(t.dir, t.all).map((p) => p.message);
    assert.equal(msgs.length, 3, msgs.join('\n'));
    assert.ok(msgs.some((m) => /docs\/missing\.md/.test(m)));
    assert.ok(msgs.some((m) => /heading "nope"/.test(m)));
    assert.ok(msgs.some((m) => /media\/none\.png/.test(m)));
  } finally { t.done(); }
});

test('links inside code fences and inline code are examples, not links; issue numbers are left alone', () => {
  const t = tree({ 'a.md': '```\n[x](nowhere.md)\n```\nUse `[y](nothing.md)` and see #12.\n[issue](#12)\n' });
  try { assert.deepEqual(checkInternal(t.dir, t.all), []); } finally { t.done(); }
});

test('a link that leaves the repository or runs code is an error', () => {
  const t = tree({ 'a.md': '[up](../../etc/passwd) [js](' + j('java', 'script:') + 'alert(1))\n' });
  try { assert.equal(checkInternal(t.dir, t.all).length, 2); } finally { t.done(); }
});

test('front matter links are found too', () => {
  const links = extractLinks('---\nsource: https://example.com/a\nevidence:\n  - {source: https://example.com/b}\n---\nBody [x](https://example.com/c)\n').map((l) => l.url);
  assert.deepEqual(links.sort(), ['https://example.com/a', 'https://example.com/b', 'https://example.com/c']);
});

test('anchors follow the GitHub rules, with repeats numbered', () => {
  assert.deepEqual([...anchorsOf('# One Two\n## What\'s new?\n## One Two\n')].sort(), ['one-two', 'one-two-1', 'whats-new']);
});

test('external links: 404 blocks, 5xx and unreachable only warn, private hosts are never fetched', async () => {
  const hits = [];
  const server = http.createServer((req, res) => { hits.push(req.url); res.statusCode = { '/ok': 200, '/gone': 404, '/boom': 503 }[req.url] ?? 200; res.end('x'); });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;
  const t = tree({ 'a.md': '[a](https://docs.sample.org/ok) [b](https://docs.sample.org/gone) [c](https://docs.sample.org/boom) [d](https://127.0.0.1:1/never) [e](https://' + j('192.168', '.1.5') + '/x)\n' });
  try {
    // Route every https url to the local server; this stands in for the network.
    const fetchImpl = (url, init) => { const u = new URL(url); if (u.hostname !== 'docs.sample.org') throw Object.assign(new Error('no route'), { name: 'Error' }); return fetch(`http://127.0.0.1:${port}${u.pathname}`, init); };
    const problems = await checkExternal(t.dir, t.all, { fetchImpl, allowPrivate: false });
    const byLevel = (l) => problems.filter((p) => p.level === l).map((p) => p.message);
    assert.equal(byLevel('error').length, 1);
    assert.match(byLevel('error')[0], /gone.*404/);
    assert.equal(byLevel('warning').length, 1);
    assert.match(byLevel('warning')[0], /boom.*503/);
    assert.ok(!hits.includes('/never'));
  } finally { server.close(); t.done(); }
});

test('anchors keep an underscore inside a word and drop one that only marks emphasis', () => {
  const a = anchorsOf('## snake_case_name\n## _Emphasised_ title\n## `a_b` call\n## __init__\n');
  assert.deepEqual([...a].sort(), ['a_b-call', 'emphasised-title', 'init', 'snake_case_name']);
});

test('a malformed percent sign in a link is reported or kept, never a crash', () => {
  const t = tree({ 'a.md': '# A\n[x](100%.md) [y](b.md#100%) [z](%E0%A4%A.md)\n', 'b.md': '# B\n' });
  try {
    const msgs = checkInternal(t.dir, t.all).map((p) => p.message);
    assert.equal(msgs.length, 3, msgs.join(' | '));
    assert.ok(msgs.every((m) => /broken link/.test(m)));
  } finally { t.done(); }
});

test('links with any other scheme are not treated as files, but javascript: still blocks', () => {
  // Built at run time so this file does not itself hold insecure or code-running links.
  const md = ['# Top', `[a](${j('ft', 'p://host/f')}) [b](${j('w', 's://host/s')}) [c](${j('w', 'ss://host/s')}) [d](mailto:x@y.z) [e](//cdn/x) [f](${j('java', 'script:void(0)')})`, ''].join('\n');
  const t = tree({ 'README.md': md });
  try {
    const msgs = checkInternal(t.dir, t.all).map((p) => p.message);
    assert.equal(msgs.length, 1, msgs.join('\n'));
    assert.match(msgs[0], /runs code/);
  } finally { t.done(); }
});

test('the repository boundary is a real folder boundary, not a name prefix', () => {
  assert.equal(isInside('/work/repo', '/work/repo/docs/a.md'), true);
  assert.equal(isInside('/work/repo', '/work/repo'), true);
  assert.equal(isInside('/work/repo', '/work/repo/..hidden/a.md'), true);
  assert.equal(isInside('/work/repo', '/work/repo-private/a.md'), false);
  assert.equal(isInside('/work/repo', '/work/other/a.md'), false);
  assert.equal(isInside('/work/repo', '/work/repo/../repo-private/a.md'), false);
});

test('a heading that holds a link is slugged from its text alone, as GitHub does', () => {
  assert.deepEqual([...anchorsOf('## [Foo](https://example.com/z) and `code`\n')], ['foo-and-code']);
  assert.deepEqual([...anchorsOf('## Plain ![logo](a.png) heading\n')], ['plain-logo-heading']);
});

test('the command line check runs, and fails on a broken link, from a folder whose name has a space and a hash', () => {
  const base = mkdtempSync(join(tmpdir(), 'ux-cli-'));
  const dir = join(base, 'my repo #1');
  try {
    mkdirSync(dir);
    cpSync(new URL('../tools', import.meta.url), join(dir, 'tools'), { recursive: true });
    writeFileSync(join(dir, 'README.md'), '# T\n[bad](nope.md)\n');
    const r = spawnSync(process.execPath, [join(dir, 'tools', 'check-links.mjs'), '--root', dir], { encoding: 'utf8' });
    assert.equal(r.status, 1, `${r.stdout}${r.stderr}`);
    assert.match(r.stdout + r.stderr, /broken link: nope\.md/);
  } finally { rmSync(base, { recursive: true, force: true }); }
});

test('a dangling or looping symbolic link does not crash the check and is not followed', () => {
  const base = mkdtempSync(join(tmpdir(), 'ux-sym-'));
  try {
    cpSync(new URL('../tools', import.meta.url), join(base, 'tools'), { recursive: true });
    writeFileSync(join(base, 'README.md'), '# T\n[ok](#t)\n');
    symlinkSync(join(base, 'missing-target'), join(base, 'dangling.md'));
    mkdirSync(join(base, 'docs'));
    symlinkSync(join(base, 'docs'), join(base, 'docs', 'loop'));
    const r = spawnSync(process.execPath, [join(base, 'tools', 'check-links.mjs'), '--root', base], { encoding: 'utf8' });
    assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
    assert.match(r.stdout, /1 markdown file\(s\) checked/);
  } finally { rmSync(base, { recursive: true, force: true }); }
});

test('footnote definitions are not link definitions, real link definitions still are', () => {
  const found = extractLinks('Text[^1] and [ref].\n\n[^1]: See the notes\n[ref]: docs/a.md\n').map((l) => l.url);
  assert.deepEqual(found, ['docs/a.md']);
});

test('private and special addresses, IPv4 and IPv6, are recognised; public ones are not', () => {
  for (const a of ['127.0.0.1', '10.1.2.3', j('192.168', '.0.9'), '172.16.0.1', '169.254.169.254', '100.64.0.1', '0.0.0.0', '224.0.0.1', '::1', '::', 'fd00::1', 'fe80::1', 'fec0::1', 'ff02::1', '::ffff:127.0.0.1', '::ffff:7f00:1', '64:ff9b::a00:1', '2002:0a00:0001::1', '2001:db8::1', '::10.0.0.1']) assert.equal(isPrivateAddress(a), true, a);
  for (const a of ['8.8.8.8', '1.1.1.1', '93.184.216.35', '2606:4700:4700::1111', '2001:4860:4860::8888', '::ffff:8.8.8.8']) assert.equal(isPrivateAddress(a), false, a);
  for (const h of ['localhost', 'printer.local', 'intranet', '[fd00::1]', '[::1]', '2130706433', '0x7f.1']) assert.equal(isPrivateHost(new URL(`https://${h}/`).hostname), true, h);
  assert.equal(isPrivateHost('docs.sample.org'), false);
});

test('external check: a private IPv6 link is never requested, and a redirect to a private or non-https address is not followed', async () => {
  const asked = [];
  const t = tree({ 'a.md': '[v6](https://[fd00::1]/x) [redir](https://docs.sample.org/hop) [plain](https://docs.sample.org/down) [loop](https://docs.sample.org/loop)\n' });
  try {
    const fetchImpl = async (url, init) => {
      asked.push(url);
      assert.equal(init.redirect, 'manual');
      const u = new URL(url);
      const to = (loc) => ({ status: 302, headers: { get: () => loc } });
      if (u.pathname === '/hop') return to('https://[::1]:8080/admin');
      if (u.pathname === '/down') return to(j('ht', 'tp://docs.sample.org/plain'));
      if (u.pathname === '/loop') return to('/loop');
      return { status: 200, headers: { get: () => null } };
    };
    const problems = await checkExternal(t.dir, t.all, { fetchImpl });
    assert.ok(!asked.some((u) => /fd00|::1/.test(u)), asked.join(' '));
    assert.equal(problems.filter((p) => p.level === 'error').length, 0);
    assert.equal(problems.filter((p) => p.level === 'warning' && /could not confirm/.test(p.message)).length, 3, JSON.stringify(problems));
    assert.equal(asked.filter((u) => u.endsWith('/loop')).length, 6);
  } finally { t.done(); }
});

test('code fences close only with the same character and enough of them; examples inside stay examples', () => {
  const md = ['# Real', '````md', '```', '# Not a heading', '[x](nope.md)', '```', '~~~', '[y](nope2.md)', '````', '', '~~~sh', '[z](nope3.md)', '```', '[w](nope4.md)', '~~~', '', '## After'].join('\n');
  assert.deepEqual([...anchorsOf(md)], ['real', 'after']);
  assert.deepEqual(extractLinks(md), []);
});

test('Setext headings count as anchors; a rule under a list item or table does not', () => {
  const md = 'Introduction\n============\n\nSecond part\n-----------\n\n- item\n---\n\n| a | b |\n|---|---|\n';
  assert.deepEqual([...anchorsOf(md)], ['introduction', 'second-part']);
});

test('link destinations keep balanced and escaped parentheses, and an encoded # or ? names the real file', () => {
  const t = tree({
    'README.md': '# T\n[a](docs/a(b).md) [b](docs/c\\)d.md) [c](<docs/e f.md>) [d](notes%231.md) [e](notes%3F2.md "title")\n',
    'docs/a(b).md': '# x\n', 'docs/c)d.md': '# x\n', 'docs/e f.md': '# x\n', 'notes#1.md': '# x\n', 'notes?2.md': '# x\n',
  });
  try {
    assert.deepEqual(checkInternal(t.dir, t.all).map((p) => p.message), []);
    assert.deepEqual(extractLinks('[g](docs/a(b).md)').map((l) => l.url), ['docs/a(b).md']);
  } finally { t.done(); }
});

test('an address inside a link with brackets is read once, in full', () => {
  const url = j('https://docs.sample.org/a(b', ')');
  const found = extractLinks(`See [x](${url}) and also ${j('https://docs.sample.org/c', '.')}\n`).map((l) => l.url);
  assert.deepEqual(found.sort(), [url, 'https://docs.sample.org/c'].sort());
});

test('a scheme of one letter is not a file in the repository', () => {
  const t = tree({ 'README.md': '# T\n[open](x:document) [also](a:b)\n' });
  try { assert.deepEqual(checkInternal(t.dir, t.all), []); } finally { t.done(); }
});

test('a link that leaves the repository through a symbolic link is refused', () => {
  const base = mkdtempSync(join(tmpdir(), 'ux-out-'));
  try {
    mkdirSync(join(base, 'repo')); mkdirSync(join(base, 'sibling'));
    writeFileSync(join(base, 'sibling', 'a.md'), '# Heading\n');
    writeFileSync(join(base, 'repo', 'README.md'), '# T\n[doc](outside/a.md#heading)\n');
    symlinkSync(join(base, 'sibling'), join(base, 'repo', 'outside'));
    const msgs = checkInternal(join(base, 'repo'), [join(base, 'repo', 'README.md')]).map((p) => p.message);
    assert.equal(msgs.length, 1);
    assert.match(msgs[0], /symbolic link/);
  } finally { rmSync(base, { recursive: true, force: true }); }
});

test('--only never reads a symbolic link or a file under generated/ or dist/', () => {
  const base = mkdtempSync(join(tmpdir(), 'ux-only-'));
  try {
    cpSync(new URL('../tools', import.meta.url), join(base, 'tools'), { recursive: true });
    writeFileSync(join(base, 'README.md'), '# T\n');
    mkdirSync(join(base, 'docs'));
    symlinkSync(join(base, 'docs'), join(base, 'alias.md'));
    mkdirSync(join(base, 'dist'));
    writeFileSync(join(base, 'dist', 'x.md'), `${j('[a](https://', 'docs.sample.org/never)')}\n`);
    const r = spawnSync(process.execPath, [join(base, 'tools', 'check-links.mjs'), '--root', base, '--external', '--only', 'alias.md', 'dist/x.md'], { encoding: 'utf8' });
    assert.equal(r.status, 0, `${r.stdout}${r.stderr}`);
    assert.doesNotMatch(r.stdout, /never|alias/);
  } finally { rmSync(base, { recursive: true, force: true }); }
});

test('anchors: underscores inside inline code stay, emphasis underscores go', () => {
  assert.ok(anchorsOf('## `__init__`\n').has('__init__'));
  assert.ok(anchorsOf('## _Emphasised_ title\n').has('emphasised-title'));
  assert.equal(slugify('A `snake_case` word'), 'a-snake_case-word');
});

test('anchors: a generated name that is already taken is skipped, like GitHub does', () => {
  const a = anchorsOf('# A\n# A\n# A-1\n');
  assert.deepEqual([...a].sort(), ['a', 'a-1', 'a-1-1']);
  assert.deepEqual([...anchorsOf('# Same\n# Same\n# Same\n')].sort(), ['same', 'same-1', 'same-2']);
});

test('links whose text or destination runs over a line break are read', () => {
  const urls = (md) => extractLinks(md).map((l) => `${l.url}@${l.line}`);
  assert.deepEqual(urls('see [read\nmore](missing.md) now\n'), ['missing.md@2']);
  assert.deepEqual(urls('[guide](\n  docs/missing.md\n)\n'), ['docs/missing.md@1']);
  assert.deepEqual(urls('[guide](docs/a.md\n"a title")\n'), ['docs/a.md@1']);
  assert.deepEqual(urls('plain ](stray.md) text\n\n[x](ok.md)\n'), ['ok.md@3'], 'a closing bracket with no opening one in its paragraph is not a link');
  assert.deepEqual(urls('```\n[a](in-code.md)\n```\n[b](out.md)\n'), ['out.md@4']);
});

test('a bracketed reference destination may hold spaces', () => {
  assert.deepEqual(extractLinks('[ref]: <docs/a b.md>\n').map((l) => l.url), ['docs/a b.md']);
  assert.deepEqual(extractLinks('[ref]: docs/plain.md "title"\n').map((l) => l.url), ['docs/plain.md']);
  assert.deepEqual(extractLinks('[^1]: a note, not a link\n'), []);
});

test('a file name cannot forge a workflow command in the link check output', () => {
  const t = tree({ 'a\n::warning::forged\nb.md': '[x](missing.md)\n' });
  try {
    const out = spawnSync('node', [join(process.cwd(), 'tools', 'check-links.mjs'), '--root', t.dir], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: 'true' } });
    assert.ok(!/^::warning::forged/m.test(out.stdout), out.stdout);
    assert.match(out.stdout, /::error file=a%0A%3A%3Awarning%3A%3Aforged%0Ab\.md,line=1::/);
  } finally { t.done(); }
});
