import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';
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
    assert.doesNotMatch(html + readFileSync(join(dist, 'style.css'), 'utf8'), /https?:\/\/(?!github\.com)/i, 'nothing loaded from another site');
    const js = readFileSync(join(dist, 'app.js'), 'utf8');
    assert.doesNotMatch(js, /\binnerHTML\b|\binsertAdjacentHTML\b|\beval\(|new Function\(|document\.write/);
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
