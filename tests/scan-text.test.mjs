import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanText } from '../tools/scan/text.mjs';
import { fake, j } from './scan-helpers.mjs';

// Strings that look like leaks are joined from pieces, so the repository's own scan has nothing to flag here.
const H = j('ht', 'tp://'), HS = j('ht', 'tps://'), AT = '@';

const blocked = (text, opts) => scanText(text, opts).filter((f) => f.severity === 'block').map((f) => f.rule);

test('every provider-shaped fake key is blocked', () => {
  const cases = { anthropic: 'anthropic-key', github: 'github-token', aws: 'aws-access-key', stripe: 'stripe-key', google: 'google-api-key', slack: 'slack-token', tavily: 'tavily-key', jwt: 'jwt', privateKey: 'private-key', dbUrl: 'database-url' };
  for (const [name, rule] of Object.entries(cases)) {
    const found = blocked(`some text ${fake[name]()} more text`);
    assert.ok(found.includes(rule), `${name} should be blocked as ${rule}, got ${found}`);
  }
});

test('a fake key is blocked even when the text calls it fake', () => {
  assert.ok(blocked(`this is a FAKE example key: ${fake.anthropic()} (not real)`).includes('anthropic-key'));
});

test('a long random value next to a secret-looking name is blocked', () => {
  assert.ok(blocked(fake.generic()).includes('secret-assignment'));
  assert.ok(blocked(j('const api', 'Key = "Zk3pQ8vLm2XwR7nB4tYh9s";')).includes('secret-assignment'));
  assert.ok(blocked(j('pass', 'word: "T7vq9LmX2pRk4Wz8Bn"')).includes('secret-assignment'));
});

test('placeholders, paths, plain words and hashes are not blocked', () => {
  const ok = [
    'API_KEY = "your-api-key-here"', 'token: <your token>', 'api_key: "${API_KEY}"', 'secret: xxxxxxxxxxxxxxxxxxxx',
    'token: ../schema/common.schema.json', 'The token pattern is explained in docs.', 'commit 8bf09fb9b8a4722b66c554056d5a292ef05bb3bd',
    'revision fingerprint 526d71d9cfe3', 'password: correct-horse-battery', 'Use logo@2x.png or contact name@example.com',
    'author: Claude <noreply@anthropic.com>', 'See https://github.com/BAWES-Universe/universe-ux/issues/12',
  ];
  for (const t of ok) assert.deepEqual(blocked(t), [], t);
});

test('emails: made-up ones pass, real-looking ones block, a reviewed address can be allowed', () => {
  assert.deepEqual(blocked('mail sam@example.com'), []);
  assert.deepEqual(blocked('mail sam@mail.example.org'), []);
  assert.ok(blocked(j('mail sam.k', AT, 'gmail.com')).includes('email'));
  assert.deepEqual(blocked(j('mail sam.k', AT, 'gmail.com'), { allowEmails: [j('sam.k', AT, 'gmail.com')] }), []);
});

test('links: tokens, logins and plain http are blocked; ordinary https links pass', () => {
  assert.ok(blocked(HS + j('example.com/file?to', 'ken=abcdef123456')).includes('link-with-token'));
  assert.ok(blocked(HS + j('example.com/x?X-Amz-', 'Signature=0123456789abcdef')).includes('link-with-token'));
  assert.ok(blocked(HS + j('user:pass1234', AT, 'example.com/')).some((r) => r === 'link-with-login' || r === 'credential-url'));
  assert.ok(blocked(H + 'example.com/page').includes('insecure-link'));
  assert.ok(blocked(j('[x](java', 'script:alert(1))')).includes('dangerous-link'));
  assert.deepEqual(blocked('https://example.com/a?page=2&lang=en and https://example.com/b?key=1'), []);
  assert.deepEqual(blocked('open ' + H + 'localhost:3000 to try it'), []);
});

test('warnings do not block', () => {
  const f = scanText(j('call +965 5555 0100 from /Us', 'ers/someone/work or 91.98', '.76.59'));
  assert.deepEqual(f.filter((x) => x.severity === 'block'), []);
  assert.deepEqual(f.map((x) => x.rule).sort(), ['ip-address', 'local-path', 'phone-number']);
});

test('a match is never printed in full', () => {
  const key = fake.anthropic();
  const f = scanText(`x ${key}`)[0];
  assert.ok(!JSON.stringify(f).includes(key));
  assert.ok(!f.redacted.includes(key.slice(8)));
});

test('a minified blob on one very long line is refused', () => {
  assert.ok(blocked('a'.repeat(21000)).includes('line-too-long'));
});
