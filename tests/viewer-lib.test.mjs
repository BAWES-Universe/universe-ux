import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseHash, buildHash, tokenize, buildSearchIndex, search, controlValues, pickFrames, maturityGroup, switchMaturity, parseMarkdown, parseInline, suggestionDraft, leakWarnings, issueUrl, issueUrlFits, ISSUE_URL_LIMIT, statusSegments, TEXT_SIZES, textSizeOf } from '../site/lib.mjs';

test('routes round trip and bad input falls back to home', () => {
  for (const [route, p] of [['journey', { id: 'A-J01', step: 's1', query: { device: 'phone' } }], ['area', { id: 'B' }], ['record', { id: 'A-S01' }], ['queue', { id: 'Q-01' }]]) {
    const h = parseHash(buildHash(route, p));
    assert.equal(h.route, route === 'record' ? 'record' : route);
    assert.equal(h.id, p.id);
  }
  assert.equal(parseHash('#/nonsense').route, 'home');
  assert.equal(parseHash('#/area/Z').id, null);
  assert.equal(parseHash('#/j/%E0%A4%A').id, '%E0%A4%A');
});

test('search needs every word, matches word starts, and ignores accents', () => {
  const data = { areas: [{ id: 'A', name: 'Opening and coming back', must_include: 'links' }], records: [
    { id: 'A-J01', kind: 'journey', area: 'A', title: 'Open a room link', status: 'Observed', steps: [{ title: 'Tap', text: 'café' }] },
    { id: 'A-S01', kind: 'surface', area: 'A', title: 'Start screen', status: 'Discovered' }], queue: [], imports: [] };
  const idx = buildSearchIndex(data);
  assert.deepEqual(search(idx, 'room link').map((r) => r.id), ['A-J01']);
  assert.ok(search(idx, 'cafe').some((r) => r.id === 'A-J01'));
  assert.ok(search(idx, 'ope').some((r) => r.id === 'A-J01'));
  assert.deepEqual(search(idx, 'room zebra'), []);
  assert.deepEqual(search(idx, '   '), []);
  assert.deepEqual(search(idx, 'start', { kind: 'journey' }), []);
  assert.deepEqual(tokenize('Café-Bar 2'), ['cafe', 'bar', '2']);
});

test('pictures: a frame with no value fits any choice, and a missing match says so', () => {
  const step = { frames: [{ image: 'a', device: 'phone', lang: 'en' }, { image: 'b', device: 'desktop' }, { image: 'c' }] };
  assert.deepEqual(pickFrames(step, { device: 'phone', lang: 'en' }).frames.map((f) => f.image), ['a', 'c']);
  assert.deepEqual(pickFrames(step, { device: 'desktop', lang: 'ar' }).frames.map((f) => f.image), ['b', 'c']);
  const only = { frames: [{ image: 'a', device: 'phone' }] };
  const r = pickFrames(only, { device: 'desktop' });
  assert.equal(r.frames.length, 1);
  assert.match(r.note, /no picture/);
  assert.deepEqual(pickFrames({}, {}), { frames: [], note: null });
});

test('pictures: a missing translation is named, with the language shown in its place', () => {
  const step = { frames: [{ image: 'a', device: 'desktop', lang: 'en' }, { image: 'b', device: 'phone', lang: 'en' }] };
  const r = pickFrames(step, { device: 'phone', lang: 'ar' });
  assert.deepEqual(r.frames.map((f) => f.image), ['b']);
  assert.equal(r.note, 'No Arabic picture for this step. Showing English.');
  const arabicOnly = { frames: [{ image: 'c', device: 'desktop', lang: 'ar' }] };
  const other = pickFrames(arabicOnly, { device: 'phone', lang: 'en' });
  assert.deepEqual(other.frames.map((f) => f.image), ['c']);
  assert.equal(other.note, 'No English picture for this step. Showing Arabic. There is no picture for this combination, so every Arabic picture for this step is shown.');
});

test('pictures: a missing width keeps the chosen language and never mixes in another', () => {
  const step = { frames: [{ image: 'a', device: 'phone', lang: 'en' }, { image: 'b', device: 'desktop', lang: 'ar' }] };
  const r = pickFrames(step, { device: 'phone', lang: 'ar' });
  assert.deepEqual(r.frames.map((f) => f.image), ['b']);
  assert.equal(r.note, 'There is no picture for this combination, so every Arabic picture for this step is shown.');
});

test('pictures: a frame with no language marked is shown, but never passed off as the chosen language', () => {
  const step = { frames: [{ image: 'u', device: 'phone' }, { image: 'e', device: 'desktop', lang: 'en' }] };
  const same = pickFrames(step, { device: 'phone', lang: 'ar' });
  assert.deepEqual(same.frames.map((f) => f.image), ['u']);
  assert.equal(same.note, 'A picture shown here has no language marked, so it may not be in Arabic.');
  const other = pickFrames(step, { device: 'wide', lang: 'ar' });
  assert.deepEqual(other.frames.map((f) => f.image), ['u']);
  assert.equal(other.note, 'There is no picture for this combination, so every picture for this step that is not marked as another language is shown. A picture shown here has no language marked, so it may not be in Arabic.');
  assert.equal(pickFrames(step, { device: 'phone' }).note, null);
});

test('pictures: a chosen language stays offered on a journey that has none in it', () => {
  const journey = { steps: [{ frames: [{ image: 'a', lang: 'en' }] }] };
  assert.deepEqual(controlValues(journey).lang, ['en']);
  assert.deepEqual(controlValues(journey, { lang: 'ar' }).lang, ['en', 'ar']);
  assert.deepEqual(controlValues(journey, { lang: '<b>' }).lang, ['en']);
  assert.deepEqual(controlValues({ steps: [{}] }, { lang: 'ar' }).lang, ['ar']);
  assert.deepEqual(controlValues({ steps: [{}] }).lang, []);
});

test('switching Today / Proposed lands on the same step, a moved step, or says there is no equal', () => {
  const today = { id: 'A-J01', kind: 'journey', maturity: 'Today', counterparts: ['A-J02'], steps: [{ id: 'one', title: 'One' }, { id: 'name', title: 'Name', moved_to: 'later' }, { id: 'gone', title: 'Gone', no_equal: 'Dropped.' }] };
  const prop = { id: 'A-J02', kind: 'journey', maturity: 'Proposed', steps: [{ id: 'one', title: 'One' }, { id: 'later', title: 'Later' }] };
  const byId = new Map([[today.id, today], [prop.id, prop]]);
  assert.deepEqual(Object.keys(maturityGroup(byId, 'A-J02')).sort(), ['Proposed', 'Today']);
  assert.deepEqual(switchMaturity(today, 'one', prop), { stepId: 'one', message: null });
  const moved = switchMaturity(today, 'name', prop);
  assert.equal(moved.stepId, 'later'); assert.match(moved.message, /moved/);
  const none = switchMaturity(today, 'gone', prop);
  assert.equal(none.stepId, 'one'); assert.match(none.message, /no equal.*Dropped\./);
});

test('markdown becomes plain blocks and never HTML; unsafe links lose their link', () => {
  const blocks = parseMarkdown('# Title\n\nSome **bold** and <script>alert(1)</script> text.\n\n- a\n- b\n\n| x | y |\n|---|---|\n| 1 | 2 |\n');
  assert.deepEqual(blocks.map((b) => b.type), ['heading', 'paragraph', 'list', 'table']);
  assert.ok(JSON.stringify(blocks).includes('<script>'), 'kept as text');
  assert.ok(parseInline('[x](javascript:alert(1))').every((p) => p.t === 'text'));
  assert.deepEqual(parseInline('[x](data:text/html,hi)'), [{ t: 'text', v: 'x' }]);
  assert.equal(parseInline('[x](http://example.com)')[0].t, 'text');
  assert.equal(parseInline('[x](https://example.com)')[0].t, 'link');
  assert.equal(parseInline('[x](#/j/A-J01)')[0].t, 'link');
});

test('the suggestion draft adds only the place, and warns before a key or real email goes public', () => {
  const record = { id: 'A-J01', title: 'Open', area: 'A', maturity: 'Today' };
  const d = suggestionDraft({ record, step: { id: 's', title: 'Tap' }, choice: { device: 'phone', lang: 'en' }, revision: 'abc', title: 'Fix', problem: 'p', wanted: 'w' });
  assert.match(d.where, /A-J01.*step "Tap".*width: phone.*language: en.*revision: abc/);
  assert.equal(d.template, 'proposal.yml');
  assert.match(issueUrl(d), /^https:\/\/github\.com\/BAWES-Universe\/universe-ux\/issues\/new\?template=proposal\.yml/);
  assert.deepEqual(leakWarnings('hello name@example.com'), []);
  assert.equal(leakWarnings('mail me at real.person@gmail.com').length, 1);
  assert.equal(leakWarnings(['sk', 'x'].join('-') + 'A'.repeat(30)).length, 1);
  assert.equal(leakWarnings(['-----BEGIN', 'PRIVATE KEY-----'].join(' RSA ')).length, 1);
});

test('status bar segments add up and keep the ladder order', () => {
  const s = statusSegments({ Discovered: 1, Checked: 3 });
  assert.deepEqual(s.map((x) => x.status), ['Discovered', 'Observed', 'Interactive', 'Checked', 'Verified live']);
  assert.equal(s.reduce((n, x) => n + x.share, 0), 1);
  assert.equal(statusSegments({}).every((x) => x.share === 0), true);
});

test('markdown never stalls: odd line ends and unusual headings always make progress', () => {
  for (const src of ['# foo bar', '# foo\rbar', '# ', '# a # b', '#\t', '###### ', '>  x', '``` ', '1. '])
    assert.ok(parseMarkdown(src).length >= 1, JSON.stringify(src));
  // A lone CR or U+2028 is a line end: the heading and the text after it are two blocks.
  assert.deepEqual(parseMarkdown('# foo bar').map((b) => b.type), ['heading', 'paragraph']);
});

test('a draft whose address would be too long for GitHub is caught, short and long non-Latin text alike', () => {
  const base = { template: 'proposal.yml', area: '', title: '[Proposal] x', where: '', problem: 'short', wanted: 'short' };
  assert.equal(issueUrlFits(base), true);
  const arabic = 'مشكلة '.repeat(200); // 1,200 characters becomes several thousand once percent-encoded
  assert.equal(issueUrlFits({ ...base, problem: arabic, wanted: arabic }), false);
  assert.ok(issueUrl({ ...base, problem: arabic, wanted: arabic }).length > ISSUE_URL_LIMIT);
});

test('words in other scripts are not cut at combining marks, and optional marks are ignored', () => {
  const dev = 'हिन्दी'; // Devanagari vowel signs and a virama are combining marks
  assert.deepEqual(tokenize(dev), [dev.toLowerCase().normalize('NFKD')]);
  assert.deepEqual(tokenize('مَكْتَبٌ'), tokenize('مكتب'));
  assert.deepEqual(tokenize('café'), ['cafe']);
});

test('text size: only a known size is used from storage, anything else is normal', () => {
  assert.deepEqual(TEXT_SIZES.map((t) => t.id), ['normal', 'large', 'larger']);
  for (const t of TEXT_SIZES) assert.equal(textSizeOf(t.id), t.id);
  for (const bad of [null, undefined, '', 'LARGE', 'huge', '1.3', 'large ', '__proto__']) assert.equal(textSizeOf(bad), 'normal');
});
test('text size: each size has its own spoken name, since A, A+ and A++ say nothing to a screen reader', () => {
  const names = TEXT_SIZES.map((t) => t.name);
  assert.equal(new Set(names).size, names.length);
  for (const n of names) assert.match(n, /text$/);
});
