// "What's new": the two lists come from the status board and the GitHub read, the days from the pictured journeys.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { newsLists, newsReadNote, shortDay } from '../site/status-lib.mjs';
import { journeyDays } from '../site/lib.mjs';
import { boardPrNumbers, readGithubState, scopeToBoard } from '../tools/lib/status-github.mjs';

const row = (id, state, extra = {}) => ({ id, title: id, state, asked_on: '2026-12-01', owner: 'x', waiting_on: 'Khalid: yes on the picture.', ...extra });
const board = (...items) => [{ id: 'area-k', path: 'status/area-k.md', items }];
const gh = (prs) => ({ read_at: '2026-12-23T00:00Z', prs });
const ids = (list) => list.map((x) => x.item.id);

test('only a row with no yes is listed: mocked waits, a draft picture is being drawn, asked alone is neither', () => {
  const b = board(
    row('SB-001', 'mocked', { mocks: ['ux#10'] }),
    row('SB-002', 'mocked', { mocks: ['ux#11'] }),
    row('SB-003', 'asked', { mocks: ['ux#11'] }),
    row('SB-004', 'asked', { mocks: ['ux#10'] }),
    row('SB-005', 'agreed', { mocks: ['ux#11'] }),
    row('SB-006', 'mocked', { mocks: ['ux#10'], prs: ['game#5'] }),
    row('SB-007', 'parked', { mocks: ['ux#10'] }),
  );
  const got = newsLists(b, gh({ 'ux#10': { state: 'open', opened: '2026-12-09' }, 'ux#11': { state: 'draft', opened: '2026-12-19' }, 'game#5': { state: 'open' } }));
  assert.deepEqual(ids(got.waiting), ['SB-001']);
  assert.deepEqual(ids(got.drawing), ['SB-003', 'SB-002']);
  assert.deepEqual(got.waiting[0], { item: b[0].items[0], pictured: true, date: '2026-12-09', opened: true, target: { href: 'https://github.com/BAWES-Universe/universe-ux/pull/10' } });
});

test('newest first; the button goes to the picture PR, then this site, then GitHub', () => {
  const b = board(
    row('SB-001', 'mocked', { asked_on: '2026-12-02', mocks: ['D-J01', 'ux#12'] }),
    row('SB-002', 'mocked', { asked_on: '2026-12-05', mocks: ['artifact:abcdefghij1234'] }),
    row('SB-003', 'mocked', { asked_on: '2026-12-03', related: ['ux#40 issue: claim here'] }),
    row('SB-004', 'mocked', { asked_on: '2026-12-04', mocks: ['D-J01', 'ux#13'] }),
    row('SB-005', 'mocked', { asked_on: '2026-12-01', mocks: ['ux#41'] }),
  );
  const { waiting } = newsLists(b, gh({ 'ux#12': { state: 'merged' }, 'ux#13': { state: 'open', opened: '2026-12-22' }, 'ux#41': { state: 'issue' } }), (id) => id === 'D-J01');
  assert.deepEqual(waiting.map((x) => [x.item.id, x.date, x.opened, x.target.record ?? x.target.href.replace('https://github.com/BAWES-Universe/universe-ux/', '')]), [
    ['SB-004', '2026-12-22', true, 'pull/13'],
    ['SB-002', '2026-12-05', false, 'blob/main/status/area-k.md'],
    ['SB-003', '2026-12-03', false, 'issues/40'],
    ['SB-001', '2026-12-02', false, 'D-J01'],
    ['SB-005', '2026-12-01', false, 'issues/41'],
  ]);
  assert.equal(waiting[1].pictured, true);
  assert.equal(waiting[2].pictured, false, 'a claim issue is not a picture');
});

test('with no GitHub read the lists show the board as written', () => {
  const b = board(row('SB-001', 'mocked', { mocks: ['ux#11'], prs: ['game#5'] }), row('SB-002', 'asked', { mocks: ['ux#11'] }));
  for (const github of [null, undefined]) {
    const got = newsLists(b, github);
    assert.deepEqual(ids(got.waiting), ['SB-001']);
    assert.deepEqual(got.drawing, []);
  }
});

test('a mocked row is listed only when it waits on him', () => {
  const b = board(
    row('SB-001', 'mocked', { waiting_on: 'Khalid: yes on the redraw.' }),
    row('SB-002', 'mocked', { waiting_on: 'His answer on each card.' }),
    row('SB-003', 'mocked', { waiting_on: 'A new drawing. He said yes on 23 Dec to restarting this.' }),
    row('SB-004', 'mocked', { waiting_on: 'A thread to claim ux#120.' }),
    row('SB-005', 'mocked', { waiting_on: 'The assigned thread to start; nothing of it is built yet.' }),
  );
  assert.deepEqual(ids(newsLists(b, gh({})).waiting), ['SB-002', 'SB-001']);
});

test('a refused or partial read is said on the page, though it has a read time', async () => {
  const b = board(row('SB-001', 'mocked', { mocks: ['ux#10'] }));
  const read = async (fetchImpl) => scopeToBoard(await readGithubState(b, { fetchImpl, token: '' }), b);
  const refused = await read(async () => ({ ok: false, status: 403, json: async () => ({}) }));
  assert.ok(refused.read_at);
  assert.equal(refused.complete, false);
  assert.match(newsReadNote(refused), /^Pull request state read from GitHub .*\(partly: GitHub answered 403 .*may be wrong or incomplete\.$/);
  const many = { ...refused, errors: ['GitHub answered 403 for a', 'GitHub answered 403 for b', 'GitHub answered 403 for c'] };
  assert.match(newsReadNote(many), /\(partly: GitHub answered 403 for a; and 2 more\)/);
  assert.match(newsReadNote(undefined), /still loading/);
  assert.match(newsReadNote(null), /could not be read or loaded/);
  const whole = await read(async () => ({ ok: true, json: async () => [{ number: 10, state: 'open', created_at: '2026-12-19T08:00:00Z', base: { ref: 'main' } }] }));
  assert.equal(newsReadNote(whole), null);
});

test('the build reads the ux pictures of unanswered rows, and publishes the day a ux PR opened', async () => {
  const b = board(row('SB-001', 'mocked', { mocks: ['ux#10', 'game#3', 'D-J01'] }), row('SB-002', 'agreed', { mocks: ['ux#99'] }));
  assert.deepEqual(boardPrNumbers(b), { ux: new Set([10]) });
  const fetchImpl = async () => ({ ok: true, json: async () => [{ number: 10, state: 'open', draft: true, created_at: '2026-12-19T08:00:00Z', head: { sha: 'abcdef0123' }, base: { ref: 'main' }, title: 'not published' }] });
  const read = scopeToBoard(await readGithubState(b, { fetchImpl, token: '' }), b);
  assert.equal(read.prs['ux#10'].state, 'draft');
  assert.equal(read.prs['ux#10'].opened, '2026-12-19');
  assert.equal(read.prs['ux#10'].title, undefined);
});

test('pictured journeys: one card per group, led by Proposed, newest day first, its own drawings before captures', () => {
  const frame = (image, label, date) => ({ image, label, date, device: 'phone', lang: 'en' });
  const j = (id, maturity, counterparts, frames, extra = {}) => ({ id, kind: 'journey', maturity, counterparts, steps: frames.map((f, i) => ({ id: `s${i}`, frames: [f] })), ...extra });
  const records = [
    j('A-J01', 'Today', ['A-J02'], [frame('t.webp', 'CAPTURED', '2026-12-03')]),
    j('A-J02', 'Proposed', ['A-J01'], [frame('a.webp', 'MOCK', '2026-12-18'), frame('cap.webp', 'CAPTURED', '2026-12-03'), frame('b.webp', 'MOCK', '2026-12-18'), frame('c.webp', 'MOCK', '2026-12-18')]),
    j('A-J03', 'Proposed', [], [frame('d.webp', 'MOCK', '2026-12-02')], { recorded: '2026-12-06' }),
    j('A-J04', 'Proposed', [], []),
    j('A-J05', 'Superseded', [], [frame('old.webp', 'MOCK', '2026-12-20')]),
  ];
  const days = journeyDays(new Map(records.map((r) => [r.id, r])));
  assert.deepEqual(days.map((d) => [d.date, d.cards.map((c) => c.journey.id)]), [['2026-12-18', ['A-J02']], ['2026-12-06', ['A-J03']]]);
  assert.deepEqual(days[0].cards[0].sides, ['Today', 'Proposed']);
  assert.deepEqual(days[0].cards[0].shots.map((f) => f.image), ['a.webp', 'b.webp', 'c.webp']);
});

test('days read "9 Dec", with the year only when it differs', () => {
  assert.equal(shortDay('2026-12-09', '2026'), '9 Dec');
  assert.equal(shortDay('2025-01-31', '2026'), '31 Jan 2025');
  assert.equal(shortDay('', '2026'), '');
});
