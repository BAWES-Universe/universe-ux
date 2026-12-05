import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  BREAKPOINT, CROSSING, COPY, LANGS, LAYOUT_IDS, TARGET, BRICKS, GOALS, COMPARISONS, GAPS, DRAFT_MAX, initialState, reduce, view, screen, checks, twoColumn, clampWidth, parseCompare, feedbackDraft, VERDICTS,
} from '../site/compare-lib.mjs';
import { parseHash, buildHash, leakWarnings, issueUrl, issueUrlFits, draftAsText } from '../site/lib.mjs';

const run = (s, ...acts) => acts.reduce((x, a) => reduce(x, a), s);
const kinds = (v) => v.panes.map((p) => p.kind);

test('the breakpoint is 670: 669 is one column, 670 and 671 are two, and One column never splits', () => {
  assert.equal(twoColumn('list-detail', 669), false);
  assert.equal(twoColumn('list-detail', 670), true);
  assert.equal(twoColumn('list-detail', 671), true);
  assert.equal(twoColumn('today', 669), false);
  assert.equal(twoColumn('today', 670), true);
  for (const w of [320, 669, 670, 671, 1200]) assert.equal(twoColumn('one-column', w), false);
  assert.deepEqual(CROSSING, [BREAKPOINT - 1, BREAKPOINT, BREAKPOINT + 1]);
});

test('with nothing open, the empty-chat message shows only in Chats in the proposals, and Today still shows it beside Bricks (the defect)', () => {
  let s = initialState('none');
  assert.equal(s.chat, null); assert.equal(s.call, false); assert.equal(s.draft, '');
  s = run(s, { type: 'tab', tab: 'bricks' });
  assert.deepEqual(kinds(view(s, 'today', 900)), ['bricks', 'placeholder'], 'Today: the defect F1');
  assert.deepEqual(kinds(view(s, 'list-detail', 900)), ['bricks', 'hint'], 'List with detail: a quiet hint, nothing opened by itself');
  assert.equal(view(s, 'one-column', 900).columns, 1);
  assert.deepEqual(kinds(view(s, 'one-column', 900)), ['bricks']);
  const goals = run(s, { type: 'tab', tab: 'goals' });
  assert.deepEqual(kinds(view(goals, 'list-detail', 900)), ['goals', 'hint']);
  const chats = run(s, { type: 'tab', tab: 'chats' });
  assert.deepEqual(kinds(view(chats, 'list-detail', 900)), ['chats', 'placeholder'], 'the message belongs to the chat list');
  assert.equal(view(chats, 'list-detail', 900).panes[1].source, 'sim');
  assert.equal(view(s, 'today', 900).panes[1].source, 'code', 'only this one is confirmed in the game code');
});

test('Today with a chat open is marked as assumed, never as a fact', () => {
  const s = run(initialState('chat'), { type: 'tab', tab: 'bricks' });
  assert.deepEqual(kinds(view(s, 'today', 900)), ['bricks', 'assumed-chat']);
  assert.ok(!kinds(view(s, 'list-detail', 900)).includes('assumed-chat'));
  assert.match(COPY.en.assumedTitle, /not captured/i);
  assert.ok(GAPS.some((g) => /Today shows when a chat is open/.test(g)));
});

test('the review journey: wrong Brick counts, the right goal is reached, Back returns to the chat with the exact draft', () => {
  let s = initialState('chat');
  const draft = s.draft;
  assert.ok(draft.length > 0 && s.call && s.chat === 'c1');
  s = run(s, { type: 'tab', tab: 'bricks' }, { type: 'brickGoals', id: 'b2' });
  assert.equal(s.wrong, 1);
  s = run(s, { type: 'goal', id: 'g3' });
  assert.equal(s.wrong, 2); assert.equal(s.reached, false, 'the similarly named goal of the old Brick is the wrong one');
  s = run(s, { type: 'brickGoals', id: TARGET.brick }, { type: 'goal', id: TARGET.goal });
  assert.equal(s.reached, true);
  assert.equal(s.wrong, 2);
  for (const w of [669, 670, 671]) s = run(s, { type: 'width', width: w });
  assert.equal(checks(s).find((c) => c.id === 'resize').status, 'done');
  assert.equal(checks(s).find((c) => c.id === 'back').status, 'todo');
  while (s.stack.length) s = run(s, { type: 'back' });
  assert.deepEqual(screen(s), { kind: 'chat', chat: 'c1' });
  assert.equal(s.draft, draft);
  assert.equal(s.call, true);
  const done = checks(s);
  assert.deepEqual(done.filter((c) => c.basis === 'measured').map((c) => c.status), ['done', 'done', 'done']);
  assert.ok(done.filter((c) => c.basis === 'by the sample').every((c) => c.status === 'kept'));
  assert.equal(reduce(s, { type: 'back' }), s, 'Back with nothing to go back to changes nothing');
});

test('changing the width never changes what is picked, in any layout', () => {
  let s = run(initialState('chat'), { type: 'tab', tab: 'bricks' }, { type: 'brickGoals', id: 'b1' }, { type: 'goal', id: 'g1' });
  const before = screen(s);
  for (const w of [320, 669, 670, 671, 1200]) {
    s = run(s, { type: 'width', width: w });
    assert.deepEqual(screen(s), before);
    for (const l of LAYOUT_IDS) {
      const v = view(s, l, w);
      assert.ok(v.panes.some((p) => p.goal === 'g1' || p.kind === 'goal'), `${l} at ${w} still shows the picked goal`);
    }
  }
  assert.equal(s.draft, COPY.en.draft);
});

test('a two-column view of a picked goal shows the list on the left and the goal on the right', () => {
  const s = run(initialState('chat'), { type: 'tab', tab: 'bricks' }, { type: 'brickGoals', id: 'b1' }, { type: 'goal', id: 'g1' });
  assert.deepEqual(kinds(view(s, 'list-detail', 670)), ['bricks', 'goal']);
  assert.deepEqual(kinds(view(s, 'list-detail', 669)), ['goal']);
  assert.deepEqual(kinds(view(s, 'one-column', 1200)), ['goal']);
});

test('the saved Goals link, reset and typing a draft', () => {
  let s = run(initialState('chat'), { type: 'savedLink' });
  assert.equal(s.reached, true); assert.deepEqual(screen(s), { kind: 'goal', goal: TARGET.goal });
  s = run(s, { type: 'back' });
  assert.deepEqual(screen(s), { kind: 'chat', chat: 'c1' }, 'Back from the saved link goes to where you were');
  s = run(s, { type: 'draft', text: 'changed' });
  assert.equal(s.draft, 'changed'); assert.equal(checks(s).find((c) => c.id === 'draft').status, 'changed');
  s = run(s, { type: 'reset' });
  assert.equal(s.draft, COPY.en.draft); assert.equal(s.taps, 0);
  assert.equal(run(initialState('none'), { type: 'draft', text: 'x' }).draft, '', 'no chat, no draft');
  assert.equal(checks(initialState('none')).some((c) => c.id === 'draft'), false);
});

test('bad actions and bad input change nothing, and widths are kept in range', () => {
  const s = initialState('chat');
  for (const a of [{ type: 'tab', tab: 'nope' }, { type: 'brick', id: 'zz' }, { type: 'goal', id: 'zz' }, { type: 'chat', id: 'zz' }, { type: 'nonsense' }]) assert.equal(reduce(s, a), s);
  assert.equal(clampWidth(5), 320); assert.equal(clampWidth(99999), 1200); assert.equal(clampWidth('abc'), 320); assert.equal(clampWidth(670.4), 670);
  assert.deepEqual(parseCompare({}), { layout: 'all', lang: 'en', start: 'chat', w: null });
  assert.deepEqual(parseCompare({ layout: 'zz', lang: 'xx', start: 'q', w: '9000' }), { layout: 'all', lang: 'en', start: 'chat', w: 1200 });
  assert.equal(initialState('zz', 'xx').lang, 'en');
});

test('Arabic has every string English has, reads right to left, and keeps the two similar Brick names', () => {
  const walk = (a, b, path = '') => { assert.deepEqual(Object.keys(a).sort(), Object.keys(b).sort(), `keys differ at ${path || 'root'}`); for (const k of Object.keys(a)) if (a[k] && typeof a[k] === 'object') walk(a[k], b[k], `${path}.${k}`); };
  walk(COPY.en, COPY.ar);
  assert.equal(COPY.ar.dir, 'rtl'); assert.equal(COPY.en.dir, 'ltr');
  assert.equal(COPY.ar.bricks.b1, 'Sage Helper'); assert.notEqual(COPY.ar.bricks.b1, COPY.ar.bricks.b2);
  assert.ok(BRICKS.every((b) => b.goals.every((g) => GOALS[g].brick === b.id)));
  for (const l of LANGS) assert.equal(COPY[l].goals.g1.length > 0 && COPY[l].goals.g1 === COPY[l].goals.g3, true, 'the old Brick has a goal with the same name');
});

test('the feedback text is public-safe, says where it came from, and fits one GitHub link', () => {
  let s = initialState('chat');
  s = run(s, { type: 'tab', tab: 'bricks' }, { type: 'brickGoals', id: 'b1' }, { type: 'goal', id: 'g1' });
  const d = feedbackDraft({ layout: 'list-detail', width: 670, lang: 'ar', start: 'chat', s, verdict: VERDICTS[1], text: 'I looked for the draft.' });
  assert.equal(d.template, 'proposal.yml');
  assert.match(d.title, /^\[Proposal\] Q-20 comparison: This was confusing$/);
  for (const part of ['Q-20 comparison page (sample data, simulated)', 'layout: List with detail', 'panel width: 670 px', 'language: العربية', 'screen: goal', 'taps: 3, wrong turns: 0']) assert.ok(d.where.includes(part), part);
  assert.deepEqual(leakWarnings(draftAsText(d)), []);
  assert.ok(issueUrlFits(d));
  assert.match(issueUrl(d), /^https:\/\/github\.com\/BAWES-Universe\/universe-ux\/issues\/new\?/);
  assert.equal(feedbackDraft({ layout: 'all', width: 400, lang: 'en', start: 'none', s: initialState('none'), verdict: VERDICTS[0], text: '' }).where.includes('all three side by side'), true);
});

test('the page has its own address, and queue items can point at it', () => {
  assert.deepEqual(parseHash('#/compare/Q-20?layout=list-detail&w=670'), { route: 'compare', id: 'Q-20', query: { layout: 'list-detail', w: '670' } });
  assert.equal(parseHash(buildHash('compare', { id: 'Q-20', query: { w: 669 } })).id, 'Q-20');
  assert.equal(buildHash('compare', { id: 'Q-20' }), '#/compare/Q-20');
  assert.equal(parseHash('#/compare').id, null);
  assert.ok(COMPARISONS['Q-20']);
});

test('the page code keeps the safe-by-construction rules: no inline style, no HTML from text, only the page and the library', () => {
  const code = readFileSync(new URL('../site/compare.js', import.meta.url), 'utf8');
  assert.doesNotMatch(code, /\binnerHTML\b|\binsertAdjacentHTML\b|\beval\(|new Function\(|document\.write|setAttribute\('style'|\bstyle:\s|\bfetch\(/);
  const imports = [...code.matchAll(/from '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(imports, ['./compare-lib.mjs']);
});

test('names that exist on every object (constructor, __proto__, toString) are not mistaken for languages, goals or comparisons', () => {
  for (const bad of ['constructor', '__proto__', 'toString', 'hasOwnProperty']) {
    assert.equal(parseCompare({ lang: bad }).lang, 'en');
    assert.equal(initialState('chat', bad).lang, 'en');
    const s = initialState('none', 'en');
    assert.equal(reduce(s, { type: 'goal', id: bad }), s);
    const d = feedbackDraft({ id: bad, layout: 'all', width: 480, lang: bad, start: 'chat', s, verdict: VERDICTS[0], text: 'x' });
    assert.equal(d.area, '');
    assert.match(d.where, /language: English/);
  }
});

test('one column: the Chats tab opens the Chats list, the other chat is reachable, Back returns to the chat with the draft and call', () => {
  let s = initialState('chat', 'en');
  assert.equal(screen(s).kind, 'chat');
  s = reduce(s, { type: 'tab', tab: 'chats' });
  assert.equal(screen(s).kind, 'chats');
  assert.equal(view(s, 'one-column', 400).panes[0].kind, 'chats');
  s = reduce(s, { type: 'chat', id: 'c2' });
  assert.equal(screen(s).chat, 'c2');
  s = reduce(reduce(s, { type: 'back' }), { type: 'back' });
  assert.equal(screen(s).kind, 'chat');
  assert.equal(screen(s).chat, 'c1');
  assert.equal(s.draft, COPY.en.draft);
  assert.equal(s.call, true);
  // two columns still show the chat beside the list
  const two = view(reduce(initialState('chat', 'en'), { type: 'tab', tab: 'chats' }), 'list-detail', 900);
  assert.equal(two.panes[1].kind, 'chat');
});

test('the Back check needs a real Back: saved link then the Chats tab does not tick it', () => {
  let s = initialState('chat', 'en');
  s = reduce(s, { type: 'savedLink' });
  s = reduce(s, { type: 'tab', tab: 'chats' });
  s = reduce(s, { type: 'chat', id: 'c1' });
  assert.equal(checks(s).find((c) => c.id === 'back').status, 'todo');
  // ...and a Back that really lands in the chat does
  let t = initialState('chat', 'en');
  t = reduce(t, { type: 'savedLink' });
  t = reduce(t, { type: 'back' });
  assert.equal(checks(t).find((c) => c.id === 'back').status, 'done');
});

test('a draft longer than the limit is cut at the same length the box allows', () => {
  const long = 'x'.repeat(DRAFT_MAX + 25);
  const s = reduce(initialState('chat', 'en'), { type: 'draft', text: long });
  assert.equal(s.draft.length, DRAFT_MAX);
  const src = readFileSync(new URL('../site/compare.js', import.meta.url), 'utf8');
  assert.match(src, /maxlength: String\(DRAFT_MAX\)/);
});

test('the Back check is not ticked by a Back that starts and ends at the start (repeated Chats taps)', () => {
  let s = initialState('none', 'en');
  s = reduce(s, { type: 'savedLink' });
  s = reduce(reduce(s, { type: 'tab', tab: 'chats' }), { type: 'tab', tab: 'chats' });
  s = reduce(s, { type: 'back' });
  assert.equal(screen(s).kind, 'chats');
  assert.equal(checks(s).find((c) => c.id === 'back').status, 'todo');
  // two more Backs reach the goal and then the start: that is a real return
  s = reduce(reduce(s, { type: 'back' }), { type: 'back' });
  assert.equal(checks(s).find((c) => c.id === 'back').status, 'done');
});
