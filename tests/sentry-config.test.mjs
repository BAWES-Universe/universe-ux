import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const SRC = readFileSync(new URL('../site/sentry-config.js', import.meta.url), 'utf8');
const html = readFileSync(new URL('../site/index.html', import.meta.url), 'utf8');
import { CSP, CSP_META } from '../tools/lib/policy.mjs';

function load(extra = {}) {
  let options = null;
  const window = { Sentry: { init: (o) => { options = o; }, ...extra } };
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
  assert.ok(!('replaysSessionSampleRate' in o) && !('replaysOnErrorSampleRate' in o), 'no replay');
  assert.equal(JSON.stringify(o.integrations), '[]', 'an errors-only bundle gets no tracing integration and no replay');
});

test('with the tracing bundle, page-load and navigation tracing is added, once, and nothing else', () => {
  const calls = [];
  const o = load({ browserTracingIntegration: (opts) => { calls.push(opts); return { name: 'BrowserTracing' }; }, replayIntegration: () => { throw new Error('replay must stay off'); } });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].enableInp, true);
  assert.equal(JSON.stringify(o.integrations.map((i) => i.name)), '["BrowserTracing"]');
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

test('a whole transaction, its spans, breadcrumbs and logs leave without what was searched for or which record was opened', () => {
  const o = load();
  const q = 'http://127.0.0.1:4173/#/search?q=zebraquartz%20mangoplinth';
  const tx = o.beforeSendTransaction({
    transaction: '/', request: { url: q },
    contexts: { trace: { data: { 'url.full': q, 'sentry.op': 'navigation' } } },
    spans: [{ description: q, data: { 'url.full': 'http://127.0.0.1:4173/#/r/A-J04', url: 'http://127.0.0.1:4173/?x=kiwi#/r/A-J04' } }],
    breadcrumbs: [{ category: 'navigation', data: { from: '/#/r/A-J04', to: '/#/search?q=zebraquartz' } }],
  });
  const text = JSON.stringify(tx);
  assert.doesNotMatch(text, /zebraquartz|mangoplinth|A-J04|kiwi|\?q=/);
  assert.match(text, /#\/search/);
  assert.match(text, /#\/r"/);
  const log = o.beforeSendLog({ body: 'opened ' + q, attributes: { page: { value: q, type: 'string' } } });
  assert.doesNotMatch(JSON.stringify(log), /zebraquartz|\?q=/);
  const ev = o.beforeSend({ message: 'Why? it broke', request: { url: q }, breadcrumbs: [{ category: 'ui.click', message: 'main > a' }] });
  assert.doesNotMatch(JSON.stringify(ev), /zebraquartz/);
  assert.equal(ev.message, 'Why? it broke', 'ordinary text with a question mark is left alone');
});

test('the page and the local server send the same security policy, opened only for Sentry', () => {
  const meta = /Content-Security-Policy" content="([^"]+)"/.exec(html)[1];
  assert.equal(meta, CSP_META, 'index.html must carry the policy from tools/lib/policy.mjs, which tools/serve.mjs and _headers also use');
  assert.equal(CSP, `${CSP_META}; frame-ancestors 'none'`);
  assert.match(meta, /script-src 'self' https:\/\/js\.sentry-cdn\.com https:\/\/browser\.sentry-cdn\.com;/);
  assert.match(meta, /connect-src 'self' https:\/\/o70039\.ingest\.us\.sentry\.io;/);
  assert.doesNotMatch(meta, /unsafe-|\*/);
});
