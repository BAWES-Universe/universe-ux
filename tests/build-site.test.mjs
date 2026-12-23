import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync, symlinkSync, lstatSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tempRoot } from './helpers.mjs';

const BUILD = fileURLToPath(new URL('../tools/build-site.mjs', import.meta.url));

test('the site builds from valid records and is safe by construction (no inline script or style, CSP, no remote files)', () => {
  const t = tempRoot();
  try {
    execFileSync('node', [BUILD, '--root', t.dir], { encoding: 'utf8' });
    const dist = join(t.dir, 'dist');
    for (const f of ['index.html', 'app.js', 'lib.mjs', 'style.css', 'data/index.json', 'data/coverage.json', 'data/records.json', 'data/export.md']) assert.ok(existsSync(join(dist, f)), f);
    const html = readFileSync(join(dist, 'index.html'), 'utf8');
    assert.match(html, /Content-Security-Policy/);
    assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)[^>]*>[^<]/, 'no inline script');
    assert.doesNotMatch(html, /\sstyle=|<style/i, 'no inline style');
    assert.doesNotMatch(readFileSync(join(dist, 'style.css'), 'utf8'), /https?:\/\//i, 'the stylesheet loads nothing from another site');
    const remote = [...html.matchAll(/<(?:script|link|img)[^>]*\s(?:src|href)="(https?:[^"]+)"/g)].map((m) => m[1]);
    assert.deepEqual(remote, ['https://ux.bawes.net/'], 'only the non-fetching canonical link may be absolute');
    assert.match(html, /<link rel="canonical" href="https:\/\/ux\.bawes\.net\/">/);
    assert.doesNotMatch(html, /frame-ancestors/, 'frame-ancestors is a header, not a meta tag');
    for (const f of ['app.js', 'compare.js', 'sentry-config.js']) assert.doesNotMatch(readFileSync(join(dist, f), 'utf8'), /\binnerHTML\b|\binsertAdjacentHTML\b|\beval\(|new Function\(|document\.write/);
    assert.ok(readdirSync(join(dist, 'media')).length > 0, 'pictures copied');
  } finally { t.done(); }
});

test('the site does not build from records that fail validation', () => {
  const t = tempRoot();
  try {
    mkdirSync(join(t.dir, 'records', 'a'), { recursive: true });
    writeFileSync(join(t.dir, 'records', 'a', 'A-S99.md'), '---\nid: A-S99\nkind: surface\n---\n');
    const r = spawnSync('node', [BUILD, '--root', t.dir], { encoding: 'utf8' });
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /Not building/);
    assert.ok(!existsSync(join(t.dir, 'dist')));
  } finally { t.done(); }
});

test('tag colours use one-word class names: no escaped spaces in the stylesheet, and the viewer joins words with a hyphen', () => {
  const css = readFileSync(new URL('../site/style.css', import.meta.url), 'utf8');
  const app = readFileSync(new URL('../site/app.js', import.meta.url), 'utf8');
  assert.ok(!/\\ /.test(css), 'style.css has an escaped space in a selector; a class name cannot contain a space');
  assert.match(css, /\.tag\.st-Verified-live/);
  assert.match(css, /\.tag\.ev-BUILT-RENDER/);
  assert.match(app, /replace\(\/\\s\+\/g, '-'\)/);
});

test('grid columns never demand more width than a small phone screen has', () => {
  const css = readFileSync(new URL('../site/style.css', import.meta.url), 'utf8');
  // The narrowest screen we design for is 320px wide, which leaves 288px inside the page padding.
  for (const [, px] of css.matchAll(/minmax\((\d+)px\s*,\s*1fr\)/g)) assert.ok(Number(px) <= 288, `a grid column needs ${px}px; wrap it as min(${px}px,100%)`);
});

// ---- E3: the build holds only allowlisted public material --------------------------------------------------------

import { put } from './helpers.mjs';
import { verifyBuild, publicView, mediaNamedIn, isSafeMedia } from '../tools/lib/publish.mjs';
import { loadAndCheck } from '../tools/lib/problems.mjs';
import { statSync, rmSync } from 'node:fs';

const listAll = (dir, rel = '') => readdirSync(join(dir, rel), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? listAll(dir, rel ? `${rel}/${e.name}` : e.name) : [rel ? `${rel}/${e.name}` : e.name]));
const MARK = 'WITHHELD-MARKER-7Q2X';
const planted = (extra = '') => `---\nid: A-J77\nkind: journey\narea: A\ntitle: "${MARK} private journey"\nstatus: Discovered\npublic: no\nsummary: "${MARK} summary"\n${extra}---\n${MARK} body text that must never be published. media/only-for-withheld.png\n`;

test('E3: a record marked public: no and an orphan picture are both absent from the build, and so is anything that names them', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J77.md', planted());
    writeFileSync(join(t.dir, 'media', 'only-for-withheld.png'), readFileSync(join(t.dir, 'media', 'sample-start.png')));
    writeFileSync(join(t.dir, 'media', 'orphan-secret.png'), readFileSync(join(t.dir, 'media', 'sample-start.png')));
    const r = spawnSync('node', [BUILD, '--root', t.dir], { encoding: 'utf8' });
    assert.equal(r.status, 0, r.stdout + r.stderr);
    assert.match(r.stdout, /1 held back/);
    const dist = join(t.dir, 'dist');
    const files = listAll(dist);
    assert.ok(!files.includes('media/orphan-secret.png'), 'an orphan picture is not copied');
    assert.ok(!files.includes('media/only-for-withheld.png'), 'a picture only a withheld record names is not copied');
    for (const f of files.filter((x) => /\.(json|md|html|js|mjs|css)$/.test(x))) {
      const text = readFileSync(join(dist, f), 'utf8');
      assert.ok(!text.includes(MARK), `${f} holds withheld text`);
      assert.ok(!/A-J77/.test(text), `${f} names the withheld record`);
    }
    // The allowlist is exact: site files, the five data files (the status board's GitHub read included), and pictures that included records name.
    assert.deepEqual(files.filter((x) => !x.startsWith('media/')).sort(), ['404.html', '_headers', 'app.js', 'apple-touch-icon.png', 'compare-lib.mjs', 'compare.js', 'data/coverage.json', 'data/export.md', 'data/index.json', 'data/records.json', 'data/status-github.json', 'favicon.png', 'favicon.svg', 'index.html', 'inter.woff2', 'lib.mjs', 'logo.svg', 'sentry-config.js', 'space-grotesk.woff2', 'status-lib.mjs', 'style.css', 'universe-ux-social.png']);
    assert.ok(files.includes('media/sample-start.png'), 'a picture a public record names is copied');
    // The counts do not count the withheld record either.
    const idx = JSON.parse(readFileSync(join(dist, 'data/index.json'), 'utf8'));
    assert.ok(!idx.records.some((x) => x.id === 'A-J77'));
  } finally { t.done(); }
});

test('E3: a public record that points at a withheld record stops the build instead of naming it', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J77.md', planted());
    put(t.dir, 'records/a/A-J78.md', `---\nid: A-J78\nkind: journey\narea: A\ntitle: Public journey\nstatus: Discovered\ncounterparts: [A-J77]\n---\n`);
    const r = spawnSync('node', [BUILD, '--root', t.dir], { encoding: 'utf8' });
    assert.notEqual(r.status, 0);
    assert.match(r.stderr, /held back/);
    assert.ok(!existsSync(join(t.dir, 'dist')), 'nothing is left behind');
  } finally { t.done(); }
});

test('E3: the check on the finished output catches a stray file and a withheld id', () => {
  const t = tempRoot();
  try {
    execFileSync('node', [BUILD, '--root', t.dir], { encoding: 'utf8' });
    const dist = join(t.dir, 'dist');
    const loaded = loadAndCheck(t.dir).loaded;
    const view = publicView(loaded, t.dir);
    assert.deepEqual(verifyBuild(dist, { media: view.media, withheld: [] }), []);
    writeFileSync(join(dist, 'stray.txt'), 'x');
    writeFileSync(join(dist, 'media', 'orphan.png'), 'x');
    assert.deepEqual(verifyBuild(dist, { media: view.media, withheld: [] }).sort(), ['unexpected file in the build: media/orphan.png', 'unexpected file in the build: stray.txt']);
    rmSync(join(dist, 'stray.txt')); rmSync(join(dist, 'media', 'orphan.png'));
    const someId = JSON.parse(readFileSync(join(dist, 'data/index.json'), 'utf8')).records[0].id;
    assert.ok(verifyBuild(dist, { media: view.media, withheld: [someId] }).some((p) => p.includes(someId)));
  } finally { t.done(); }
});

test('E3: pictures named in record text are copied; names are read from fields and from bodies', () => {
  assert.deepEqual([...mediaNamedIn([{ a: [{ image: 'media/x.png' }] }, 'see ![](media/dir/y.png), and media/z.jpg.'])].sort(), ['media/dir/y.png', 'media/x.png', 'media/z.jpg']);
  assert.deepEqual([...mediaNamedIn(['see `media/a.png`, **media/b.png**, _media/c.png_ and |media/d.png|'])].sort(), ['media/a.png', 'media/b.png', 'media/c.png', 'media/d.png'], 'markdown marks around a path are not part of it');
});

test('E3: a picture path may not climb out of the media folder, by `..` or by a link', () => {
  const t = tempRoot();
  try {
    writeFileSync(join(t.dir, 'outside.png'), 'x');
    mkdirSync(join(t.dir, 'media', 'sub'), { recursive: true });
    writeFileSync(join(t.dir, 'media', 'sub', 'fine.png'), 'x');
    try { symlinkSync(join(t.dir, 'outside.png'), join(t.dir, 'media', 'link.png')); } catch { /* no links on this system: the .. cases still run */ }
    const loaded = { records: [{ ok: true, data: { id: 'X-1' }, body: 'media/../outside.png media/sub/../../outside.png media/./sub/fine.png media/link.png media/sub/fine.png' }], queue: [], imports: [], areas: {} };
    const { media } = publicView(loaded, t.dir);
    assert.deepEqual([...media], ['media/sub/fine.png'], 'only the plain path inside media/ is copied');
    assert.equal(isSafeMedia(t.dir, 'media/../outside.png'), false);
    assert.equal(isSafeMedia(t.dir, 'media/sub/fine.png'), true);
  } finally { t.done(); }
});

test('E3: an older build is removed when the build is refused, and generate leaves withheld records out too', () => {
  const t = tempRoot();
  try {
    execFileSync('node', [BUILD, '--root', t.dir], { encoding: 'utf8' });
    assert.ok(existsSync(join(t.dir, 'dist', 'index.html')), 'a good build exists first');
    put(t.dir, 'records/a/A-J77.md', planted());
    // generated/ is uploaded by CI, so it follows the same rule as the site
    const gen = join(t.dir, 'gen');
    execFileSync('node', [join(dirname(BUILD), 'generate.mjs'), '--root', t.dir, '--out', gen], { encoding: 'utf8' });
    for (const f of readdirSync(gen)) assert.ok(!readFileSync(join(gen, f), 'utf8').includes(MARK), `${f} must not hold the withheld record`);
    put(t.dir, 'records/a/A-J78.md', `---\nid: A-J78\nkind: journey\narea: A\ntitle: Public journey\nstatus: Discovered\ncounterparts: [A-J77]\n---\n`);
    const r = spawnSync('node', [BUILD, '--root', t.dir], { encoding: 'utf8' });
    assert.notEqual(r.status, 0);
    assert.ok(!existsSync(join(t.dir, 'dist')), 'the older build is removed, not left to be served');
    const g = spawnSync('node', [join(dirname(BUILD), 'generate.mjs'), '--root', t.dir, '--out', join(t.dir, 'gen2')], { encoding: 'utf8' });
    assert.notEqual(g.status, 0, 'generate stops on a public record that points at a withheld one');
  } finally { t.done(); }
});

test('E3: a linked picture is copied as a picture, a (1) in a path is kept, and an svg is scanned for withheld ids', () => {
  const t = tempRoot();
  try {
    assert.deepEqual([...mediaNamedIn(['![](media/screen(1).png) and (media/a.png) and ![](media/b.png)'])].sort(), ['media/a.png', 'media/b.png', 'media/screen(1).png']);
    const dist = join(t.dir, 'dist');
    execFileSync('node', [BUILD, '--root', t.dir], { encoding: 'utf8' });
    mkdirSync(join(dist, 'media'), { recursive: true });
    writeFileSync(join(dist, 'media', 'd.svg'), '<svg><text>A-J77</text></svg>');
    const problems = verifyBuild(dist, { media: new Set(['media/d.svg']), withheld: ['A-J77'] });
    assert.ok(problems.some((p) => /media\/d\.svg names the withheld record A-J77/.test(p)), problems.join('; '));
  } finally { t.done(); }
});

test('E3: a picture that is a link inside media/ is copied as the picture itself, not as a link into the checkout', () => {
  const t = tempRoot();
  try {
    try { symlinkSync('sample-start.png', join(t.dir, 'media', 'linked.png')); } catch { return; } // no links on this system
    put(t.dir, 'records/a/A-J78.md', `---\nid: A-J78\nkind: journey\narea: A\ntitle: Public journey\nstatus: Discovered\n---\nSee media/linked.png\n`);
    execFileSync('node', [BUILD, '--root', t.dir], { encoding: 'utf8' });
    const copy = join(t.dir, 'dist', 'media', 'linked.png');
    assert.ok(existsSync(copy), 'the linked picture is in the build');
    assert.equal(lstatSync(copy).isSymbolicLink(), false, 'and it is a real file');
  } finally { t.done(); }
});

test('E3: the viewer code names no real-looking record id, so a withheld record can never trip the output check by accident', () => {
  for (const f of ['index.html', 'app.js', 'lib.mjs', 'compare.js', 'compare-lib.mjs', 'status-lib.mjs', 'style.css', 'sentry-config.js']) {
    const text = readFileSync(new URL(`../site/${f}`, import.meta.url), 'utf8');
    assert.doesNotMatch(text, /(?<![A-Za-z0-9-])[A-L]-[A-Z][0-9]{2}(?![A-Za-z0-9-])/, `${f} must use <id> placeholders in comments and examples`);
  }
});


test('branding: the published link card and official icons exist and have correct dimensions', () => {
  const t = tempRoot();
  try {
    execFileSync('node', [BUILD, '--root', t.dir], { encoding: 'utf8' });
    const dist = join(t.dir, 'dist');
    const html = readFileSync(join(dist, 'index.html'), 'utf8');
    for (const [file, w, h] of [['universe-ux-social.png', 1200, 630], ['favicon.png', 512, 512], ['apple-touch-icon.png', 180, 180]]) {
      const buf = readFileSync(join(dist, file));
      assert.equal(buf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', file);
      assert.equal(buf.readUInt32BE(16), w, file);
      assert.equal(buf.readUInt32BE(20), h, file);
    }
    for (const [key, val] of [['og:image', 'https://ux.bawes.net/universe-ux-social.png'], ['og:image:width', '1200'], ['og:image:height', '630']]) assert.ok(html.includes('<meta property="' + key + '" content="' + val + '">'), key);
    assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'));
    assert.ok(html.includes('<meta name="twitter:image" content="https://ux.bawes.net/universe-ux-social.png">'));
    for (const page of ['index.html', '404.html']) {
      const markup = readFileSync(join(dist, page), 'utf8');
      for (const icon of ['favicon.svg', 'favicon.png', 'apple-touch-icon.png']) assert.ok(markup.includes('href="/' + icon + '"'), page + ': ' + icon);
    }
  } finally { t.done(); }
});

test('a saved GitHub read is published only for what the current board names, even without a read time', () => {
  const t = tempRoot();
  try {
    const saved = join(t.dir, 'saved-read.json');
    writeFileSync(saved, JSON.stringify({ complete: true, calls: 1, errors: [], repos: { old: { production: 'x' } }, prs: { 'game#99999': { state: 'merged', title: 'Not on this board', secret_field: 'x' } } }));
    execFileSync('node', [BUILD, '--root', t.dir, '--github', saved], { encoding: 'utf8' });
    const out = JSON.parse(readFileSync(join(t.dir, 'dist', 'data', 'status-github.json'), 'utf8'));
    assert.deepEqual(out.prs, {}, 'entries the board does not name are not published');
    assert.deepEqual(out.repos, {});
    assert.doesNotMatch(JSON.stringify(out), /Not on this board|secret_field/);
  } finally { t.done(); }
});

test('a saved GitHub read inside the output folder is read before the folder is cleared, and a bad one changes nothing', () => {
  const t = tempRoot();
  try {
    const first = join(t.dir, 'saved-read.json');
    writeFileSync(first, JSON.stringify({ reader: 3, read_at: '2026-12-20T10:00Z', complete: true, calls: 1, errors: ['marker from the saved read'], repos: {}, prs: {} }));
    execFileSync('node', [BUILD, '--root', t.dir, '--github', first], { encoding: 'utf8' });
    const inside = join(t.dir, 'dist', 'data', 'status-github.json');
    // Rebuild from the previous build's own snapshot, which sits in the folder the build clears.
    execFileSync('node', [BUILD, '--root', t.dir, '--github', inside], { encoding: 'utf8' });
    const out = JSON.parse(readFileSync(inside, 'utf8'));
    assert.equal(out.read_at, '2026-12-20T10:00Z', 'the snapshot was carried into the new build');
    assert.ok(out.errors.includes('marker from the saved read'));
    // An unreadable or misshapen saved read stops the build before anything is cleared, and never falls back to a
    // live read. A file the build would not make itself shows that nothing was cleared or rebuilt.
    writeFileSync(join(t.dir, 'dist', 'sentinel.txt'), 'left by the test');
    const inventory = (dir) => listAll(dir).sort().map((f) => [f, readFileSync(join(dir, f))]); // manual walk (every Node 20), raw bytes
    const before = inventory(join(t.dir, 'dist'));
    const bad = join(t.dir, 'bad.json');
    for (const [label, text] of [['missing', null], ['null', 'null'], ['false', 'false'], ['list', '[]'], ['errors', '{"errors":5,"prs":{},"repos":{}}'], ['prs', '{"errors":[],"prs":[],"repos":{}}'], ['repos', '{"errors":[],"prs":{},"repos":null}']]) {
      if (text !== null) writeFileSync(bad, text);
      const r = spawnSync('node', [BUILD, '--root', t.dir, '--github', text === null ? join(t.dir, 'missing.json') : bad], { encoding: 'utf8', env: { ...process.env, UX_STATUS_SYNC: 'on' } });
      assert.notEqual(r.status, 0, label);
      assert.match(r.stderr, /saved GitHub read could not be read/, label);
      assert.deepEqual(inventory(join(t.dir, 'dist')), before, `${label}: the previous build is untouched`);
    }
  } finally { t.done(); }
});

test('a row with an unread PR says so once the GitHub read has settled, also when it failed or has no read time', async () => {
  const { effectiveState, unreadNotice, readSummary } = await import('../site/status-lib.mjs');
  const row = { state: 'building', prs: ['game#1'] };
  const reads = {
    loading: undefined,
    failed: null,
    'no read time': { complete: false, errors: [], repos: {}, prs: {} },
    'read, PR missing': { read_at: '2026-12-20T10:00Z', complete: false, errors: ['x'], repos: {}, prs: {} },
    'read, release unknown': { read_at: '2026-12-20T10:00Z', complete: true, errors: [], repos: {}, prs: { 'game#1': { state: 'merged', release: null, release_unknown: true } } },
  };
  for (const [label, gh] of Object.entries(reads)) {
    const note = unreadNotice(effectiveState(row, gh), gh);
    if (label === 'loading') assert.equal(note, null, 'while loading, only the page header speaks');
    else assert.equal(note, 'PR state or release not read (game#1), so this is the written state', label);
  }
  assert.equal(unreadNotice(effectiveState(row, { read_at: 'x', complete: true, prs: { 'game#1': { state: 'open' } } }), {}), null, 'a row GitHub decided has no note');
  const app = readFileSync(new URL('../site/app.js', import.meta.url), 'utf8');
  // The row shows exactly the shared notice when there is one, and nothing otherwise (a reversed choice fails here).
  const rowLine = app.split('\n').find((l) => l.includes('unreadNotice('));
  assert.equal(rowLine.trim(), "unreadNotice(e, GITHUB) ? h('div', { class: 'small mut' }, unreadNotice(e, GITHUB)) : null,", 'the board row shows the shared notice when it has one');
  assert.equal(app.split('unreadNotice(').length - 1, 2, 'the row is the only place that renders the notice');
  assert.match(app, /const read = readSummary\(GITHUB\);/, 'the page header uses the shared summary');
  assert.match(readSummary(undefined), /still loading/);
  assert.match(readSummary(null), /could not be read or loaded/);
  for (const odd of [1, true, { at: 'x' }, ['2026']]) assert.doesNotThrow(() => readSummary({ read_at: odd, prs: {} }), `read_at ${JSON.stringify(odd)} never stops the page`);
  assert.match(readSummary({ read_at: 5, prs: {} }), /could not be read or loaded/);
  assert.match(readSummary({ prs: { 'game#1': { state: 'open' } } }), /saved without a read time; a row shows GitHub state only when every PR it names was read/);
  assert.match(readSummary({ read_at: '2026-12-20T10:00Z', complete: false, errors: ['e1'] }), /^read from GitHub 2026-12-20 10:00 UTC \(partly: e1\)$/);
});
