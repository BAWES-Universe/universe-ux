import { test } from 'node:test';
import assert from 'node:assert/strict';
import { scanText } from '../tools/scan/text.mjs';
import { fake, j } from './scan-helpers.mjs';

// Strings that look like leaks are joined from pieces, so the repository's own scan has nothing to flag here.
const R = j('Zk3pQ8vL', 'm2XwR7nB4tYh9s'); // a long random-looking value, built from parts so this file holds none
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
  assert.ok(blocked(j('const api', 'Key = "' + R + '";')).includes('secret-assignment'));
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

test('a signed token longer than a piece is still found, wherever it starts', () => {
  const [h, p, s] = fake.jwt().split('.');
  const long = [h + 'A'.repeat(3000), p + 'B'.repeat(3000), s + 'C'.repeat(3000)].join('.');
  for (const lead of [0, 1500, 17000, 25000]) {
    const line = `${'x '.repeat(lead / 2)}${long}`;
    assert.ok(scanText(line, { longLines: false }).some((f) => f.rule === 'jwt'), `start ${lead}`);
  }
  assert.ok(!scanText(`${h}.not-a-token.${s}`).some((f) => f.rule === 'jwt'));
});

test('every key on a line is reported, so allowing one never hides another', () => {
  const a = fake.github();
  const b = a.replace('aB3dE', 'Zz9yX');
  const hits = scanText(`${a} and ${b}`).filter((f) => f.rule === 'github-token');
  assert.equal(new Set(hits.map((f) => f.fingerprint)).size, 2);
});

test('a name and its value on two lines are read together', () => {
  assert.ok(blocked(j('const api', 'Key =\n  "' + R + '";')).includes('secret-assignment'));
  assert.ok(blocked(j('const api', 'Key =\r\n  "' + R + '";')).includes('secret-assignment'));
  // A parent key followed by an indented child key is structure, not a value.
  assert.deepEqual(blocked(j('tok', 'ens:\n  color-background-primary: "#fff"\n')), []);
  assert.deepEqual(blocked(j('sec', 'rets:\n  color-background-primary:\n    value: 1\n')), []);
  const f = scanText(j('x = 1\n\nconst api', 'Key =\n  "' + R + '";')).find((x) => x.rule === 'secret-assignment');
  assert.equal(f.line, 3);
});

test('the message about a secret-looking name never repeats the name', () => {
  const name = j('ghp_', 'aB3dE5gH7jK9mN1pQ3rS5tU7vW9xY1zA3bC5', '.tok', 'en');
  const f = scanText(`${name} = "${R}"`).filter((x) => x.rule === 'secret-assignment');
  assert.equal(f.length, 1);
  assert.ok(!JSON.stringify(f[0]).includes('ghp_'));
});

test('links with a name and password are found without a slow search', () => {
  const dbs = [['postgres', '://u:pass1234@db.example.com/x'], ['mongodb+srv', '://u:p:ss1234@h.example.com'], ['redis', '://:nope@h.example.com']];
  assert.ok(blocked(dbs[0].join('')).includes('database-url'));
  assert.ok(blocked(dbs[0].join('')).includes('credential-url'));
  assert.ok(blocked(dbs[1].join('')).includes('database-url'));
  assert.ok(!blocked(dbs[2].join('')).includes('database-url'));
  assert.ok(!blocked(`${HS}example.com/a:b/c@d`).includes('credential-url'));
});

test('long hostile lines are read in a short time', () => {
  const inputs = [
    j('postgres', '://a:').repeat(40000),
    'secret'.repeat(40000),
    'a.b-'.repeat(60000),
    j('eyJ', 'x').repeat(40000),
    `${'x'.repeat(100000)}://`.repeat(5) + '@'.repeat(50000),
    'a@' + 'a.'.repeat(30000) + '1',
    '+1 '.repeat(30000),
    '1.'.repeat(40000),
  ];
  for (const text of inputs) {
    const t0 = Date.now();
    scanText(text, { longLines: false });
    assert.ok(Date.now() - t0 < 4000, `took ${Date.now() - t0} ms for ${text.slice(0, 12)}`);
  }
});

test('a call to a function and a name made of dotted words are not values', () => {
  assert.deepEqual(blocked('const token = getAuthTokenFromStorage();'), []);
  assert.deepEqual(blocked('"token": "typography.body.large.fontFamily"'), []);
  assert.deepEqual(blocked('secret = loadTheSecretFromVault(env)'), []);
  assert.ok(blocked(j('const api', 'Key = "' + R + '";')).includes('secret-assignment'));
  assert.ok(blocked(j('to', 'ken = "' + R + '.dotted9X"')).includes('secret-assignment'));
});

test('a public name that starts with private-looking digits is not a private address', () => {
  assert.ok(blocked(`${H}10.sample.org/a`).includes('insecure-link'));
  assert.ok(blocked(`${H}127.sample.org/a`).includes('insecure-link'));
  assert.deepEqual(blocked(`${H}10.1.2.3/a`), []);
  assert.deepEqual(blocked(`${H}192.168.0.5:8080/a`), []);
  assert.deepEqual(blocked(`${H}localhost:3000/a`), []);
});

test('a password with an at sign or a slash in it is still found', () => {
  assert.ok(blocked(j('postgres', '://admin:p@ss1word@db.example.com/app')).includes('database-url'));
  assert.ok(blocked(j('postgres', '://admin:pa/ss1word@db.example.com/app')).includes('credential-url'));
  assert.ok(!blocked(`${HS}example.com/contact:me@example.org`).includes('credential-url'));
  assert.ok(!blocked(`${HS}example.com/a/b:cdef@x.example.org`).includes('credential-url'));
});

test('a signed token is found when it is glued to what comes before it', () => {
  const t = fake.jwt();
  for (const lead of ['Bearer%20', 'token%3D', '\\n', 'x', 'abc123']) assert.ok(scanText(lead + t).some((f) => f.rule === 'jwt'), lead);
});

test('a port followed by a path with an at sign is not a login', () => {
  for (const url of [`${H}localhost:5173/@vite/client`, `${HS}example.com:8080/@scope/pkg`, `${HS}example.com:8080/a/@b`]) assert.ok(!blocked(url).includes('credential-url'), url);
  assert.ok(blocked(j('postgres', '://admin:12345678@db.example.com/app')).includes('credential-url'));
  assert.ok(blocked(j('postgres', '://admin:1234@db.example.com/app')).includes('credential-url'));
});

test('a quoted YAML child key under a secret-looking parent key is structure, not a value', () => {
  assert.deepEqual(blocked(j('sec', 'rets:\n  "color-background-primary": blue\n')), []);
  assert.deepEqual(blocked(j('tok', 'ens:\n  \'color-background-primary\': blue\n')), []);
  assert.ok(blocked(j('sec', 'ret:\n  "' + R + '"\n')).includes('secret-assignment'), 'a quoted value on the next line is still a value');
});

test('a plain name "key" set to a long random value is caught, a name that only ends in those letters is not', () => {
  assert.ok(blocked('key = "' + R + '"').includes('secret-assignment'));
  assert.ok(blocked('db.key: ' + R + '').includes('secret-assignment'));
  assert.deepEqual(blocked('monkey = "' + R + '"'), []);
});

test('a function call with a space before the bracket is not a value, a quoted value still is', () => {
  assert.deepEqual(blocked(j('to', 'ken = getAuthTokenFromStorage ()')), []);
  assert.deepEqual(blocked(j('to', 'ken = getAuthTokenFromStorage\t()')), []);
  assert.ok(blocked(j('to', 'ken = "' + R + '" (see notes)')).includes('secret-assignment'));
});

test('many addresses on one line without an at sign are read in linear time', () => {
  const t0 = Date.now();
  scanText((HS + 'example.org/a ').repeat(8000));
  assert.ok(Date.now() - t0 < 2000);
});
