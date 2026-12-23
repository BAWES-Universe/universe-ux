// The hosting files: one policy source, the generated _headers, the served headers (the 404 included), the 404 page,
// held-back evidence staying out of the public build, the telemetry gate and the exact build output.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import http from 'node:http';
import net from 'node:net';
import vm from 'node:vm';
import { tempRoot, put } from './helpers.mjs';
import { CSP, CSP_META, COMMON_HEADERS, HSTS_HEADER, buildHeadersFile, checkHeadersFile, typedFiles } from '../tools/lib/policy.mjs';
import { verifyBuild, publicView, reduceEvidence, HELD_BACK_LABEL, SITE_FILES } from '../tools/lib/publish.mjs';
import { loadAndCheck } from '../tools/lib/problems.mjs';

const BUILD = fileURLToPath(new URL('../tools/build-site.mjs', import.meta.url));
const SERVE = fileURLToPath(new URL('../tools/serve.mjs', import.meta.url));
const SERVE_SRC = readFileSync(SERVE, 'utf8');

const build = (dir) => { execFileSync('node', [BUILD, '--root', dir], { encoding: 'utf8' }); return join(dir, 'dist'); };
const listAll = (dir, rel = '') => readdirSync(join(dir, rel), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? listAll(dir, rel ? `${rel}/${e.name}` : e.name) : [rel ? `${rel}/${e.name}` : e.name]));

test('T1: a clean build writes dist/_headers from the one policy, within the host limits', () => {
  const t = tempRoot();
  try {
    const dist = build(t.dir);
    const text = readFileSync(join(dist, '_headers'), 'utf8');
    assert.equal(text, buildHeadersFile(SITE_FILES));
    assert.ok(text.includes(`  Content-Security-Policy: ${CSP}\n`), 'the full policy, from policy.mjs');
    assert.match(CSP, /; frame-ancestors 'none'$/);
    for (const [k, v] of [...COMMON_HEADERS, HSTS_HEADER]) assert.ok(text.includes(`  ${k}: ${v}\n`), k);
    assert.ok(text.includes('  Strict-Transport-Security: max-age=31536000\n'));
    // The page's own meta policy is the same policy without frame-ancestors (a meta tag cannot set it).
    const meta = /Content-Security-Policy" content="([^"]+)"/.exec(readFileSync(join(dist, 'index.html'), 'utf8'))[1];
    assert.equal(meta, CSP_META);
    assert.equal(meta, CSP.replace("; frame-ancestors 'none'", ''));
    const page404 = /Content-Security-Policy" content="([^"]+)"/.exec(readFileSync(join(dist, '404.html'), 'utf8'))[1];
    assert.equal(page404, CSP_META);
    // Limits: at most 100 rules, no line of 2,000 characters or more.
    assert.deepEqual(checkHeadersFile(text), []);
    const rules = text.split('\n').filter((l) => l && !/^\s/.test(l));
    assert.ok(rules.length <= 100);
    assert.ok(text.split('\n').every((l) => l.length < 2000));
    assert.deepEqual(rules, ['/*', '/app.js', '/lib.mjs', '/compare.js', '/compare-lib.mjs', '/status-lib.mjs', '/sentry-config.js', '/data/export.md']);
    // The limits check does fail when they are broken.
    assert.match(checkHeadersFile('/*\n  X: ' + 'a'.repeat(2000)).join(), /2000|2,000|line/);
    assert.match(checkHeadersFile(Array.from({ length: 101 }, (_, i) => `/p${i}\n  X: y`).join('\n')).join(), /101 rules/);
  } finally { t.done(); }
});

const freePort = () => new Promise((res, rej) => { const s = net.createServer(); s.listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => res(port)); }); s.on('error', rej); });
const get = (port, path) => new Promise((res, rej) => {
  http.get({ host: '127.0.0.1', port, path, agent: false }, (r) => { const parts = []; r.on('data', (c) => parts.push(c)); r.on('end', () => res({ status: r.statusCode, headers: r.headers, body: Buffer.concat(parts) })); }).on('error', rej);
});

test('T2: the local server sends the policy and the common headers on every response, 404s included, and never HSTS', async () => {
  const t = tempRoot();
  const dist = build(t.dir);
  const port = await freePort();
  const child = spawn('node', [SERVE, '--dir', dist, '--port', String(port)], { stdio: ['ignore', 'pipe', 'inherit'] });
  try {
    await new Promise((res, rej) => { child.stdout.on('data', (d) => /Serving/.test(String(d)) && res()); child.on('exit', () => rej(new Error('server exited'))); });
    const page404 = readFileSync(join(dist, '404.html'));
    const HTML = 'text/html; charset=utf-8', JS = 'text/javascript; charset=utf-8';
    const cases = [
      ['/', 200, HTML], ['/app.js', 200, JS], ['/lib.mjs', 200, JS], ['/compare-lib.mjs', 200, JS],
      ['/data/records.json', 200, 'application/json; charset=utf-8'], ['/data/export.md', 200, 'text/markdown; charset=utf-8'],
      ['/no/such/page', 404, HTML], ['/missing.js', 404, HTML],
    ];
    for (const [path, status, type] of cases) {
      const r = await get(port, path);
      assert.equal(r.status, status, path);
      assert.equal(r.headers['content-type'], type, `${path} content type`);
      for (const [k, v] of COMMON_HEADERS) assert.equal(r.headers[k.toLowerCase()], v, `${path} ${k}`);
      assert.equal(r.headers['content-security-policy'], CSP);
      assert.equal(r.headers[HSTS_HEADER[0].toLowerCase()], undefined, `${path} must not send HSTS over plain HTTP`);
      if (status === 404) assert.deepEqual(r.body, page404, `${path} shows 404.html`);
    }
    // A path that climbs out of dist/ is refused, and the refusal carries the policy too.
    const out = await get(port, '/..%2f..%2fetc/passwd');
    assert.ok([403, 404].includes(out.status));
    assert.equal(out.headers['content-security-policy'], CSP);
  } finally { child.kill(); t.done(); }
});

test('T3: the 404 page exists and has no inline script or style', () => {
  const t = tempRoot();
  try {
    const dist = build(t.dir);
    assert.ok(existsSync(join(dist, '404.html')));
    const html = readFileSync(join(dist, '404.html'), 'utf8');
    assert.match(html, /This page does not exist/);
    assert.match(html, /href="\/"/, 'links to the start');
    assert.doesNotMatch(html, /<script/i, 'no script at all');
    assert.doesNotMatch(html, /<style|\sstyle=/i, 'no inline style');
    assert.doesNotMatch(html, /\son[a-z]+\s*=/i, 'no inline handlers');
    assert.match(html, /href="\/style\.css"/, 'the stylesheet is found from any depth');
  } finally { t.done(); }
});

test('T4: tools/serve.mjs holds no policy text of its own; it imports policy.mjs', () => {
  assert.match(SERVE_SRC, /from '\.\/lib\/policy\.mjs'/);
  for (const bit of ["default-src", "frame-ancestors", "nosniff", "no-referrer", "Permissions-Policy", "sentry", "text/javascript"]) assert.ok(!SERVE_SRC.includes(bit), `serve.mjs must not type ${bit}`);
});

const MARK1 = 'HELD-EVIDENCE-MARKER-4K9Z';
const MARK2 = 'HELD-RECORD-MARKER-8M3P';
test('T5: held-back evidence inside a public record, and a held-back record, leave no trace in dist/', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'records/a/A-J90.md', `---
id: A-J90
kind: journey
area: A
title: Public journey with held-back evidence
status: Observed
summary: A made-up public record.
evidence:
  - label: CAPTURED
    source: media/sample-start.png
    date: 2026-12-04
    revision: Sample build
  - label: MOCK
    source: https://example.test/${MARK1}-source
    date: 2026-12-03
    revision: "${MARK1}-revision"
    note: "${MARK1} note about media/held-${MARK1}.png"
    detail:
      nested:
        text: "${MARK1}-nested media/held-${MARK1}.png"
    public: no
---
Public body text.
`);
    put(t.dir, 'records/a/A-J91.md', `---
id: A-J91
kind: journey
area: A
title: "${MARK2} whole record"
status: Discovered
public: no
summary: "${MARK2} summary"
---
${MARK2} body.
`);
    copyFileSync(join(t.dir, 'media', 'sample-start.png'), join(t.dir, 'media', `held-${MARK1}.png`));
    assert.ok(existsSync(join(t.dir, 'media', `held-${MARK1}.png`)), 'the picture exists in the fixture');
    const dist = build(t.dir);
    const files = listAll(dist);
    assert.ok(!files.some((f) => f.includes(MARK1) || f.includes('held-')), 'the picture named only by held-back evidence is not copied');
    for (const f of files) {
      const buf = readFileSync(join(dist, f));
      assert.ok(!buf.includes(MARK1) && !buf.includes(MARK2), `${f} holds a held-back marker`);
    }
    // The public record is still there, and its held-back evidence shows only a label marked held back.
    const rec = JSON.parse(readFileSync(join(dist, 'data/records.json'), 'utf8')).records.find((r) => r.id === 'A-J90');
    assert.ok(rec, 'the public record is published');
    assert.deepEqual(rec.evidence, [{ label: 'CAPTURED', source: 'media/sample-start.png', date: '2026-12-04', revision: 'Sample build' }, { label: 'Evidence held back', public: 'no' }]);
    const exp = readFileSync(join(dist, 'data/export.md'), 'utf8');
    assert.match(exp, /^- Evidence held back \(picture held back: no cleaned copy yet\)$/m);
    assert.doesNotMatch(exp, /undefined/);
    const all = JSON.parse(readFileSync(join(dist, 'data/coverage.json'), 'utf8'));
    assert.ok(Object.values(all.total.evidence_labels).every(Number.isInteger), 'no NaN in the label counts');
    assert.ok(!('Evidence held back' in all.total.evidence_labels));
    const idx = JSON.parse(readFileSync(join(dist, 'data/index.json'), 'utf8')).records.find((r) => r.id === 'A-J90');
    assert.deepEqual(idx.evidence_labels, ['CAPTURED'], 'the held-back entry adds no label to the index');
    assert.ok(files.includes('media/sample-start.png'), 'the public picture is still copied');
    // The count of held-back pictures still counts it.
    assert.ok(JSON.parse(readFileSync(join(dist, 'data/coverage.json'), 'utf8')).total.pictures_held_back >= 1);
  } finally { t.done(); }
});

function loadGate(dist) {
  const ctx = vm.createContext({ window: {} });
  vm.runInContext(readFileSync(join(dist, 'sentry-config.js'), 'utf8'), ctx);
  assert.equal(typeof ctx.shouldLoadTelemetry, 'function');
  return ctx;
}

test('T6: telemetry is on and loads only on https://ux.bawes.net with the switch or the check flag', () => {
  const t = tempRoot();
  try {
    const dist = build(t.dir);
    const src = readFileSync(join(dist, 'sentry-config.js'), 'utf8');
    assert.ok(src.split('\n').includes('var TELEMETRY_ON = true;'), 'the exact switch line');
    const { shouldLoadTelemetry: ok } = loadGate(dist);
    for (const host of ['universe-ux.pages.dev', 'abc123.universe-ux.pages.dev', 'localhost', '127.0.0.1', 'evil-ux.bawes.net', 'ux.bawes.net.evil.example', 'UX.BAWES.NET.']) {
      assert.equal(ok(host, 'https:', true, true), false, `${host} never loads it, even with the switch on`);
    }
    assert.equal(ok('ux.bawes.net', 'http:', true, true), false, 'plain http never loads it');
    assert.equal(ok('ux.bawes.net', 'https:', false, false), false, 'switch off and no flag');
    assert.equal(ok('ux.bawes.net', 'https:', false, undefined), false);
    assert.equal(ok('ux.bawes.net', 'https:', false, true), true, 'the check flag');
    assert.equal(ok('ux.bawes.net', 'https:', true, false), true, 'the switch');
    const html = readFileSync(join(dist, 'index.html'), 'utf8');
    assert.doesNotMatch(html, /<script[^>]*sentry-cdn/i, 'no fixed loader tag in the page');
    assert.ok(/<script src="sentry-config\.js">/.test(html), 'the config still loads');
  } finally { t.done(); }
});

test('T6: on the page, the loader element is added only when the gate says yes (and a blocked storage is fine)', () => {
  const t = tempRoot();
  try {
    const src = readFileSync(join(build(t.dir), 'sentry-config.js'), 'utf8');
    const run = ({ hostname, protocol, flag, storageThrows }) => {
      const added = [];
      const document = { createElement: () => ({}), head: { appendChild: (el) => added.push(el) } };
      const localStorage = { getItem: (k) => { if (storageThrows) throw new Error('blocked'); return k === 'ux-telemetry-check' ? flag : null; } };
      vm.runInNewContext(src, { window: {}, document, location: { hostname, protocol }, localStorage });
      return added;
    };
    assert.equal(run({ hostname: 'ux.bawes.net', protocol: 'https:', flag: null }).length, 1, 'on for the real site');
    assert.equal(run({ hostname: 'ux.bawes.net', protocol: 'https:', flag: '0' }).length, 1);
    assert.equal(run({ hostname: 'localhost', protocol: 'http:', flag: '1' }).length, 0);
    assert.equal(run({ hostname: 'universe-ux.pages.dev', protocol: 'https:', flag: '1' }).length, 0);
    assert.equal(run({ hostname: 'abc123.universe-ux.pages.dev', protocol: 'https:', flag: null }).length, 0, 'never on a deployment address');
    assert.equal(run({ hostname: 'ux.bawes.net', protocol: 'http:', flag: null }).length, 0, 'never over plain http');
    assert.equal(run({ hostname: 'ux.bawes.net', protocol: 'https:', storageThrows: true }).length, 1, 'blocked storage does not break the page');
    const [el, ...rest] = run({ hostname: 'ux.bawes.net', protocol: 'https:', flag: '1' });
    assert.equal(rest.length, 0);
    assert.equal(el.src, 'https://js.sentry-cdn.com/463b70cbc4997a93c5e501e6c2a75c04.min.js');
    assert.equal(el.crossOrigin, 'anonymous');
  } finally { t.done(); }
});

test('T7: the build holds exactly the expected files, and one planted extra file (or a missing one) is caught', () => {
  const t = tempRoot();
  try {
    const dist = build(t.dir);
    const view = publicView(loadAndCheck(t.dir).loaded, t.dir);
    const expected = [...SITE_FILES, '_headers', 'data/coverage.json', 'data/export.md', 'data/index.json', 'data/records.json', 'data/status-github.json', ...view.media].sort();
    assert.deepEqual(listAll(dist).sort(), expected);
    assert.ok(SITE_FILES.includes('404.html'));
    assert.deepEqual(verifyBuild(dist, { media: view.media, withheld: [] }), []);
    writeFileSync(join(dist, 'notes.txt'), 'x');
    assert.deepEqual(verifyBuild(dist, { media: view.media, withheld: [] }), ['unexpected file in the build: notes.txt']);
  } finally { t.done(); }
});

test('C9: a held-back evidence entry publishes fixed text, never its own label, however deep its details sit', () => {
  const LABEL = 'FREE-TEXT-LABEL-MARKER-2W6R';
  const out = reduceEvidence([
    { label: 'CAPTURED', source: 'media/a.png', date: '2026-12-04' },
    { label: LABEL, source: `https://example.test/${LABEL}`, note: LABEL, revision: LABEL, date: '2026-12-01', version: LABEL, image: `media/${LABEL}.png`, nested: { deeper: [{ text: LABEL }] }, public: false },
    { label: LABEL, public: 'no' },
  ]);
  assert.deepEqual(out, [{ label: 'CAPTURED', source: 'media/a.png', date: '2026-12-04' }, { label: HELD_BACK_LABEL, public: 'no' }, { label: HELD_BACK_LABEL, public: 'no' }]);
  assert.equal(HELD_BACK_LABEL, 'Evidence held back');
  assert.ok(!JSON.stringify(out).includes(LABEL));
  assert.equal(reduceEvidence(undefined), undefined);
});

test('C9: the whole public view carries the fixed text even when the record data holds a free-text label', () => {
  const t = tempRoot();
  try {
    const loaded = loadAndCheck(t.dir).loaded;
    const rec = loaded.records.find((r) => r.ok && r.data.id === 'A-J01');
    rec.data.evidence = [...rec.data.evidence, { label: 'FREE-TEXT-LABEL-MARKER-2W6R', source: 'https://example.test/x', public: 'no' }];
    const view = publicView(loaded, t.dir);
    const shown = view.loaded.records.find((r) => r.data.id === 'A-J01').data.evidence;
    assert.deepEqual(shown[shown.length - 1], { label: 'Evidence held back', public: 'no' });
    assert.ok(!JSON.stringify(view.loaded).includes('FREE-TEXT-LABEL-MARKER-2W6R'));
  } finally { t.done(); }
});

// Cloudflare matches a rule path against the REQUESTED path ('*' is a splat). Only what is in _headers can match.
const ruleMatches = (rule, path) => new RegExp('^' + rule.split('*').map((x) => x.replace(/[.+?^${}()|[\]\\]/g, '\\$&')).join('.*') + '$').test(path);

test('a missing script or data path never matches a content-type rule, so its 404 page stays HTML', () => {
  const t = tempRoot();
  try {
    const text = readFileSync(join(build(t.dir), '_headers'), 'utf8');
    const lines = text.split('\n');
    const typed = []; // the rules that set a Content-Type
    let current = null;
    for (const l of lines) { if (l && !/^\s/.test(l)) current = l; else if (/^\s+Content-Type:/.test(l)) typed.push(current); }
    assert.ok(typed.length >= 6);
    assert.ok(typed.every((r) => !r.includes('*')), 'a content-type rule names one exact file, with no glob');
    for (const missing of ['/missing.js', '/no/such/missing.js', '/missing.mjs', '/data/missing.mjs', '/data/export.md/x', '/app.js/x', '/app.js.map', '/lib.mjs/', '/sentry-config.js2', '/data/other.md', '/export.md']) {
      assert.deepEqual(typed.filter((r) => ruleMatches(r, missing)), [], `${missing} must not match a content-type rule`);
    }
    // And every real script of the site, plus the export, does match exactly its own rule.
    for (const f of typedFiles(SITE_FILES)) assert.deepEqual(typed.filter((r) => ruleMatches(r, `/${f}`)), [`/${f}`], f);
    assert.ok(typedFiles(SITE_FILES).includes('compare-lib.mjs') && typedFiles(SITE_FILES).includes('sentry-config.js'));
    // The matcher itself is sound: a glob would have matched.
    assert.ok(ruleMatches('/*.js', '/missing.js'));
  } finally { t.done(); }
});
