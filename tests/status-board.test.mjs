import { test } from 'node:test';
import assert from 'node:assert/strict';
import { tempRoot, put } from './helpers.mjs';
import { spawnSync } from 'node:child_process';
import { writeFileSync, rmSync, symlinkSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { loadAndCheck } from '../tools/lib/problems.mjs';
import { baseKind } from '../site/status-lib.mjs';
import { parsePrRef, parseMockRef, prBoardState, prTracking, autoState, effectiveState, looksLost, isUnclaimed, gatherMocks, countStates } from '../site/status-lib.mjs';
import { checkNumbering, issuedInFiles } from '../tools/lib/rules.mjs';
import { parseFrontMatter } from '../tools/lib/yaml.mjs';
import { readGithubState, boardPrNumbers, driftRows, driftReport, scopeToBoard, READER } from '../tools/lib/status-github.mjs';

// GitHub lists every tag with the commit it names. The mocks below route by tag name, so this gives each listed tag a
// stable commit id and maps that id back to the name in later paths.
const shaOf = (name) => createHash('sha1').update(String(name)).digest('hex');
const withShas = (f) => {
  const back = new Map();
  return async (url, init) => {
    let u = url;
    for (const [sha, name] of back) u = u.split(sha).join(name);
    const res = await f(u, init);
    if (!/\/tags\?/.test(url) || !res.ok) return res;
    const body = await res.json();
    const list = Array.isArray(body) ? body.map((t) => { if (t.commit || !t.name) return t; back.set(shaOf(t.name), t.name); return { ...t, commit: { sha: shaOf(t.name) } }; }) : body;
    return { ...res, json: async () => list };
  };
};
const readTagged = (board, opts) => readGithubState(board, { ...opts, fetchImpl: withShas(opts.fetchImpl) });
const errorsOf = (dir) => loadAndCheck(dir).problems.filter((p) => p.level === 'error').map((p) => `${p.file} ${p.path}: ${p.message}`);
const row = (extra = {}) => ({ id: 'SB-001', title: 'T', asked: 'A', asked_on: '2026-12-01', state: 'asked', waiting_on: 'W', next: 'N', owner: 'none', ...extra });
// A base checkout with real git history, as CI has it (fetch-depth 0): each call commits the base as it stands.
const gitBase = (dir) => {
  const git = (...a) => { const r = spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r; };
  git('init', '-q');
  return (msg) => { git('add', '-A'); git('commit', '-q', '--allow-empty', '-m', msg); };
};
const section = (items, extra = 'next_id: "SB-900"\n') => `---\nid: "test"\ntitle: "Test"\norder: 1\nread_at: "2026-12-18T12:00Z"\n${extra}items:\n${items.map((i) => [
  `  - id: "${i.id}"`, `    title: "${i.title}"`, `    asked: "${i.asked}"`, `    asked_on: "${i.asked_on}"`, `    state: "${i.state}"`,
  `    mocks: [${(i.mocks ?? []).map((m) => `"${m}"`).join(', ')}]`, `    prs: [${(i.prs ?? []).map((m) => `"${m}"`).join(', ')}]`,
  `    waiting_on: "${i.waiting_on}"`, `    next: "${i.next}"`, `    owner: "${i.owner}"`].join('\n')).join('\n')}\n---\n`;

test('PR references name a repo and a number, with an optional note', () => {
  assert.deepEqual(parsePrRef('orbit#1142 open'), { repo: 'orbit', n: 1142, key: 'orbit#1142', note: 'open' });
  assert.equal(parsePrRef('game#2292').key, 'game#2292');
  assert.equal(parsePrRef('game#02307').key, 'game#2307', 'the key uses the number GitHub answers for');
  for (const bad of ['orbit 1142', 'studenthub#1', '#12', 'game#']) assert.equal(parsePrRef(bad), null, bad);
});

test('mock references point at a record, a ux issue, another repo, a claude.ai mock or a GitHub file', () => {
  assert.deepEqual(parseMockRef('H-J08'), { kind: 'record', id: 'H-J08' });
  assert.equal(parseMockRef('ux#61').href, 'https://github.com/BAWES-Universe/universe-ux/issues/61');
  assert.equal(parseMockRef('game#2289').kind, 'github');
  assert.equal(parseMockRef('artifact:Db1X1e6ave32dEF3pUJgWn').kind, 'artifact');
  assert.equal(parseMockRef('https://github.com/BAWES-Universe/universe-ux/blob/770d5dc/a%20b.webp').label, 'a b.webp');
  assert.equal(parseMockRef('https://example.com/x.png'), null, 'only this organisation on GitHub');
  assert.equal(parseMockRef('https://github.com/BAWES-Universe/universe-ux/blob/main/100%.png').label, '100%.png', 'a stray % never throws');
});

test('GitHub states map to board states; a merged PR is released only inside a version tag', () => {
  assert.equal(prBoardState({ state: 'draft' }), 'building');
  assert.equal(prBoardState({ state: 'open' }), 'in review');
  assert.equal(prBoardState({ state: 'merged', target: 'integration', release: null }, 'game'), 'merged');
  assert.equal(prBoardState({ state: 'merged', release: null }), undefined, 'merged, but into which branch is not known: never guessed');
  assert.equal(prBoardState({ state: 'merged', release: 'v0.5.8' }), 'released');
  assert.equal(prBoardState({ state: 'closed' }), null);
  assert.equal(prBoardState(undefined), undefined);
});

test('a row with several PRs takes the least advanced one, ignores closed ones, and never guesses an unread PR', () => {
  const gh = { prs: { 'orbit#1': { state: 'merged', release: 'v0.5.8' }, 'game#2': { state: 'open' }, 'game#3': { state: 'closed' } } };
  assert.equal(autoState(row({ prs: ['orbit#1', 'game#2'] }), gh), 'in review');
  assert.equal(autoState(row({ prs: ['orbit#1', 'game#3'] }), gh), 'released');
  assert.equal(autoState(row({ prs: ['orbit#1', 'game#9'] }), gh), undefined);
  assert.equal(autoState(row({ prs: ['game#3'] }), gh), null);
  assert.equal(autoState(row({ related: ['game#2'] }), gh), null, 'related PRs never drive the state');
});

test('the page shows GitHub\'s state and flags drift; parked and dropped rows stay as written', () => {
  const gh = { prs: { 'orbit#1': { state: 'merged', target: 'integration', release: null } } };
  const pick = (e) => ({ state: e.state, source: e.source, drift: e.drift, handState: e.handState });
  assert.deepEqual(pick(effectiveState(row({ state: 'in review', prs: ['orbit#1'] }), gh)), { state: 'merged', source: 'github', drift: true, handState: 'in review' });
  assert.equal(effectiveState(row({ state: 'merged', prs: ['orbit#1'] }), gh).drift, false);
  assert.equal(effectiveState(row({ state: 'parked', prs: ['orbit#1'] }), gh).state, 'parked');
  assert.deepEqual(pick(effectiveState(row({ state: 'in review', prs: ['orbit#1'] }), null)), { state: 'in review', source: 'hand', drift: false, handState: 'in review' });
});

test('a row whose PRs were all closed without merging keeps its written state, is flagged, and can look lost', () => {
  const gh = { prs: { 'game#3': { state: 'closed' }, 'game#4': { state: 'closed' } } };
  const e = effectiveState(row({ state: 'in review', prs: ['game#3', 'game#4'] }), gh);
  assert.equal(e.tracking, 'closed'); assert.equal(e.state, 'in review'); assert.equal(e.source, 'hand'); assert.equal(e.drift, true);
  assert.equal(e.github, 'closed without merging');
  assert.equal(looksLost(row({ state: 'in review', prs: ['game#3'] }), e.state, e.tracking), true);
  assert.equal(effectiveState(row({ state: 'agreed', prs: ['game#3'] }), gh).drift, false, 'not built and no live PR: nothing to correct');
});

test('a row with one unread PR says so and never takes a state from the PRs that were read', () => {
  const gh = { prs: { 'orbit#1': { state: 'merged', release: 'v0.5.8' } } };
  const e = effectiveState(row({ state: 'in review', prs: ['orbit#1', 'game#9'] }), gh);
  assert.deepEqual([e.tracking, e.state, e.source, e.drift, e.unread], ['unknown', 'in review', 'hand', false, ['game#9']]);
  assert.equal(looksLost(row({ prs: ['game#9'] }), 'asked', e.tracking), false, 'unknown is not lost');
  assert.deepEqual(prTracking(row(), gh).tracking, 'none');
});

test('a row looks lost when it is not built, nobody owns it and it has no PR', () => {
  assert.equal(looksLost(row()), true);
  assert.equal(looksLost(row({ state: 'agreed', mocks: ['H-J08'] })), true, 'a picture alone does not move work');
  assert.equal(looksLost(row({ owner: 'Sonnet' })), false);
  assert.equal(looksLost(row({ prs: ['game#2'] })), false);
  assert.equal(looksLost(row({ state: 'parked' })), false);
});

test('a queued row with a next step but no accepted claim stays findable as unclaimed', () => {
  const queued = row({ state: 'agreed', next: 'Draw Today and Proposed.', queue: 'batch 1 of 5: picture (mock). Claim ux#113.' });
  assert.equal(isUnclaimed(queued), true);
  assert.equal(looksLost(queued), false, 'queued: it says what it needs and where to claim it');
  assert.equal(isUnclaimed({ ...queued, owner: 'GPT' }), false, 'claimed once someone accepts it');
  const c = countStates([{ items: [queued, row({ id: 'SB-002' })] }], null);
  assert.deepEqual([c.unclaimed, c.lost], [2, 1]);
});

test('a partial GitHub read never says every row agrees', () => {
  const board = [{ id: 'test', items: [row({ state: 'in review', prs: ['game#2'] }), row({ id: 'SB-002', state: 'in review', prs: ['game#3'] })] }];
  const partial = { read_at: '2026-12-18T13:00Z', complete: false, calls: 2, errors: ['GitHub answered 403 for /repos/x/pulls'], prs: { 'game#2': { state: 'open' } } };
  const text = driftReport(board, partial, effectiveState, countStates).join('\n');
  assert.doesNotMatch(text, /agrees with GitHub/);
  assert.match(text, /Agreement could not be verified/);
  const full = { ...partial, complete: true, errors: [], prs: { ...partial.prs, 'game#3': { state: 'open' } } };
  assert.match(driftReport(board, full, effectiveState, countStates).join('\n'), /Every row with a PR agrees with GitHub/);
  const drifted = { ...partial, prs: { 'game#2': { state: 'merged', target: 'integration', release: null } } };
  const t2 = driftReport(board, drifted, effectiveState, countStates).join('\n');
  assert.match(t2, /SB-001/); assert.match(t2, /may be more/);
});

test('counts cover every state and mocks are gathered once per section', () => {
  const board = [{ items: [row({ mocks: ['H-J08', 'ux#61'] }), row({ id: 'SB-002', state: 'in review', prs: ['game#2'], owner: 'GPT', mocks: ['H-J08'] })] }];
  const c = countStates(board, { prs: { 'game#2': { state: 'merged', release: 'v0.5.8' } } });
  assert.equal(c.rows, 2); assert.equal(c.by_state.asked, 1); assert.equal(c.by_state.released, 1); assert.equal(c.lost, 1); assert.equal(c.drift, 1);
  assert.equal(Object.keys(c.by_state).length, 9);
  assert.deepEqual(gatherMocks(board[0]), [{ ref: 'H-J08', items: ['SB-001', 'SB-002'] }, { ref: 'ux#61', items: ['SB-001'] }]);
});

test('board files are checked: bad state, unknown picture, built without a PR', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'status/test.md', section([row({ mocks: ['A-J01'] })]));
    assert.deepEqual(errorsOf(t.dir), []);
    put(t.dir, 'status/test.md', section([row({ state: 'shipped' })]));
    assert.match(errorsOf(t.dir).join('\n'), /state/);
    put(t.dir, 'status/test.md', section([row({ mocks: ['A-J77'] })]));
    assert.match(errorsOf(t.dir).join('\n'), /A-J77/);
    put(t.dir, 'status/test.md', section([row({ state: 'merged' })]));
    assert.match(errorsOf(t.dir).join('\n'), /merged/);
    put(t.dir, 'status/test.md', section([row({ state: 'released' })]));
    assert.match(errorsOf(t.dir).join('\n'), /shipped/);
    put(t.dir, 'status/test.md', section([row({ state: 'released' })]).replace('    owner: "none"', '    owner: "none"\n    shipped: "0.5.0, 24 Nov, read on production"'));
    assert.deepEqual(errorsOf(t.dir), [], 'released work that predates the board may name where it shipped instead of a PR');
    put(t.dir, 'status/test.md', section([row()]).replace('    owner: "none"', '    owner: "none"\n    correction: "   "'));
    assert.match(errorsOf(t.dir).join('\n'), /correction/, 'a correction note needs words');
    put(t.dir, 'status/test.md', section([row({ id: 'SB-1000' })], 'next_id: "SB-1001"\n'));
    assert.deepEqual(errorsOf(t.dir), [], 'past SB-999 a number takes a fourth digit');
    put(t.dir, 'status/test.md', section([row({ id: 'SB-0100' })], 'next_id: "SB-1001"\n'));
    assert.match(errorsOf(t.dir).join('\n'), /SB-0100/, 'never a leading zero past three digits');
    put(t.dir, 'status/test.md', section([row({ id: 'SB-1000' })], 'next_id: "SB-9007199254740993"\n'));
    assert.match(errorsOf(t.dir).join('\n'), /next_id/, 'six digits at most');
    put(t.dir, 'status/test.md', section([row(), row()]));
    assert.match(errorsOf(t.dir).join('\n'), /SB-001/);
    put(t.dir, 'status/other.md', section([row({ id: 'SB-009' })]));
    assert.match(errorsOf(t.dir).join('\n'), /other/, 'the id must match the file name');
  } finally { t.done(); }
});

test('the GitHub reader lists PRs, maps merges to the first version tag, and reports failures without throwing', async () => {
  const board = [{ items: [row({ prs: ['orbit#5', 'orbit#6', 'orbit#8', 'game#7', 'ux#12'], related: ['ux#13 issue: claim here'] })] }];
  assert.deepEqual(Object.fromEntries(Object.entries(boardPrNumbers(board)).map(([k, v]) => [k, [...v]])), { orbit: [5, 6, 8], game: [7], ux: [12, 13] });
  const calls = [];
  const reply = (body, status = 200) => ({ ok: status === 200, status, json: async () => body });
  const fetchImpl = async (url) => {
    const path = url.replace('https://api.github.com', '');
    calls.push(path);
    if (path.includes('workadventure-universe-admin/pulls?')) return reply([
      { number: 5, state: 'closed', merged_at: '2026-12-11T00:00:00Z', merge_commit_sha: 'aaa', title: 'Five' },
      { number: 6, state: 'open', draft: true, title: 'Six', head: { sha: 'abcdef1234567' } },
      { number: 8, state: 'closed', merged_at: '2026-12-17T00:00:00Z', merge_commit_sha: 'bbb', title: 'Eight' }]);
    if (path.includes('universe-ux/pulls?')) return reply([{ number: 12, state: 'closed', merged_at: '2026-12-17T00:00:00Z', merge_commit_sha: 'ccc', title: 'Twelve', base: { ref: 'main' } }]);
    if (path.includes('universe-ux/issues?')) return reply([{ number: 12, pull_request: {} }, { number: 13, state: 'open', title: 'Claim here' }]);
    if (path.includes('workadventure-universe-admin/tags')) return reply([{ name: 'v0.5.9' }, { name: 'v0.5.8' }, { name: 'v0.5.7' }, { name: 'not-a-version' }]);
    // v0.5.9 was cut on a side branch: main does not hold it, so it must never make anything released.
    if (path.includes('compare/v0.5.9...main')) return reply({ status: 'diverged' });
    if (path.includes('compare/v0.5.8...main')) return reply({ status: 'ahead', base_commit: { commit: { committer: { date: '2026-12-16T00:00:00Z' } } } });
    if (path.includes('compare/v0.5.7...main')) return reply({ status: 'ahead' });
    if (path.includes('compare/v0.5.7...v0.5.8')) return reply({ commits: [{ sha: 'aaa' }] });
    if (path.includes('compare/v0.5.8...v0.5.9')) return reply({ commits: [{ sha: 'bbb' }] });
    return reply({}, 403);
  };
  const out = await readTagged(board, { fetchImpl, now: new Date('2026-12-18T13:00:00Z') });
  assert.equal(out.read_at, '2026-12-18T13:00Z');
  assert.deepEqual(out.prs['orbit#5'], { state: 'merged', merged_at: '2026-12-11T00:00:00Z', target: null, head: null, release: 'v0.5.8' });
  assert.equal(out.prs['orbit#6'].state, 'draft');
  assert.equal(out.prs['orbit#6'].head, 'abcdef1', 'the live head of an open PR is shown');
  assert.equal(out.prs['orbit#5'].head, null);
  assert.equal(out.prs['orbit#8'].release, null, 'only in a tag that is not on main: merged, not released');
  assert.deepEqual(out.repos.orbit.tags_not_on_production, ['v0.5.9']);
  assert.deepEqual(out.repos.orbit.tags_read, ['v0.5.8']);
  assert.deepEqual([out.prs['ux#12'].state, out.prs['ux#12'].release], ['merged', null], 'a ux merge is not proof of a deploy');
  assert.equal(prBoardState(out.prs['ux#12'], 'ux'), 'merged');
  assert.deepEqual([out.prs['ux#13'].state, out.prs['ux#13'].issue_state], ['issue', 'open'], 'an issue in related is read from the issue list, not as a missing PR');
  assert.equal(prBoardState(out.prs['ux#13']), null);
  assert.equal(out.prs['game#7'], undefined);
  assert.equal(out.complete, false);
  assert.match(out.errors.join('\n'), /403/);
  assert.ok(calls.every((c) => !c.includes('authorization')));
  const drift = driftRows([{ id: 'test', items: [row({ state: 'in review', prs: ['orbit#5'] })] }], out, effectiveState);
  assert.deepEqual(drift, [{ section: 'test', id: 'SB-001', title: 'T', written: 'in review', github: 'released' }]);
});

test('releases outside the tags read are still found, and a failed release read is never shown as not released', async () => {
  const board = [{ items: [row({ prs: ['game#1', 'game#2', 'game#3', 'game#4', 'game#5'] })] }];
  const reply = (body, status = 200) => ({ ok: status === 200, status, json: async () => body });
  const pulls = [
    { number: 1, state: 'closed', merged_at: '2026-11-01T00:00:00Z', merge_commit_sha: 'old', title: 'Old' },
    { number: 2, state: 'closed', merged_at: '2026-12-17T00:00:00Z', merge_commit_sha: 'new', title: 'After the newest tag' },
    { number: 3, state: 'closed', merged_at: '2026-11-02T00:00:00Z', merge_commit_sha: 'side', title: 'Never on production' },
    { number: 5, state: 'closed', merged_at: '2026-12-20T00:00:00Z', merge_commit_sha: 'skew', title: 'Clock says after the tag, git says inside it' },
  ];
  const ok = async (url) => {
    const path = url.replace('https://api.github.com', '');
    if (path.includes('/pulls?')) return reply(pulls);
    if (path.includes('/issues?')) return reply([]);
    if (path.endsWith('/issues/4')) return reply({ number: 4, state: 'open', title: 'An issue' });
    if (path.includes('/tags')) return reply([{ name: 'v0.5.8' }, { name: 'v0.5.7' }]);
    if (path.includes('compare/v0.5.8...universe-develop')) return reply({ commits: [{ sha: 'new' }] });
    if (path.includes('compare/v0.5.8...universe')) return reply({ status: 'identical' });
    if (path.includes('compare/v0.5.7...universe')) return reply({ status: 'ahead' });
    if (path.includes('compare/v0.5.7...v0.5.8')) return reply({ commits: [{ sha: 'x' }] });
    if (path.includes('compare/old...v0.5.8')) return reply({ status: 'ahead' });
    if (path.includes('compare/side...v0.5.8')) return reply({ status: 'diverged' });
    if (path.includes('compare/skew...v0.5.8')) return reply({ status: 'ahead' });
    return reply({}, 404);
  };
  const out = await readTagged(board, { fetchImpl: ok });
  assert.equal(out.prs['game#1'].release, 'v0.5.7 or earlier', 'a new tag never turns an old release back into merged');
  assert.equal(out.prs['game#2'].release, null, 'on the integration branch past the newest tag: proven not released');
  assert.equal(out.prs['game#5'].release, 'v0.5.7 or earlier', 'commit times are never trusted over git');
  assert.equal(out.prs['game#3'].release, null);
  assert.equal(out.prs['game#4'].state, 'issue', 'an issue outside the lists is read as an issue, not a missing PR');
  assert.equal(out.complete, true);

  const tagsFail = async (url) => (url.includes('/tags') ? reply({}, 403) : ok(url));
  const out2 = await readTagged(board, { fetchImpl: tagsFail });
  assert.equal(out2.prs['game#1'].release_unknown, true);
  assert.equal(prBoardState(out2.prs['game#1']), undefined, 'unknown release: the row keeps its written state');
  const e = effectiveState(row({ state: 'released', prs: ['game#1'] }), out2);
  assert.deepEqual([e.state, e.tracking, e.drift], ['released', 'unknown', false]);
});

test('a PR merged into a side branch is building until git shows it on the integration branch', () => {
  const gh = { prs: {
    'game#5': { state: 'merged', base: 'feature/x', on_integration: false, release: null },
    'game#8': { state: 'merged', base: 'feature/x', on_integration: true, release: null },
    'game#9': { state: 'merged', base: 'feature/x', release: null },
    'game#6': { state: 'merged', base: 'universe-develop', release: null },
    'orbit#7': { state: 'merged', base: 'main', release: null } } };
  assert.equal(prBoardState(gh.prs['game#5'], 'game'), 'building');
  assert.equal(prBoardState(gh.prs['game#8'], 'game'), 'merged', 'its parent merged: the merge is on the integration branch');
  assert.equal(prBoardState(gh.prs['game#9'], 'game'), undefined, 'not read: never guessed');
  assert.equal(prBoardState(gh.prs['game#6'], 'game'), 'merged');
  assert.equal(prBoardState(gh.prs['orbit#7'], 'orbit'), undefined, 'merged straight into production, untagged, integration not read: never guessed');
  assert.equal(prBoardState({ ...gh.prs['orbit#7'], on_integration: true }, 'orbit'), 'merged', 'git shows it on develop');
  assert.equal(prBoardState({ ...gh.prs['orbit#7'], on_integration: false }, 'orbit'), undefined, 'on production only: not the merged milestone');
  assert.equal(prBoardState({ ...gh.prs['orbit#7'], release: 'v0.5.8' }, 'orbit'), 'released');
  assert.equal(prBoardState({ state: 'merged', base: 'main', release: null }, 'ux'), 'merged', 'ux: main is both branches');
  assert.equal(prBoardState({ ...gh.prs['game#5'], release: 'v0.5.8' }, 'game'), 'released', 'its merge reached a production tag anyway');
  const e = effectiveState(row({ state: 'merged', prs: ['game#5'] }), gh);
  assert.deepEqual([e.state, e.drift], ['building', true]);
});

test('a saved read is cut to the current board and cannot vouch for PRs it never read', () => {
  const board = [{ id: 's', items: [row({ state: 'in review', prs: ['game#1'], related: ['ux#9 issue'] }), row({ id: 'SB-002', prs: ['orbit#3'] })] }];
  const saved = { read_at: '2026-12-18T10:00Z', complete: true, calls: 3, errors: [], repos: { game: { production: 'universe', tags_read: ['v1.0.0'], tags_not_on_production: [] }, old: { production: 'x' } },
    prs: { 'game#1': { state: 'open', title: 'A', head: 'abc1234', extra: 'dropped' }, 'game#99': { state: 'merged', title: 'Removed from the board' }, 'ux#9': { state: 'issue', issue_state: 'open', title: 'I' } } };
  const out = scopeToBoard(saved, board);
  assert.deepEqual(Object.keys(out.prs).sort(), ['game#1', 'ux#9']);
  assert.equal(out.prs['game#1'].extra, undefined, 'only known fields are published');
  assert.deepEqual(Object.keys(out.repos), ['game']);
  assert.equal(out.complete, false, 'orbit#3 was added after the read');
  assert.match(out.errors.join(' '), /orbit#3/);
  const lines = driftReport(board, out, effectiveState, countStates).join('\n');
  assert.match(lines, /could not be verified/);
});

test('a saved read from an older reader never vouches for what it could not tell', () => {
  const board = [{ id: 's', items: [row({ state: 'released', prs: ['game#1'] }), row({ id: 'SB-002', state: 'building', prs: ['game#2'] }), row({ id: 'SB-003', state: 'merged', prs: ['orbit#3'] })] }];
  const prs = { 'game#1': { state: 'merged', title: 'A', release: null }, 'game#2': { state: 'merged', title: 'Stacked, no base', release: null }, 'orbit#3': { state: 'merged', title: 'C', release: 'v0.5.8' } };
  const old = scopeToBoard({ read_at: '2026-12-18T10:00Z', complete: true, calls: 3, errors: [], repos: {}, prs }, board);
  assert.equal(old.reader, null);
  assert.equal(old.prs['game#1'].release_unknown, true, 'null release from an older reader: not proven unreleased');
  assert.equal(prBoardState(old.prs['game#1'], 'game'), undefined, 'the written released state is kept');
  assert.equal(prBoardState(old.prs['game#2'], 'game'), undefined, 'no branch evidence: never promoted to merged');
  assert.equal(prBoardState(old.prs['orbit#3'], 'orbit'), undefined, 'its tag may not be on production: not trusted');
  assert.equal(old.complete, false);
  assert.match(old.errors.join(' '), /older reader: make a fresh read\. 3 merged PR\(s\) not trusted: game#1, game#2, orbit#3/);

  // No read time, and many affected PRs: still incomplete, and the guidance survives the length cut.
  const many = Array.from({ length: 60 }, (_, i) => `game#${100 + i}`);
  const bigBoard = [{ id: 's', items: [row({ state: 'merged', prs: many })] }];
  const noTime = scopeToBoard({ complete: true, calls: 1, errors: [], repos: {}, prs: Object.fromEntries(many.map((k) => [k, { state: 'merged', title: k, release: null }])) }, bigBoard);
  assert.equal(noTime.complete, false);
  const msg = noTime.errors.find((e) => /older reader/.test(e));
  assert.ok(msg.length <= 200);
  assert.match(msg, /make a fresh read\. 60 merged PR\(s\) not trusted/);
  assert.equal(driftRows(board, old, effectiveState).length, 0, 'no drift is claimed from it');

  const fresh = scopeToBoard({ reader: READER, read_at: '2026-12-18T10:00Z', complete: true, calls: 3, errors: [], repos: {}, prs }, board);
  assert.equal(fresh.reader, READER, 'a current read keeps its reader mark, so it can be saved and reused');
  assert.equal(fresh.prs['game#1'].release, null);
  assert.equal(fresh.prs['game#1'].release_unknown, undefined);
  assert.equal(fresh.prs['orbit#3'].release, 'v0.5.8');
  assert.equal(fresh.complete, true);
});

test('a saved read without a read time still counts PRs it lacks as missing', () => {
  const board = [{ id: 's', items: [row({ state: 'in review', prs: ['game#1'] })] }];
  const out = scopeToBoard({ reader: READER, complete: true, calls: 0, errors: [], repos: {}, prs: {} }, board);
  assert.equal(out.complete, false);
  assert.match(out.errors.join(' '), /not in this read.*game#1/);
  const notRead = scopeToBoard({ read_at: null, complete: false, calls: 0, errors: ['not read in this build'], repos: {}, prs: {} }, board);
  assert.deepEqual(notRead.errors, ['not read in this build'], 'a build that did not read GitHub says only that');
});

test('the drift report never claims agreement for a board that fails its checks', () => {
  const board = [{ id: 's', items: [row()] }];
  const gh = { read_at: '2026-12-18T10:00Z', complete: true, calls: 1, errors: [], repos: {}, prs: {} };
  const lines = driftReport(board, gh, effectiveState, countStates, [{ level: 'error', file: 'status/area-x.md', path: 'items[0].state', message: 'is not a state' }]).join('\n');
  assert.match(lines, /has 1 problem\(s\), so agreement is not claimed/);
  assert.doesNotMatch(lines, /Every row with a PR agrees/);
});

test('a tag range cut short by the page cap never dates a merge to the oldest tag without proof', async () => {
  const board = [{ items: [row({ prs: ['game#1', 'game#2'] })] }];
  const reply = (body, status = 200) => ({ ok: status === 200, status, json: async () => body });
  const pulls = [
    { number: 1, state: 'closed', merged_at: '2026-12-10T00:00:00Z', merge_commit_sha: 'mid', title: 'In the newest tag, past the cap' },
    { number: 2, state: 'closed', merged_at: '2026-11-01T00:00:00Z', merge_commit_sha: 'old', title: 'In the oldest tag' },
  ];
  const full = Array.from({ length: 100 }, (_, i) => ({ sha: `filler${i}` }));
  const fetchImpl = async (url) => {
    const path = url.replace('https://api.github.com', '');
    if (path.includes('/pulls?')) return reply(pulls);
    if (path.includes('/issues?')) return reply([]);
    if (path.includes('/tags')) return reply([{ name: 'v0.5.8' }, { name: 'v0.5.7' }]);
    if (path.includes('compare/v0.5.8...universe-develop')) return reply({ commits: [] });
    if (path.includes('compare/v0.5.8...universe') || path.includes('compare/v0.5.7...universe')) return reply({ status: 'ahead' });
    if (path.includes('compare/v0.5.7...v0.5.8')) return reply({ commits: full }); // ten full pages: cut short
    if (path.includes('compare/mid...v0.5.8') || path.includes('compare/old...v0.5.8') || path.includes('compare/old...v0.5.7')) return reply({ status: 'ahead' });
    if (path.includes('compare/mid...v0.5.7')) return reply({ status: 'diverged' });
    return reply({}, 404);
  };
  const out = await readTagged(board, { fetchImpl });
  assert.equal(out.prs['game#1'].release, 'v0.5.8 or earlier', 'not in the oldest tag: only the newest is proven');
  assert.equal(out.prs['game#2'].release, 'v0.5.7 or earlier', 'the oldest tag holds it, checked by ancestry');
  assert.equal(out.complete, true);
});

test('the reader stops at its time budget, says why once, and never claims a full read', async () => {
  const board = [{ items: [row({ prs: ['game#1', 'game#2', 'game#3'] })] }];
  let now = 0;
  const fetchImpl = async () => { await new Promise((r) => setTimeout(r, 30)); return { ok: true, status: 200, json: async () => [] }; };
  const out = await readTagged(board, { fetchImpl, totalMs: 40 });
  assert.equal(out.complete, false);
  assert.equal(out.errors.filter((e) => /time budget/.test(e)).length, 1, 'listed once');
  assert.ok(out.calls < 6, `stopped early (${out.calls} reads)`);
  void now;
});

test('no production tag, tags off one line and side-branch merges: release and state are never guessed', async () => {
  const reply = (body, status = 200) => ({ ok: status === 200, status, json: async () => body });
  const board = [{ items: [row({ prs: ['game#1', 'game#2'] })] }];
  const pulls = [
    { number: 1, state: 'closed', merged_at: '2026-12-10T00:00:00Z', merge_commit_sha: 'a1', base: { ref: 'universe-develop' }, title: 'A' },
    { number: 2, state: 'closed', merged_at: '2026-12-10T00:00:00Z', merge_commit_sha: 'b2', base: { ref: 'feature/x' }, title: 'B' },
  ];
  // No version tag at all.
  const noTags = async (url) => {
    const path = url.replace('https://api.github.com', '');
    if (path.includes('/pulls?')) return reply(pulls);
    if (path.includes('/issues?')) return reply([]);
    if (path.includes('/tags')) return reply([]);
    if (path.includes('compare/b2...universe-develop')) return reply({ status: 'ahead' });
    return reply({}, 404);
  };
  const out = await readTagged(board, { fetchImpl: noTags });
  assert.equal(out.complete, false);
  assert.match(out.errors.join(' '), /no version tag on universe/);
  assert.equal(out.prs['game#1'].release_unknown, true);
  assert.equal(out.prs['game#2'].on_integration, true, 'the side-branch merge reached universe-develop');
  const lines = driftReport(board, out, effectiveState, countStates).join('\n');
  assert.doesNotMatch(lines, /Every row with a PR agrees/);

  // Tags that do not follow one line: a merge missing from the newest one is not called unreleased.
  const forked = async (url) => {
    const path = url.replace('https://api.github.com', '');
    if (path.includes('/tags')) return reply([{ name: 'v0.5.8' }, { name: 'v0.5.7' }]);
    if (path.includes('compare/v0.5.8...universe-develop')) return reply({ commits: [{ sha: 'a1' }] });
    if (path.includes('compare/v0.5.8...universe') || path.includes('compare/v0.5.7...universe')) return reply({ status: 'ahead' });
    if (path.includes('compare/v0.5.7...v0.5.8')) return reply({ status: 'diverged', commits: [] });
    if (path.includes('compare/b2...v0.5.8')) return reply({ status: 'diverged' });
    return noTags(url);
  };
  const out2 = await readTagged(board, { fetchImpl: forked });
  assert.equal(out2.prs['game#1'].release_unknown, true, 'not in the newest tag, but the tags fork: unknown');
  assert.match(out2.errors.join(' '), /do not follow one line/);
});

test('production tags older than the window are never assumed: the production branch decides, or the release stays unknown', async () => {
  const reply = (body, status = 200) => ({ ok: status === 200, status, json: async () => body });
  const board = [{ items: [row({ prs: ['game#1', 'game#2'] })] }];
  const pulls = [
    { number: 1, state: 'closed', merged_at: '2026-12-10T00:00:00Z', merge_commit_sha: 'dev', base: { ref: 'universe-develop' }, title: 'Not on production' },
    { number: 2, state: 'closed', merged_at: '2026-10-10T00:00:00Z', merge_commit_sha: 'hot', base: { ref: 'universe' }, title: 'On production, not in the newest tag' },
  ];
  const seen = [];
  const fetchImpl = async (url) => {
    const path = url.replace('https://api.github.com', '');
    seen.push(path);
    if (path.includes('/pulls?')) return reply(pulls);
    if (path.includes('/issues?')) return reply([]);
    if (path.includes('/tags')) return reply([{ name: 'v0.5.9' }, { name: 'v0.5.8' }, { name: 'v0.5.7' }]);
    if (path.includes('compare/v0.5.9...universe-develop')) return reply({ commits: [{ sha: 'dev' }] });
    if (/compare\/v0\.5\.[789]\.\.\.universe\?/.test(path)) return reply({ status: 'ahead' });
    if (path.includes('compare/v0.5.8...v0.5.9')) return reply({ status: 'ahead', commits: [{ sha: 'x' }] });
    if (path.includes('compare/hot...v0.5.9')) return reply({ status: 'diverged' });
    if (path.includes('compare/universe...universe-develop')) return reply({ commits: [{ sha: 'dev' }] });
    if (path.includes('compare/hot...universe?')) return reply({ status: 'ahead' });
    return reply({}, 404);
  };
  const out = await readTagged(board, { fetchImpl, maxTags: 1 });
  assert.ok(!seen.some((p) => p.includes('v0.5.7...')), 'v0.5.7 is outside the window');
  assert.equal(out.prs['game#1'].release, null, 'production does not hold it, so no production tag does');
  assert.ok(!seen.some((p) => p.includes('compare/dev...')), 'the one list of commits production lacks covers it');
  assert.equal(out.prs['game#2'].release_unknown, true, 'an older tag outside the window may hold it');
  assert.equal(prBoardState(out.prs['game#2'], 'game'), undefined, 'the row keeps its written state');

  // Every production tag inside the window and one line: the newest tag alone proves it, no extra read.
  seen.length = 0;
  const out2 = await readTagged(board, { fetchImpl: async (url) => (url.includes('/tags') ? reply([{ name: 'v0.5.9' }, { name: 'v0.5.8' }]) : fetchImpl(url)) });
  assert.equal(out2.prs['game#2'].release, null);
  assert.ok(!seen.some((p) => p.includes('...universe?per_page=1') && /compare\/(dev|hot)/.test(p)), 'no production-branch read needed');
  // Merged straight into production, in no tag: one read decides whether it reached the integration branch.
  assert.ok(seen.some((p) => p.includes('compare/hot...universe-develop')), 'its integration-branch read was made');
  assert.equal(out2.prs['game#2'].on_integration, undefined, 'that read failed here (404), so it stays unread');
  assert.equal(prBoardState(out2.prs['game#2'], 'game'), undefined, 'not shown as merged without that proof');
});

test('tags off one line never date a merge to a later tag as its first: an older tag may already hold it', async () => {
  const reply = (body, status = 200) => ({ ok: status === 200, status, json: async () => body });
  const board = [{ items: [row({ prs: ['game#1', 'game#2'] })] }];
  const pulls = [
    { number: 1, state: 'closed', merged_at: '2026-11-01T00:00:00Z', merge_commit_sha: 'x', base: { ref: 'universe-develop' }, title: 'In v0.5.7 and v0.5.9, not in v0.5.8' },
    { number: 2, state: 'closed', merged_at: '2026-11-20T00:00:00Z', merge_commit_sha: 'y', base: { ref: 'universe-develop' }, title: 'Listed between v0.5.7 and v0.5.8' },
  ];
  const fetchImpl = async (url) => {
    const path = url.replace('https://api.github.com', '');
    if (path.includes('/pulls?')) return reply(pulls);
    if (path.includes('/issues?')) return reply([]);
    if (path.includes('/tags')) return reply([{ name: 'v0.5.9' }, { name: 'v0.5.8' }, { name: 'v0.5.7' }]);
    if (/compare\/v0\.5\.[789]\.\.\.universe\?/.test(path)) return reply({ status: 'ahead' });
    if (path.includes('compare/v0.5.7...v0.5.8')) return reply({ status: 'diverged', commits: [{ sha: 'y' }] });
    if (path.includes('compare/v0.5.8...v0.5.9')) return reply({ status: 'diverged', commits: [{ sha: 'x' }] });
    return reply({}, 404);
  };
  const out = await readTagged(board, { fetchImpl });
  assert.equal(out.prs['game#1'].release, 'v0.5.9 or earlier', 'v0.5.7 already held it: v0.5.9 is not proven the first');
  assert.equal(out.prs['game#2'].release, 'v0.5.8 or earlier');
  assert.equal(prBoardState(out.prs['game#1'], 'game'), 'released', 'still released: the newer tag holds it');
});

test('a tag is named first only when every production tag was read in one line, even after a failed read', async () => {
  const reply = (body, status = 200) => ({ ok: status === 200, status, json: async () => body });
  const board = [{ items: [row({ prs: ['game#1'] })] }];
  const pulls = [{ number: 1, state: 'closed', merged_at: '2026-11-01T00:00:00Z', merge_commit_sha: 'x', base: { ref: 'universe-develop' }, title: 'X' }];
  const base = async (url) => {
    const path = url.replace('https://api.github.com', '');
    if (path.includes('/pulls?')) return reply(pulls);
    if (path.includes('/issues?')) return reply([]);
    if (path.includes('/tags')) return reply([{ name: 'v1.0.2' }, { name: 'v1.0.1' }, { name: 'v1.0.0' }]);
    if (/compare\/v1\.0\.[012]\.\.\.universe\?/.test(path)) return reply({ status: 'ahead' });
    if (path.includes('compare/v1.0.0...v1.0.1')) return reply({ status: 'ahead', commits: [{ sha: 'y' }] });
    if (path.includes('compare/v1.0.1...v1.0.2')) return reply({ status: 'ahead', commits: [{ sha: 'x' }] });
    return reply({}, 404);
  };
  const all = await readTagged(board, { fetchImpl: base });
  assert.equal(all.prs['game#1'].release, 'v1.0.2', 'every tag read, one line: v1.0.2 is the first');

  // v1.0.0 is outside a window of one: the window is one line, but v1.0.0 may already hold the merge.
  const windowed = await readTagged(board, { fetchImpl: base, maxTags: 1 });
  assert.equal(windowed.prs['game#1'].release, 'v1.0.2 or earlier');
  assert.equal(prBoardState(windowed.prs['game#1'], 'game'), 'released');

  // The first range dates the merge, then the next range read fails: the tag already found is kept, never as first.
  const failing = async (url) => {
    if (url.includes('compare/v1.0.1...v1.0.2')) return reply({}, 502);
    if (url.includes('compare/v1.0.0...v1.0.1')) return reply({ status: 'ahead', commits: [{ sha: 'x' }] });
    return base(url);
  };
  const partial = await readTagged(board, { fetchImpl: failing });
  assert.equal(partial.complete, false);
  assert.equal(partial.prs['game#1'].release, 'v1.0.1 or earlier', 'kept as released, not named the first');
});

test('a read cut short by the end of the time budget says the budget ran out, not only that it was aborted', async () => {
  const board = [{ items: [row({ prs: ['game#1'] })] }];
  const stall = (url, { signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(Object.assign(new Error('This operation was aborted'), { name: 'AbortError' }))));
  const out = await readTagged(board, { fetchImpl: stall, totalMs: 50 });
  assert.equal(out.complete, false);
  assert.match(out.errors.join(' '), /time budget ran out/);
  assert.doesNotMatch(out.errors.join(' '), /aborted/);
  const out2 = await readTagged(board, { fetchImpl: stall, timeoutMs: 30, totalMs: 10000 });
  assert.match(out2.errors.join(' '), /did not answer within/, 'a single slow read is named as that, not as the budget');
});

test('the drift report names rows it could not compare even when every read succeeded', () => {
  const board = [{ id: 's', items: [row({ state: 'released', prs: ['game#1'] })] }];
  const gh = { read_at: '2026-12-18T10:00Z', complete: true, calls: 1, errors: [], repos: {}, prs: { 'game#1': { state: 'merged', release: null, release_unknown: true } } };
  const lines = driftReport(board, gh, effectiveState, countStates).join('\n');
  assert.match(lines, /could not be verified for 1 row\(s\)\*\* \(SB-001\)/);
  assert.doesNotMatch(lines, /Every row with a PR agrees/);
});

test('the drift CLI leaves a section that fails its checks out of the read and the counts, and exits 1', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'status/test.md', section([row({ state: 'in review', prs: ['game#1'] })]));
    put(t.dir, 'status/bad.md', section([row({ id: 'SB-002', state: 'merged' })], '').replace('id: "test"', 'id: "bad"'));
    const saved = join(t.dir, 'saved.json');
    writeFileSync(saved, JSON.stringify({ read_at: '2026-12-18T10:00Z', complete: true, calls: 1, errors: [], repos: {}, prs: { 'game#1': { state: 'open', title: 'T' } } }));
    const cli = fileURLToPath(new URL('../tools/status-sync.mjs', import.meta.url));
    const r = spawnSync('node', [cli, '--root', t.dir, '--github', saved, '--out', join(t.dir, 'out.json')], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stdout, /status\/bad\.md/);
    assert.match(r.stdout, /Rows 1:/, 'the failing section is not counted');
    assert.doesNotMatch(r.stdout, /SB-002/);
  } finally { t.done(); }
});

test('row numbers come from one next_id watermark, and no row sits at or above it', () => {
  const t = tempRoot();
  try {
    put(t.dir, 'status/test.md', section([row({ id: 'SB-004' })], 'next_id: "SB-005"\n'));
    assert.deepEqual(errorsOf(t.dir), []);
    put(t.dir, 'status/test.md', section([row({ id: 'SB-005' })], 'next_id: "SB-005"\n'));
    assert.match(errorsOf(t.dir).join('\n'), /SB-005 is not below next_id/, 'a new row must raise next_id in the same change');
    put(t.dir, 'status/test.md', section([row({ id: 'SB-004' })], ''));
    assert.match(errorsOf(t.dir).join('\n'), /no board section holds next_id/);
    put(t.dir, 'status/test.md', '---\nid: "test"\ntitle: "Test"\norder: 1\nitems: []\n---\n');
    assert.match(errorsOf(t.dir).join('\n'), /no board section holds next_id/, 'a section emptied of rows still needs it');
    put(t.dir, 'status/test.md', section([row({ id: 'SB-004' })]));
    put(t.dir, 'status/other.md', section([row({ id: 'SB-002' })]).replace('id: "test"', 'id: "other"'));
    assert.match(errorsOf(t.dir).join('\n'), /only one section holds next_id/);
  } finally { t.done(); }
});

test('the reader compares tags by the commit each named when listed, and never copies titles', async () => {
  const board = [{ items: [row({ prs: ['orbit#5'] })] }];
  const A = 'a'.repeat(40); const B = 'b'.repeat(40);
  const calls = [];
  const reply = (body, status = 200) => ({ ok: status === 200, status, json: async () => body });
  const fetchImpl = async (url) => {
    const path = url.replace('https://api.github.com', '');
    calls.push(path);
    if (path.includes('/pulls?')) return reply([{ number: 5, state: 'closed', merged_at: '2026-12-11T00:00:00Z', merge_commit_sha: 'm5', title: 'Text anyone with access can change' }]);
    if (path.includes('/tags')) return reply([{ name: 'v0.5.8', commit: { sha: B } }, { name: 'v0.5.7', commit: { sha: A } }]);
    if (path.includes(`compare/${A}...main`) || path.includes(`compare/${B}...main`)) return reply({ status: 'ahead' });
    if (path.includes(`compare/${A}...${B}`)) return reply({ status: 'ahead', commits: [{ sha: 'm5' }] });
    return reply({}, 404);
  };
  const out = await readGithubState(board, { fetchImpl, now: new Date('2026-12-20T16:00:00Z') });
  assert.equal(out.prs['orbit#5'].release, 'v0.5.8', 'every tag read, one line: named first');
  assert.ok(!calls.some((c) => /compare\/v0\.5/.test(c) || /\.\.\.v0\.5/.test(c)), 'no compare names a tag, only the commit it named');
  assert.ok(!('title' in out.prs['orbit#5']), 'titles are not read into the snapshot');
  assert.ok(!JSON.stringify(scopeToBoard(out, board)).includes('Text anyone'), 'nor published');
});

test('a saved diagnostic about a reference the board dropped is not published again, and malformed fields never throw', () => {
  const board = [{ items: [row({ prs: ['game#1'] })] }];
  const saved = { reader: READER, read_at: '2026-12-20T10:00Z', complete: false, calls: 3, errors: [
    'GitHub answered 404 for /repos/BAWES-Universe/workadventure-universe/issues/77',
    'not in this read (named on the board after it was made, or not found): orbit#9',
    'GitHub answered 500 for /repos/BAWES-Universe/workadventure-universe/pulls/1',
    'GitHub read stopped: its time budget ran out, so the rest was not read'], repos: { game: { tags_read: 5 } }, prs: { 'game#1': 5 } };
  const out = scopeToBoard(saved, board);
  assert.deepEqual(out.errors.slice(0, 2), ['GitHub answered 500 for /repos/BAWES-Universe/workadventure-universe/pulls/1', 'GitHub read stopped: its time budget ran out, so the rest was not read']);
  assert.ok(!out.errors.join('\n').includes('/issues/77') && !out.errors.join('\n').includes('orbit#9'), 'withdrawn references are gone');
  assert.match(out.errors.join('\n'), /not in this read.*game#1/, 'a malformed entry counts as missing');
  assert.deepEqual(out.repos.game.tags_read, []);
  assert.doesNotThrow(() => scopeToBoard({ ...saved, errors: 5 }, board));
});

test('a tag listed without its commit is never used for a release claim', async () => {
  const board = [{ items: [row({ prs: ['orbit#5'] })] }];
  const reply = (body, status = 200) => ({ ok: status === 200, status, json: async () => body });
  const fetchImpl = async (url) => {
    const path = url.replace('https://api.github.com', '');
    if (path.includes('/pulls?')) return reply([{ number: 5, state: 'closed', merged_at: '2026-12-11T00:00:00Z', merge_commit_sha: 'm5' }]);
    if (path.includes('/tags')) return reply([{ name: 'v0.5.8' }, { name: 'v0.5.7', commit: { sha: 'a'.repeat(40) } }]);
    return reply({ status: 'ahead', commits: [{ sha: 'm5' }] });
  };
  const out = await readGithubState(board, { fetchImpl });
  assert.equal(out.prs['orbit#5'].release, null);
  assert.equal(out.prs['orbit#5'].release_unknown, true, 'the row keeps its written state');
  assert.equal(out.complete, false);
  assert.match(out.errors.join('\n'), /v0\.5\.8 was listed without its commit/);
});

test('row numbers are checked against the base: next_id never goes down, and a new row never takes a retired number', () => {
  const sec = (items, next) => ({ ok: true, file: 'status/test.md', data: { id: 'test', ...(next ? { next_id: next } : {}), items } });
  const base = [sec([row({ id: 'SB-001' }), row({ id: 'SB-003' })], 'SB-005')];
  assert.deepEqual(checkNumbering(base, [sec([row({ id: 'SB-001' }), row({ id: 'SB-003' }), row({ id: 'SB-005' })], 'SB-006')]), [], 'a new row takes next_id and raises it');
  assert.deepEqual(checkNumbering(base, [sec([row({ id: 'SB-001' })], 'SB-005')]), [], 'taking a row off is fine; next_id stays');
  assert.match(checkNumbering(base, [sec([row({ id: 'SB-001' })], 'SB-004')]).map((p) => p.message).join('\n'), /went down from SB-005 to SB-004/);
  assert.match(checkNumbering(base, [sec([row({ id: 'SB-001' }), row({ id: 'SB-003' }), row({ id: 'SB-004' })], 'SB-005')]).map((p) => p.message).join('\n'), /SB-004 is new in this change but below the base's next_id/, 'a gap number below the watermark is refused');
  assert.match(checkNumbering(base, [sec([row({ id: 'SB-001' }), row({ id: 'SB-002' })], 'SB-005')]).map((p) => p.message).join('\n'), /SB-002 is new/);
  assert.deepEqual(checkNumbering([], [sec([row({ id: 'SB-001' })], 'SB-002')]), [], 'a base with no board yet sets no limit');
  assert.match(checkNumbering(base, [sec([], null)]).map((p) => p.message).join('\n'), /next_id was removed|was removed/, 'removing every row does not remove the watermark');
  assert.match(checkNumbering(base, []).map((p) => p.message).join('\n'), /was removed/, 'nor does removing the whole board');
  assert.deepEqual(checkNumbering(base, [sec([], 'SB-005')]), [], 'no rows left, watermark kept: fine');
  assert.match(checkNumbering([sec([row({ id: 'SB-004' })])], [sec([row({ id: 'SB-002' })], 'SB-009')]).map((p) => p.message).join('\n'), /SB-002 is new.*SB-005/, 'an older base without next_id: one past its highest row');
});

test('the commits a change brings in issue every number they name, and a number stays with its ask', () => {
  const sec = (items, next) => ({ ok: true, file: 'status/test.md', data: { id: 'test', ...(next ? { next_id: next } : {}), items } });
  const base = [sec([row({ id: 'SB-001' })], 'SB-002')];
  const head = [sec([row({ id: 'SB-001' }), row({ id: 'SB-002' })], 'SB-003')];
  assert.deepEqual(checkNumbering(base, head, { admitted: 3 }), [], 'commits that name nothing past next_id pass');
  assert.match(checkNumbering(base, head, { admitted: 1000 }).map((p) => p.message).join('\n'), /reaches SB-1000.*next_id must be SB-1000 or higher, or rewrite the branch/, 'a draft row SB-999 in a commit');
  assert.match(checkNumbering([], head, { admitted: 9 }).map((p) => p.message).join('\n'), /reaches SB-009/, 'checked even when the base has no board yet');
  assert.match(checkNumbering([], [], { admitted: 1000 }).map((p) => p.message).join('\n'), /is missing, but a commit in this change has a board version that reaches SB-1000/, 'a board taken away again after a commit named a number');
  assert.deepEqual(checkNumbering([], [], {}), [], 'no board and nothing named anywhere: fine');
  const moved = (extra) => checkNumbering(base, [sec([row({ id: 'SB-001', ...extra })], 'SB-002')]);
  const both = moved({ asked: 'Something else', asked_on: '2026-12-19' });
  assert.equal(both.length, 1);
  assert.equal(both[0].level, 'error');
  assert.match(both[0].message, /SB-001 now holds a different ask.*SB-002 or later/);
  for (const [extra, field] of [[{ asked: 'A, corrected' }, 'asked'], [{ asked_on: '2026-12-02' }, 'asked_on']]) {
    const one = moved(extra);
    assert.equal(one.length, 1, field);
    assert.equal(one[0].level, 'error', field);
    assert.equal(one[0].path, `items[0].${field}`);
    assert.match(one[0].message, /say why in the row's `correction`.*different work takes a new number \(SB-002 or later\)/);
    assert.deepEqual(moved({ ...extra, correction: 'Typo in the quote, same ask' }), [], `${field}: a recorded correction passes`);
  }
  const noted = [sec([row({ id: 'SB-001', correction: 'Earlier fix' })], 'SB-002')];
  assert.equal(checkNumbering(noted, [sec([row({ id: 'SB-001', asked: 'B', correction: 'Earlier fix' })], 'SB-002')]).length, 1, 'an old note does not cover a new change');
  assert.equal(checkNumbering(noted, [sec([row({ id: 'SB-001', asked: 'B', correction: ' Earlier  fix ' })], 'SB-002')]).length, 1, 'respacing an old note is not a new reason');
  for (const blank of [' ', '\t \n']) assert.equal(checkNumbering([sec([row({ id: 'SB-001' })], 'SB-002')], [sec([row({ id: 'SB-001', asked: 'B', correction: blank })], 'SB-002')]).length, 1, 'a blank note is no reason');
  // A base row recovered by id alone is compared with the newest version of it the history holds.
  const recovered = [sec([{ id: 'SB-001' }], 'SB-002')];
  const known = new Map([['SB-001', { asked: 'A', asked_on: '2026-12-01' }]]);
  assert.match(checkNumbering(recovered, [sec([row({ id: 'SB-001', asked: 'Other', asked_on: '2026-12-19' })], 'SB-002')], { known }).map((p) => p.message).join('\n'), /now holds a different ask/);
  assert.deepEqual(checkNumbering(recovered, [sec([row({ id: 'SB-001' })], 'SB-002')], { known }), [], 'unchanged: fine');
  assert.deepEqual(moved({ title: 'Renamed', state: 'mocked' }), [], 'other fields change freely');
});

test('validate --base reads the commits the head brings in: a number in a draft commit stays issued', () => {
  const base = tempRoot(); const work = tempRoot();
  const git = (dir, ...a) => { const r = spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r; };
  try {
    const commitBase = gitBase(base.dir);
    put(base.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-002"\n'));
    commitBase('base');
    const head = join(work.dir, 'head');
    assert.equal(spawnSync('git', ['clone', '-q', base.dir, head]).status, 0);
    const commit = (msg) => { git(head, 'add', '-A'); git(head, 'commit', '-q', '-m', msg); };
    const cli = fileURLToPath(new URL('../tools/validate.mjs', import.meta.url));
    const run = (b = base.dir) => spawnSync('node', [cli, '--root', head, '--base', b], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '' } });
    // A draft took SB-999, then the branch fixed it: the merge would keep the draft commit.
    put(head, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-999' })], 'next_id: "SB-002"\n'));
    commit('draft');
    put(head, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-002' })], 'next_id: "SB-003"\n'));
    commit('fixed');
    const drafted = run();
    assert.equal(drafted.status, 1);
    assert.match(drafted.stdout, /a commit in this change has a board version that reaches SB-1000/);
    // Rewritten so no commit names it: passes.
    git(head, 'reset', '-q', '--soft', 'HEAD~2');
    commit('one commit');
    assert.equal(run().status, 0, run().stdout);
    // A draft below the final next_id is covered by it.
    put(head, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-002' }), row({ id: 'SB-004' })], 'next_id: "SB-003"\n'));
    commit('draft 2');
    put(head, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-002' })], 'next_id: "SB-005"\n'));
    commit('fixed 2');
    assert.equal(run().status, 0, 'next_id SB-005 covers the draft row SB-004');
    // The base commit must be in the head's history, and the head's history must be whole.
    const other = join(work.dir, 'other');
    git(work.dir, 'init', '-q', other);
    put(other, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-002"\n'));
    git(other, 'add', '-A'); git(other, 'commit', '-q', '-m', 'unrelated');
    const unrelated = spawnSync('node', [cli, '--root', other, '--base', base.dir], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '' } });
    assert.equal(unrelated.status, 1);
    assert.match(unrelated.stdout, /commits this change brings in could not be read \(the base commit is not in this checkout's history\)/);
    const shallow = join(work.dir, 'shallow');
    assert.equal(spawnSync('git', ['clone', '-q', '--depth', '1', `file://${head}`, shallow]).status, 0);
    const cut = spawnSync('node', [cli, '--root', shallow, '--base', base.dir], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '' } });
    assert.equal(cut.status, 1);
    assert.match(cut.stdout, /commits this change brings in could not be read \(the checkout is shallow; fetch its full history\)/);
  } finally { work.done(); base.done(); }
});

test('validate --base: a board taken away after a commit named a number, a history file name git quotes, a base whose watermark cannot be read', () => {
  const base = tempRoot(); const work = tempRoot();
  const git = (dir, ...a) => { const r = spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r; };
  const cli = fileURLToPath(new URL('../tools/validate.mjs', import.meta.url));
  const run = (root, b) => spawnSync('node', [cli, '--root', root, '--base', b], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '' } });
  try {
    // 1. The base has no board. The change commits SB-999, then removes the board again: the merge keeps that commit.
    const commitBase = gitBase(base.dir);
    commitBase('before the board');
    const head = join(work.dir, 'head');
    assert.equal(spawnSync('git', ['clone', '-q', base.dir, head]).status, 0);
    put(head, 'status/test.md', section([row({ id: 'SB-999' })], 'next_id: "SB-002"\n'));
    git(head, 'add', '-A'); git(head, 'commit', '-q', '-m', 'draft');
    rmSync(join(head, 'status'), { recursive: true, force: true });
    git(head, 'add', '-A'); git(head, 'commit', '-q', '-m', 'taken away');
    const gone = run(head, base.dir);
    assert.equal(gone.status, 1);
    assert.match(gone.stdout, /is missing, but a commit in this change has a board version that reaches SB-1000/);
    // 2. A board file whose name git quotes (non-ASCII) held SB-050 in history only: its number stays issued.
    put(base.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-002"\n'));
    put(base.dir, 'status/café.md', section([row({ id: 'SB-050' })], ''));
    commitBase('a quoted name');
    rmSync(join(base.dir, 'status', 'café.md'));
    commitBase('removed');
    const plain = join(work.dir, 'plain');
    put(plain, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-002"\n'));
    assert.match(run(plain, base.dir).stdout, /went down from SB-051 to SB-002/);
    // 3. A base file that does not parse, with a next_id the line read cannot take, and nothing in history: refused.
    const blind = join(work.dir, 'blind');
    put(blind, 'status/test.md', '---\nid: "test"\nnext_id: [SB-140\n---\n');
    const commitBlind = gitBase(blind);
    commitBlind('broken from the start');
    const unknown = run(plain, blind);
    assert.equal(unknown.status, 1);
    assert.match(unknown.stdout, /base:status\/test\.md → next_id: does not parse, and no next_id could be read from it/);
    // 4. A base file that does not parse: its rows keep the ask the history last saw them with.
    const hist = join(work.dir, 'hist');
    put(hist, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-002"\n'));
    const commitHist = gitBase(hist);
    commitHist('sound');
    put(hist, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-002"\nbad: [unclosed\n'));
    commitHist('broken');
    put(work.dir, 'status/test.md', section([row({ id: 'SB-001', asked: 'Other work', asked_on: '2026-12-19' })], 'next_id: "SB-002"\n'));
    const swapped = run(work.dir, hist);
    assert.equal(swapped.status, 1);
    assert.match(swapped.stdout, /SB-001 now holds a different ask/);
    put(work.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-002"\n'));
    const same = run(work.dir, hist);
    assert.equal(same.status, 0, `the same row, unchanged: the repair passes\n${same.stdout}`);
    put(work.dir, 'status/test.md', section([row({ id: 'SB-001', asked: 'A, fixed' })], 'next_id: "SB-002"\n'));
    assert.match(run(work.dir, hist).stdout, /SB-001: asked changed\. If this corrects the same ask/);
  } finally { work.done(); base.done(); }
});

test('validate --base: a broken merge keeps the identity its own branch gave a row; a section that lost its closing --- keeps its rows', () => {
  const work = tempRoot();
  const cli = fileURLToPath(new URL('../tools/validate.mjs', import.meta.url));
  const run = (root, b) => spawnSync('node', [cli, '--root', root, '--base', b], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '' } });
  let clock = Date.parse('2026-12-01T00:00:00Z');
  const gitAt = (dir, when, ...a) => {
    const date = new Date(when).toISOString();
    const r = spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8', env: { ...process.env, GIT_AUTHOR_DATE: date, GIT_COMMITTER_DATE: date } });
    assert.equal(r.status, 0, r.stderr); return r;
  };
  // A row with an optional correction note (after asked_on, so it never touches the lines another branch edits).
  const board = (r, note) => {
    const text = section([row(r)], 'next_id: "SB-002"\n');
    return note ? text.replace(`    asked_on: "${r.asked_on ?? '2026-12-01'}"\n`, (l) => `${l}    correction: "${note}"\n`) : text;
  };
  try {
    // 1. The base branch corrects SB-001 twice (asked, then asked_on, each with its note). A side branch from before the
    // corrections, with LATER dates, drafts SB-001 as other work in another file, drops it, and changes only the owner.
    // The merge keeps the corrected row, but leaves a broken field. Repairing only that field passes.
    const mg = join(work.dir, 'mg');
    put(mg, 'status/test.md', board({}));
    gitAt(mg, clock, 'init', '-q', '-b', 'main'); gitAt(mg, clock, 'add', '-A'); gitAt(mg, clock, 'commit', '-q', '-m', 'sound');
    gitAt(mg, clock, 'branch', 'side');
    put(mg, 'status/test.md', board({ asked: 'A, fixed' }, 'typo in the ask'));
    gitAt(mg, clock += 60000, 'commit', '-qam', 'correct asked');
    put(mg, 'status/test.md', board({ asked: 'A, fixed', asked_on: '2026-12-02' }, 'asked a day later'));
    gitAt(mg, clock += 60000, 'commit', '-qam', 'correct asked_on');
    gitAt(mg, clock, 'checkout', '-q', 'side');
    put(mg, 'status/draft.md', section([row({ asked: 'Other work', asked_on: '2026-12-20' })], ''));
    gitAt(mg, clock += 3600000, 'add', '-A'); gitAt(mg, clock, 'commit', '-q', '-m', 'draft reuses SB-001');
    rmSync(join(mg, 'status', 'draft.md'));
    gitAt(mg, clock += 60000, 'add', '-A'); gitAt(mg, clock, 'commit', '-q', '-m', 'draft dropped');
    put(mg, 'status/test.md', board({ owner: 'Sam' }));
    gitAt(mg, clock += 60000, 'commit', '-qam', 'owner');
    gitAt(mg, clock, 'checkout', '-q', 'main');
    gitAt(mg, clock += 60000, 'merge', '-q', '--no-ff', '--no-commit', 'side');
    const merged = readFileSync(join(mg, 'status', 'test.md'), 'utf8');
    assert.match(merged, /asked: "A, fixed"[\s\S]*owner: "Sam"/, 'the merge keeps both sides');
    put(mg, 'status/test.md', merged.replace('next_id: "SB-002"\n', 'next_id: "SB-002"\nbad: [unclosed\n'));
    gitAt(mg, clock, 'add', '-A'); gitAt(mg, clock, 'commit', '-q', '-m', 'merge side');
    const repair = work.dir; // a head with the demo records
    put(repair, 'status/test.md', merged);
    const fixed = run(repair, mg);
    assert.equal(fixed.status, 0, `only the broken field changed: the repair passes\n${fixed.stdout}`);
    put(repair, 'status/test.md', board({ asked: 'Other work', asked_on: '2026-12-20', owner: 'Sam' }, 'asked a day later'));
    assert.match(run(repair, mg).stdout, /SB-001 now holds a different ask/, 'the draft in the side branch never decides what SB-001 holds');
    // 2. A section that lost its closing ---: no row can be read from it, but its rows are not retired. Restoring them
    // unchanged passes; changing what one holds, or adding a row below the watermark, is still refused.
    const cut = join(work.dir, 'cut');
    const two = section([row({ id: 'SB-001' }), row({ id: 'SB-002', title: 'U' })], 'next_id: "SB-003"\n');
    put(cut, 'status/test.md', two);
    const commitCut = gitBase(cut);
    commitCut('sound');
    put(cut, 'status/test.md', two.replace(/---\n$/, ''));
    commitCut('closing --- lost');
    const back = work.dir;
    put(back, 'status/test.md', two);
    const restored = run(back, cut);
    assert.equal(restored.status, 0, `the same rows, restored: the repair passes\n${restored.stdout}`);
    put(back, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-002', title: 'U', asked: 'Other work', asked_on: '2026-12-20' })], 'next_id: "SB-003"\n'));
    assert.match(run(back, cut).stdout, /SB-002 now holds a different ask/);
    put(back, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-002', title: 'U' }), row({ id: 'SB-000', title: 'V' })], 'next_id: "SB-003"\n'));
    assert.match(run(back, cut).stdout, /SB-000 is new in this change but below the base's next_id \(SB-003\)/);
  } finally { work.done(); }
});

test('validate --base: a deleted section stays retired, a moved row keeps its newest ask, a draft without its closing --- still issues its number', () => {
  const work = tempRoot();
  const cli = fileURLToPath(new URL('../tools/validate.mjs', import.meta.url));
  const run = (root, b) => spawnSync('node', [cli, '--root', root, '--base', b], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '' } });
  const git = (dir, ...a) => { const r = spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r; };
  const head = (front) => `---\nid: "${front}"\ntitle: "T"\norder: 2\nread_at: "2026-12-18T12:00Z"\n`;
  const keep = section([], 'next_id: "SB-002"\n').replace('id: "test"', 'id: "keep"').replace('items:\n\n', 'items: []\n');
  const one = (r = {}) => section([row(r)], '');
  try {
    // 1. A section the base branch deleted, then brought back broken: its old row is not continuing.
    const del = join(work.dir, 'del');
    put(del, 'status/keep.md', keep);
    put(del, 'status/test.md', one());
    const commitDel = gitBase(del);
    commitDel('sound');
    rmSync(join(del, 'status', 'test.md'));
    commitDel('section deleted');
    put(del, 'status/test.md', one().replace(/---\n$/, ''));
    commitDel('broken section back at that path, naming the old row');
    rmSync(join(work.dir, 'status'), { recursive: true, force: true });
    put(work.dir, 'status/keep.md', keep);
    put(work.dir, 'status/test.md', one());
    const back = run(work.dir, del);
    assert.equal(back.status, 1, back.stdout);
    assert.match(back.stdout, /SB-001 is new in this change but below the base's next_id \(SB-002\)/);
    put(work.dir, 'status/test.md', `${head('test')}items: []\n---\n`);
    const repaired = run(work.dir, del);
    assert.equal(repaired.status, 0, `the repair that keeps the section empty passes\n${repaired.stdout}`);
    // 2. A row moves to another section while its old section breaks (its rows cannot be read); then it is corrected
    // twice. Repairing the broken section to empty, with the moved row unchanged, passes.
    const mv = join(work.dir, 'mv');
    put(mv, 'status/keep.md', keep);
    put(mv, 'status/a.md', one().replace('id: "test"', 'id: "a"'));
    const commitMv = gitBase(mv);
    commitMv('sound');
    put(mv, 'status/a.md', `${head('a')}items: [{id: "SB-001", title: "T"\n`);
    put(mv, 'status/b.md', one().replace('id: "test"', 'id: "b"'));
    commitMv('moved, a breaks');
    const corrected = (r, note) => section([row(r)], '').replace('id: "test"', 'id: "b"').replace(`    asked_on: "${r.asked_on ?? '2026-12-01'}"\n`, (l) => `${l}    correction: "${note}"\n`);
    put(mv, 'status/b.md', corrected({ asked: 'A, fixed' }, 'typo'));
    commitMv('asked corrected');
    const latest = corrected({ asked: 'A, fixed', asked_on: '2026-12-02' }, 'a day later');
    put(mv, 'status/b.md', latest);
    commitMv('asked_on corrected');
    rmSync(join(work.dir, 'status'), { recursive: true, force: true });
    put(work.dir, 'status/keep.md', keep);
    put(work.dir, 'status/a.md', `${head('a')}items: []\n---\n`);
    put(work.dir, 'status/b.md', latest);
    const moved = run(work.dir, mv);
    assert.equal(moved.status, 0, `the moved row keeps its newest ask: the repair passes\n${moved.stdout}`);
    // 3. A draft commit that lost its closing --- names SB-005; a later commit drops it. The merge keeps the draft.
    const base = join(work.dir, 'base');
    put(base, 'status/keep.md', keep);
    put(base, 'status/test.md', one());
    gitBase(base)('sound');
    const clone = join(work.dir, 'clone');
    assert.equal(spawnSync('git', ['clone', '-q', base, clone]).status, 0);
    put(clone, 'status/test.md', section([row(), row({ id: 'SB-005', title: 'U' })], '').replace(/---\n$/, ''));
    git(clone, 'add', '-A'); git(clone, 'commit', '-q', '-m', 'draft, closing --- lost');
    put(clone, 'status/test.md', one());
    git(clone, 'add', '-A'); git(clone, 'commit', '-q', '-m', 'draft dropped');
    assert.match(run(clone, base).stdout, /a commit in this change has a board version that reaches SB-006/);
    // 4. A row a readable file of the base branch dropped stays retired, even if a broken file's last readable version
    // (or its damaged text) still names it.
    const drop = join(work.dir, 'drop');
    put(drop, 'status/keep.md', keep);
    put(drop, 'status/a.md', one().replace('id: "test"', 'id: "a"'));
    const commitDrop = gitBase(drop);
    commitDrop('sound');
    put(drop, 'status/a.md', one().replace('id: "test"', 'id: "a"').replace(/---\n$/, ''));
    put(drop, 'status/b.md', one().replace('id: "test"', 'id: "b"'));
    commitDrop('a breaks, the row now in b');
    put(drop, 'status/b.md', section([], '').replace('id: "test"', 'id: "b"').replace('items:\n\n', 'items: []\n'));
    commitDrop('b drops the row: retired');
    rmSync(join(work.dir, 'status'), { recursive: true, force: true });
    put(work.dir, 'status/keep.md', keep);
    put(work.dir, 'status/a.md', one().replace('id: "test"', 'id: "a"'));
    put(work.dir, 'status/b.md', section([], '').replace('id: "test"', 'id: "b"').replace('items:\n\n', 'items: []\n'));
    const revived = run(work.dir, drop);
    assert.equal(revived.status, 1, revived.stdout);
    assert.match(revived.stdout, /SB-001 is new in this change but below the base's next_id \(SB-002\)/);
    // 5. A broken base whose history has rows but never a readable next_id: rows alone never prove the watermark.
    const rowsOnly = join(work.dir, 'rowsonly');
    put(rowsOnly, 'status/test.md', one());
    const commitRows = gitBase(rowsOnly);
    commitRows('rows, no watermark');
    put(rowsOnly, 'status/test.md', one().replace(/---\n$/, ''));
    commitRows('broken');
    rmSync(join(work.dir, 'status'), { recursive: true, force: true });
    put(work.dir, 'status/test.md', section([row()], 'next_id: "SB-002"\n'));
    const guessed = run(work.dir, rowsOnly);
    assert.equal(guessed.status, 1, guessed.stdout);
    assert.match(guessed.stdout, /rows alone never prove the watermark/);
    // 6. A row moved from a.md to b.md in one readable commit is held, not dropped; b.md breaks later (a.md changes in
    // the same commit). Restoring b.md unchanged passes.
    const move = join(work.dir, 'move');
    const empty = (id) => section([], '').replace('id: "test"', `id: "${id}"`).replace('items:\n\n', 'items: []\n');
    put(move, 'status/keep.md', keep);
    put(move, 'status/a.md', one().replace('id: "test"', 'id: "a"'));
    put(move, 'status/b.md', empty('b'));
    const commitMove = gitBase(move);
    commitMove('sound');
    put(move, 'status/a.md', empty('a'));
    put(move, 'status/b.md', one().replace('id: "test"', 'id: "b"'));
    commitMove('row moved to b');
    put(move, 'status/a.md', empty('a').replace('title: "Test"', 'title: "Test 2"'));
    put(move, 'status/b.md', one().replace('id: "test"', 'id: "b"').replace(/---\n$/, ''));
    commitMove('b breaks, a retitled');
    rmSync(join(work.dir, 'status'), { recursive: true, force: true });
    put(work.dir, 'status/keep.md', keep);
    put(work.dir, 'status/a.md', empty('a').replace('title: "Test"', 'title: "Test 2"'));
    put(work.dir, 'status/b.md', one().replace('id: "test"', 'id: "b"'));
    const kept = run(work.dir, move);
    assert.equal(kept.status, 0, `a moved row is held: the repair passes\n${kept.stdout}`);
  } finally { work.done(); }
});

test('validate --base reads the base checkout and fails on a reused number', () => {
  const head = tempRoot(); const base = tempRoot();
  try {
    const commit = gitBase(base.dir);
    put(base.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-003"\n'));
    commit('base');
    put(head.dir, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-002' })], 'next_id: "SB-003"\n'));
    const cli = fileURLToPath(new URL('../tools/validate.mjs', import.meta.url));
    const r = spawnSync('node', [cli, '--root', head.dir, '--base', base.dir], { encoding: 'utf8' });
    assert.equal(r.status, 1);
    assert.match(r.stdout + r.stderr, /SB-002 is new in this change/);
    assert.equal(spawnSync('node', [cli, '--root', head.dir], { encoding: 'utf8' }).status, 0, 'without the base, one board alone passes');
  } finally { head.done(); base.done(); }
});

test('validate --base refuses a missing base and a base whose board fails its checks; a base without a board is fine', () => {
  const head = tempRoot(); const base = tempRoot();
  try {
    put(head.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-003"\n'));
    const cli = fileURLToPath(new URL('../tools/validate.mjs', import.meta.url));
    const run = (b) => spawnSync('node', [cli, '--root', head.dir, '--base', b], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '' } });
    const missing = run(join(base.dir, 'nowhere'));
    assert.equal(missing.status, 1);
    assert.match(missing.stdout + missing.stderr, /base checkout does not exist/);
    // No board and no history: a board that a broken change took away looks the same, so it is refused.
    const blind = run(base.dir);
    assert.equal(blind.status, 1);
    assert.match(blind.stdout, /history could not be read \(not a git checkout\)/);
    // A folder inside some other checkout is not a base checkout either: git must not read the parent's history.
    const outer = gitBase(base.dir);
    outer('outer');
    put(base.dir, 'inner/keep.txt', 'x');
    const nested = run(join(base.dir, 'inner'));
    assert.equal(nested.status, 1);
    assert.match(nested.stdout, /history could not be read \(not a git checkout\)/);
    rmSync(join(base.dir, 'inner'), { recursive: true, force: true });
    assert.equal(run(base.dir).status, 0, 'a base from before the board, with its history read, sets no limit');
    // A board that was there and was taken away entirely: its history still holds the numbers.
    put(base.dir, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-005' })], 'next_id: "SB-006"\n'));
    outer('board');
    rmSync(join(base.dir, 'status'), { recursive: true, force: true });
    outer('board removed');
    assert.match(run(base.dir).stdout, /went down from SB-006 to SB-003/, 'the removed board still sets the limit');
    // A base file that fails its checks is still counted (read as the history read reads it), and shown as a warning,
    // so the repair of a broken main goes through; only a file that cannot be read stops the comparison.
    put(base.dir, 'status/test.md', section([row({ id: 'SB-001', state: 'shipped' })], 'next_id: "SB-003"\n'));
    outer('schema-broken file');
    const broken = run(base.dir);
    assert.equal(broken.status, 1, 'next_id SB-003 is still below the SB-006 history holds');
    assert.match(broken.stdout, /warning base:status\/test\.md.*in the base: its rows and next_id are read from the file/);
    assert.match(broken.stdout, /went down from SB-006 to SB-003/);
    put(head.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-006"\n'));
    assert.equal(run(base.dir).status, 0, 'a repair at the bound passes');
    put(base.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-14"\n'));
    outer('next_id not of the SB-NNN form');
    const badNext = run(base.dir);
    assert.equal(badNext.status, 0, badNext.stdout);
    assert.match(badNext.stdout, /warning base:status\/test\.md/);
    put(base.dir, 'status/test.md', '---\nid: "test"\nnext_id: "SB-007"\nitems:\n  - id: "SB-001"\n    title: [unclosed\n---\n');
    outer('unparseable file');
    assert.match(run(base.dir).stdout, /went down from SB-007 to SB-006/, "an unparseable base file's next_id is read line by line");
    put(head.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-007"\n'));
    assert.equal(run(base.dir).status, 0, 'its row SB-001 is recovered, so keeping it is not a new row');
    symlinkSync(join(base.dir, 'nowhere.md'), join(base.dir, 'status', 'gone.md'));
    const gone = run(base.dir);
    assert.equal(gone.status, 1);
    assert.match(gone.stdout, /base:status\/gone\.md.*cannot be read \(ENOENT\), so row numbers could not be compared/);
  } finally { head.done(); base.done(); }
});

test('the published read names a branch only by its kind, and no diagnostic carries a commit id', async () => {
  const board = [{ items: [row({ prs: ['game#2', 'game#3'] })] }];
  const reply = (body, status = 200) => ({ ok: status === 200, status, json: async () => body });
  const merge = 'c'.repeat(40);
  const fetchImpl = async (url) => {
    const path = url.replace('https://api.github.com', '');
    if (path.includes('/pulls?')) return reply([
      { number: 2, state: 'closed', merged_at: '2026-12-10T00:00:00Z', merge_commit_sha: merge, base: { ref: 'text chosen upstream' } },
      { number: 3, state: 'open', base: { ref: 'universe-develop' }, head: { sha: 'abcdef1234' } }]);
    if (path.includes('/tags')) return reply([]);
    return reply({}, 500); // every compare fails
  };
  const out = await readTagged(board, { fetchImpl });
  assert.equal(out.prs['game#2'].target, 'side');
  assert.equal(out.prs['game#3'].target, 'integration');
  assert.ok(!('base' in out.prs['game#2']));
  assert.ok(!JSON.stringify(out).includes('text chosen upstream'), 'the raw branch name is not kept');
  assert.ok(!out.errors.join('\n').includes(merge), 'a failed ancestry read names no commit');
  assert.match(out.errors.join('\n'), /compare \(an ancestry check\)/);
  // A saved read from before (raw name, a commit id in a diagnostic) is cleaned the same way when published.
  const saved = { reader: READER, read_at: '2026-12-20T10:00Z', complete: false, calls: 1, errors: [`GitHub answered 500 for /repos/BAWES-Universe/workadventure-universe/compare/${merge}...universe-develop`], repos: {}, prs: { 'game#2': { state: 'merged', base: 'text chosen upstream', release: null }, 'game#3': { state: 'open', base: 'universe-develop' } } };
  const pub = scopeToBoard(saved, board);
  assert.equal(pub.prs['game#2'].target, 'side');
  assert.ok(!('base' in pub.prs['game#2']), 'an older read\'s raw name is not published');
  assert.ok(!JSON.stringify(pub).includes('text chosen upstream') && !JSON.stringify(pub).includes(merge));
  assert.equal(prBoardState(pub.prs['game#2'], 'game'), undefined, 'a side-branch merge with no ancestry read is never guessed');
});

test('a side branch that happens to be called "integration" or "production" is still a side branch', () => {
  assert.equal(baseKind('integration', 'game'), 'side');
  assert.equal(baseKind('production', 'orbit'), 'side');
  assert.equal(baseKind('universe-develop', 'game'), 'integration');
  const raw = { state: 'merged', base: 'integration', on_integration: false, release: null };
  assert.equal(prBoardState(raw, 'game'), undefined, 'in an older read the word is ambiguous: never merged, never guessed');
  assert.equal(prBoardState({ state: 'merged', target: 'side', on_integration: false, release: null }, 'game'), 'building');
  assert.equal(prBoardState({ state: 'merged', target: 'integration', release: null }, 'game'), 'merged');
  const pub = scopeToBoard({ reader: READER, read_at: '2026-12-20T10:00Z', complete: true, calls: 1, errors: [], repos: {}, prs: { 'game#1': raw } }, [{ items: [row({ prs: ['game#1'] })] }]);
  assert.equal(pub.prs['game#1'].target, 'unknown', 'an older read\'s kind word is not trusted either way');
  assert.equal(scopeToBoard({ ...pub, prs: { 'game#1': { ...raw, base: 'feature/x' } } }, [{ items: [row({ prs: ['game#1'] })] }]).prs['game#1'].target, 'side', 'any other raw name is mapped by comparison with the real branches');
});

test('an older read whose base holds a kind word is never guessed, and its proven release still counts', () => {
  const board = [{ items: [row({ prs: ['orbit#7', 'orbit#8'] })] }];
  // The reader at one point stored the kind in `base` under reader 3: 'production' may be that kind or a side branch.
  const saved = { reader: READER, read_at: '2026-12-20T17:00Z', complete: true, calls: 1, errors: [], repos: {}, prs: {
    'orbit#7': { state: 'merged', base: 'production', on_integration: false, release: null },
    'orbit#8': { state: 'merged', base: 'production', release: 'v0.5.8' } } };
  const pub = scopeToBoard(saved, board);
  assert.equal(pub.prs['orbit#7'].target, 'unknown');
  assert.equal(prBoardState(pub.prs['orbit#7'], 'orbit'), undefined, 'neither building nor merged: the written state stands');
  assert.equal(prBoardState(saved.prs['orbit#7'], 'orbit'), undefined, 'the same before publishing');
  assert.equal(prBoardState(pub.prs['orbit#8'], 'orbit'), 'released', 'a release proven by a production tag is kept');
  assert.equal(prBoardState({ state: 'merged', base: 'main', on_integration: true, release: null }, 'orbit'), 'merged', 'a real branch name is still read');
  // Git showing the merge on the integration branch settles it, whatever the branch it targeted.
  const proven = scopeToBoard({ ...saved, prs: { 'orbit#7': { ...saved.prs['orbit#7'], on_integration: true } } }, board);
  assert.equal(proven.prs['orbit#7'].target, 'unknown');
  assert.equal(prBoardState(proven.prs['orbit#7'], 'orbit'), 'merged', 'proven on develop: merged');
});

test('a merged PR whose target is not one of the three kinds is never called merged without proof', () => {
  for (const target of [null, 'elsewhere', 'unknown']) {
    assert.equal(prBoardState({ state: 'merged', target, release: null }, 'game'), undefined, `target ${target}: the written state stands`);
    assert.equal(prBoardState({ state: 'merged', target, on_integration: false, release: null }, 'game'), undefined);
    assert.equal(prBoardState({ state: 'merged', target, on_integration: true, release: null }, 'game'), 'merged', 'git shows it on the integration branch');
    assert.equal(prBoardState({ state: 'merged', target, release: 'v0.5.8' }, 'game'), 'released');
  }
  assert.equal(prBoardState({ state: 'merged', release: null }, 'game'), undefined, 'no target and no branch name');
});

test('a base with a broken watermark: warned, compared against the highest number it shows, and a repair goes through', () => {
  const head = tempRoot(); const base = tempRoot();
  try {
    const commit = gitBase(base.dir);
    const cli = fileURLToPath(new URL('../tools/validate.mjs', import.meta.url));
    const run = () => spawnSync('node', [cli, '--root', head.dir, '--base', base.dir], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '' } });
    put(head.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-004"\n'));
    // Two holders in the base: the first says SB-004, the second SB-009. Head's SB-004 would pass against the first.
    put(base.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-004"\n'));
    put(base.dir, 'status/other.md', section([], 'next_id: "SB-009"\n').replace(/^id: .*$/m, 'id: other'));
    commit('two holders');
    const two = run();
    assert.equal(two.status, 1);
    assert.match(two.stdout + two.stderr, /base:status\/(test|other)\.md.*only one section holds next_id.*compared against the highest number it shows/);
    assert.match(two.stdout + two.stderr, /went down from SB-009 to SB-004/);
    // The repair: one next_id at or above the highest number the base shows. Warned about the base, not failed.
    put(head.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-009"\n'));
    const repaired = run();
    assert.equal(repaired.status, 0, repaired.stdout + repaired.stderr);
    assert.match(repaired.stdout, /warning base:status\/(test|other)\.md.*only one section holds next_id/);
    // A base row at or above its own next_id was issued too: the limit is one past it.
    rmSync(join(base.dir, 'status/other.md'));
    put(base.dir, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-007' })], 'next_id: "SB-004"\n'));
    commit('row above next_id');
    put(head.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-004"\n'));
    const above = run();
    assert.equal(above.status, 1);
    assert.match(above.stdout + above.stderr, /base:status\/test\.md.*SB-007 is not below next_id/);
    // The history still holds the earlier SB-009, so the bound stays there.
    assert.match(above.stdout + above.stderr, /went down from SB-009 to SB-004/);
    put(head.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-009"\n'));
    assert.equal(run().status, 0, 'repaired at the highest number the history holds');
  } finally { head.done(); base.done(); }
});

test('a base whose next_id and highest rows were taken away: its history still holds every issued number', () => {
  const head = tempRoot(); const base = tempRoot();
  try {
    const commit = gitBase(base.dir);
    const cli = fileURLToPath(new URL('../tools/validate.mjs', import.meta.url));
    const run = () => spawnSync('node', [cli, '--root', head.dir, '--base', base.dir], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '' } });
    put(base.dir, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-007' })], 'next_id: "SB-008"\n'));
    commit('sound');
    // A broken change that landed anyway: SB-007 and next_id both gone. The board alone would say SB-002.
    put(base.dir, 'status/test.md', section([row({ id: 'SB-001' })], '') );
    commit('next_id removed');
    put(head.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-002"\n'));
    const low = run();
    assert.equal(low.status, 1, low.stdout);
    assert.match(low.stdout, /went down from SB-008 to SB-002/);
    put(head.dir, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-007' })], 'next_id: "SB-008"\n'));
    assert.match(run().stdout, /SB-007 is new in this change but below the base's next_id \(SB-008\)/, 'a retired number is never given out again');
    put(head.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-008"\n'));
    assert.equal(run().status, 0, 'the repair restores next_id from history');
    // Without the history (not a git checkout, or a shallow one) a broken base cannot be repaired blind.
    rmSync(join(base.dir, '.git'), { recursive: true, force: true });
    const blind = run();
    assert.equal(blind.status, 1);
    assert.match(blind.stdout, /history could not be read \(not a git checkout\), so the last issued row number is not known/);
  } finally { head.done(); base.done(); }
});

test('the issued bound read from every version of a board file: front matter only, as the loader reads it', () => {
  const file = (fm, body = '') => `---\nid: "test"\n${fm}\n---\n${body}`;
  assert.equal(issuedInFiles([file('next_id: "SB-010"\nitems:\n  - id: "SB-012"\n    title: "T"')]), 13, 'one past a row, the watermark itself');
  assert.equal(issuedInFiles([file('next_id: "SB-140" # next number\nitems:\n  - id: "SB-139" # row\n    title: "T"')]), 140, 'trailing YAML comments count the same');
  assert.equal(issuedInFiles([file('next_id: "SB-005"', '```yaml\nid: "SB-999"\nnext_id: "SB-998"\n```\n')]), 5, 'a Markdown example in the body never counts');
  assert.equal(issuedInFiles([file('next_id: "SB-005"\nitems:\n  - id: "SB-0100"\n  - id: "SB-14"')]), 5, 'only the form the schema allows');
  assert.equal(issuedInFiles([file('next_id: "SB-1001"\nitems:\n  - id: "SB-1000"')]), 1001, 'past SB-999 a number takes a fourth digit');
  assert.equal(issuedInFiles([file('next_id: "SB-007" # c\nitems: [unclosed\n  - id: "SB-009"')]), 10, 'a version that does not parse is read line by line inside its front matter');
  assert.equal(issuedInFiles(['no front matter\nid: "SB-050"']), 0);
  assert.equal(issuedInFiles([]), 0);
});

test('a version whose front matter does not parse: only real next_id and items[].id count, never text inside a value', () => {
  const file = (fm) => `---\nid: "test"\n${fm}\n---\n`;
  const broken = (fm) => {
    assert.throws(() => parseFrontMatter(file(fm)), undefined, `the case must not parse, so the line read is what runs:\n${fm}`);
    return issuedInFiles([file(fm)]);
  };
  assert.equal(broken('next_id: "SB-010"\nintro: |\n  id: "SB-999"\nitems: [unclosed'), 10, 'a key-shaped line inside a | text block is text');
  assert.equal(broken('intro: >-\n  next_id: "SB-990"\n\n  id: "SB-991"\nnext_id: "SB-004"\nitems: [unclosed'), 4, 'a > text block ends at the next top-level key, which counts again');
  assert.equal(broken('items:\n  - id: "SB-003"\n    notes: |-\n      id: "SB-900"\n      - id: "SB-901"\n  - id: "SB-005"\nbad: [unclosed'), 6, 'a text block inside an entry is skipped, the next entry counts');
  assert.equal(broken('intro: "starts here\n  id: SB-950\n  ends here"\nnext_id: "SB-004"\nbad: [unclosed'), 4, 'a quoted value running over lines is text');
  assert.equal(broken("intro: 'it''s\n  next_id: SB-951'\nnext_id: \"SB-002\"\nbad: [unclosed"), 2, "a single-quoted value with '' inside runs on too");
  assert.equal(broken('items:\n  - id: "SB-002"\n    prs:\n      - id: "SB-960"\n    more:\n      id: "SB-961"\nnext_id: "SB-003"\nbad: [unclosed'), 3, 'ids of nested lists and maps are not rows');
  assert.equal(broken('other:\n  id: "SB-970"\n  next_id: "SB-971"\n  - id: "SB-972"\nnext_id: "SB-002"\nbad: [unclosed'), 2, 'keys under another top-level key are not the board\'s');
  assert.equal(broken('items:\n  - title: "T"\n    id: "SB-020"\n  -   id: "SB-021"\nbad: [unclosed'), 22, 'an id at the entry field column counts, however wide the dash');
  assert.equal(broken('items:\n- id: "SB-030"\n  title: "T"\nbad: [unclosed'), 31, 'entries may sit at the column of items itself');
  assert.equal(broken('next_id: "SB-010"\nitems:\n  -\n    notes:\n      - id: "SB-999"\nbad: [unclosed'), 10, 'a bare entry dash: an id in a list nested in the entry is not a row');
  const indented = '---\n  id: test\n  next_id: "SB-140"\n  items:\n    - id: "SB-139"\n      notes: |\n        id: "SB-990"\n  bad: [unclosed\n---\n';
  assert.throws(() => parseFrontMatter(indented));
  assert.equal(issuedInFiles([indented]), 140, 'an indented root mapping (the loader accepts one) is read at its own column');
  assert.equal(broken('next_id: "SB-010"\nitems:\n  - {id: "SB-050", notes: {id: "SB-990"}}\nbad: [unclosed'), 51, 'a flow-style entry counts its own id, not a nested one');
  assert.equal(broken('next_id: SB-051\nitems:\n  - {title: "x\\", id: SB-999, tail: \\"x", id: SB-050}\nbad: [unclosed'), 51, 'an escaped quote inside a flow string keeps the text inside the string');
  assert.equal(broken('"next_id": SB-140\n"items":\n  - id: SB-139\nbad: [unclosed'), 140, 'quoted keys are read as the loader reads them');
  assert.equal(broken('next_id: "SB-140\nitems:\n  - id: SB-139\n    title: "T\n  - id: SB-150\nbad: [unclosed'), 151, 'an unterminated quote ends at the next key at or left of its own: the rows after it count');
  assert.equal(broken('intro: "starts\n  id: SB-950\n  next_id: SB-951\n  ends"\nnext_id: SB-004\nbad: [unclosed'), 4, 'a quote running over lines indented past its key is still text');
  assert.equal(broken("'next_id': SB-010\nitems:\n  - 'id': SB-141\n  - {\"id\": SB-142}\n  - \"title: x\"\nbad: [unclosed"), 143, 'single- and double-quoted id keys count; a quoted plain string is no key');
  assert.equal(broken('next_id: "SB-010"\nitems: [{id: "SB-060"}, {title: "x, y", id: SB-061}, "SB-995"]\nbad: [unclosed'), 62, 'a one-line flow list of entries counts each entry id, never a plain string');
  assert.equal(broken('next_id: "SB-010"\nitems: [{- id: SB-999, id: SB-009}]\nbad: [unclosed'), 10, 'a list dash inside a flow map is not an id key');
  assert.equal(issuedInFiles(['---\nnext_id: "SB-004"\nitems:\n  - id: "SB-007"\n    title: "T"\n']), 8, 'a front matter that lost its closing --- is read to the end of the file');
  assert.equal(issuedInFiles(['---\nnext_id: "SB-004"\nitems:\n  - id: "\\u0053B-007"\n    title: "T"\n']), 8, 'a quoted value is decoded as the loader decodes it');
  assert.equal(issuedInFiles(['---\n"next\\u005fid": "SB-004"\nitems:\n  - "\\u0069d": SB-009\n']), 10, 'and so is a quoted key');
  assert.equal(issuedInFiles([file('next_id: "SB-999999"\nitems:\n  - id: "SB-1000000"')]), 999999, 'six digits at most, so every number compares exactly');
  assert.equal(issuedInFiles(['no front matter\n---\nnext_id: "SB-050"\n']), 0, 'only an opening --- on the first line starts a front matter');
  assert.equal(broken('next_id: "SB-010"\nitems:\n  - {- id: SB-999}\nbad: [unclosed'), 10, 'nor in a flow-style entry');
  assert.equal(issuedInFiles([indented.replace('  next_id: "SB-140"', '  next_id: "SB-140"\n  other:\n    next_id: "SB-995"')]), 140, 'a next_id under another root key is still not counted');
  assert.equal(broken('next_id: "SB-010"\nitems:\n  -\n    - id: "SB-998"\nbad: [unclosed'), 10, 'a bare dash whose entry is a list holds no row');
  assert.equal(broken('items:\n  - # first\n    title: "T"\n    id: "SB-040"\n    more:\n      id: "SB-997"\n  -\n    id: "SB-041"\nbad: [unclosed'), 42, 'ids of entries opened by a bare dash count at the entry field column');
});

test('history across merges: a number made only in a merge, or hidden by history simplification, still counts', () => {
  const base = tempRoot(); const head = tempRoot();
  try {
    const dir = base.dir;
    const git = (...a) => { const r = spawnSync('git', ['-C', dir, '-c', 'user.name=t', '-c', 'user.email=t@example.invalid', '-c', 'commit.gpgsign=false', ...a], { encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); return r; };
    git('init', '-q', '-b', 'main');
    put(dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-002"\n'));
    git('add', '-A'); git('commit', '-q', '-m', 'start');
    git('checkout', '-q', '-b', 'side');
    put(dir, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-002' })], 'next_id: "SB-003"\n'));
    git('add', '-A'); git('commit', '-q', '-m', 'side adds SB-002');
    git('checkout', '-q', 'main');
    put(dir, 'notes.txt', 'x');
    git('add', '-A'); git('commit', '-q', '-m', 'main moves on');
    // The merge resolves status/ to a version neither parent had: SB-009 allocated only in the merge.
    git('merge', '-q', '--no-commit', '--no-ff', 'side');
    put(dir, 'status/test.md', section([row({ id: 'SB-001' }), row({ id: 'SB-002' }), row({ id: 'SB-009' })], 'next_id: "SB-010"\n'));
    git('add', '-A'); git('commit', '-q', '-m', 'merge with SB-009');
    // Then the board is taken away on main.
    rmSync(join(dir, 'status'), { recursive: true, force: true });
    git('add', '-A'); git('commit', '-q', '-m', 'board removed');
    const cli = fileURLToPath(new URL('../tools/validate.mjs', import.meta.url));
    put(head.dir, 'status/test.md', section([row({ id: 'SB-001' })], 'next_id: "SB-003"\n'));
    const r = spawnSync('node', [cli, '--root', head.dir, '--base', dir], { encoding: 'utf8', env: { ...process.env, GITHUB_ACTIONS: '' } });
    assert.equal(r.status, 1, r.stdout);
    assert.match(r.stdout, /went down from SB-010 to SB-003/);
  } finally { base.done(); head.done(); }
});
