import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SRC = readFileSync(new URL('../site/sentry-config.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
const serve = readFileSync(new URL('../tools/serve.mjs', import.meta.url), 'utf8');

function load() {
  let options = null;
  const window = { Sentry: { init: (o) => { options = o; } } };
  vm.runInNewContext(SRC, { window });
  assert.equal(typeof window.sentryOnLoad, 'function');
  window.sentryOnLoad();
  return options;
}

test('init keeps tracing and logs on, replay and personal data off, and adds no headers to requests', () => {
  const o = load();
  assert.equal(o.tracesSampleRate, 1);
  assert.equal(o.enableLogs, true);
  assert.equal(o.sendDefaultPii, false);
  assert.equal(JSON.stringify(o.tracePropagationTargets), '[]');
  assert.equal(o.dsn, undefined, 'the loader supplies the key');
  assert.ok(!('replaysSessionSampleRate' in o) && !('integrations' in o), 'no replay');
});

test('events lose the user, cookies, headers, body and any query text', () => {
  const o = load();
  const e = o.beforeSend({ user: { email: 'a@b.c' }, request: { url: 'https://ux.example/#/propose?record=A-J01&title=secret', cookies: { a: 1 }, headers: { x: 1 }, data: 'typed' } });
  assert.equal(e.user, undefined);
  assert.equal(JSON.stringify(Object.keys(e.request)), '["url"]');
  assert.equal(e.request.url, 'https://ux.example/#/propose');
  const t = o.beforeSendTransaction({ request: { url: 'https://ux.example/#/search?q=private' } });
  assert.equal(t.request.url, 'https://ux.example/#/search');
});

test('console and typed-input breadcrumbs are dropped, others kept', () => {
  const o = load();
  assert.equal(o.beforeBreadcrumb({ category: 'console' }), null);
  assert.equal(o.beforeBreadcrumb({ category: 'ui.input' }), null);
  assert.equal(o.beforeBreadcrumb({ category: 'navigation' }).category, 'navigation');
});

test('navigation and request breadcrumbs lose the query part of their addresses', () => {
  const o = load();
  const nav = o.beforeBreadcrumb({ category: 'navigation', data: { from: '/#/search?q=old', to: '/#/search?q=private%20words' } });
  assert.equal(nav.data.from, '/#/search');
  assert.equal(nav.data.to, '/#/search');
  const f = o.beforeBreadcrumb({ category: 'fetch', data: { url: 'data/index.json?x=1', method: 'GET' } });
  assert.equal(f.data.url, 'data/index.json');
  assert.equal(f.data.method, 'GET');
});

test('the page and the local server send the same security policy, opened only for Sentry', () => {
  const meta = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
  assert.ok(serve.includes(meta), 'tools/serve.mjs must carry the same policy as index.html');
  assert.match(meta, /script-src 'self' https:\/\/js\.sentry-cdn\.com https:\/\/browser\.sentry-cdn\.com;/);
  assert.match(meta, /connect-src 'self' https:\/\/o70039\.ingest\.us\.sentry\.io;/);
  assert.doesNotMatch(meta, /unsafe-|\*/);
});
