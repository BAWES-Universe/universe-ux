// The Q-20 comparison page, with no page in it, so it can be tested in Node. compare.js does the drawing.
// Everything here is made-up sample data. Nothing is read from, or sent to, the real product.

/** Assumed from the review: the chat panel goes to two columns at 670 px. Not verified in a running panel. */
export const BREAKPOINT = 670;
export const WIDTH_MIN = 320;
export const WIDTH_MAX = 1200;
export const PRESET_WIDTHS = [360, 480, 669, 670, 671, 900, 1200];
export const CROSSING = [669, 670, 671];

/** Queue items that have a comparison page. */
export const COMPARISONS = { 'Q-20': { title: 'Wide window on Bricks and Goals', area: 'D. Bricks' } };

export const LAYOUTS = [
  { id: 'today', label: 'Today', basis: 'Partly captured', basisNote: 'The empty-chat message beside Bricks and Goals is confirmed in the game code. What Today does when a chat is already open is not captured: that part is assumed.' },
  { id: 'list-detail', label: 'List with detail', basis: 'Simulated proposal', basisNote: 'The list stays on the left. What you pick opens on the right. Nothing private opens by itself. On a narrow panel it becomes one column.' },
  { id: 'one-column', label: 'One column', basis: 'Simulated proposal', basisNote: 'One column at every width. Picking something opens it in place of the list, and Back returns.' },
];
export const LAYOUT_IDS = LAYOUTS.map((l) => l.id);

export const BRICKS = [{ id: 'b1', goals: ['g1', 'g2'] }, { id: 'b2', goals: ['g3', 'g4'] }, { id: 'b3', goals: ['g5'] }];
export const GOALS = { g1: { brick: 'b1', status: 'active' }, g2: { brick: 'b1', status: 'active' }, g3: { brick: 'b2', status: 'paused' }, g4: { brick: 'b2', status: 'active' }, g5: { brick: 'b3', status: 'active' } };
export const CHATS = ['c1', 'c2'];
/** Two Bricks have almost the same name and a goal with the same name, so the wrong one is easy to open. */
export const TARGET = { brick: 'b1', goal: 'g1' };

export const COPY = {
  en: {
    dir: 'ltr', name: 'English',
    tabs: { chats: 'Chats', bricks: 'Bricks', goals: 'Goals' }, back: 'Back', message: 'Message', send: 'Send', draftBadge: 'Draft', goalsShortcut: 'Goals', openGoals: 'Open goals',
    call: 'In call · connected', brickOf: 'Brick', active: 'Active', paused: 'Paused', goal: 'Goal',
    placeholderTitle: 'Open a conversation', placeholderText: 'Nothing to display yet. Start a chat or approach someone to see your messages appear here.',
    hint: { bricks: 'Pick a Brick to see it here.', goals: 'Pick a goal to see it here.' },
    assumedTitle: 'Assumed, not captured', assumedText: 'Nobody has captured what Today shows here when a chat is open and a Brick or goal is picked. This keeps the chat on the right, to keep going.',
    draft: 'Can we move the picnic to Sunday, if',
    bricks: { b1: 'Sage Helper', b2: 'Sage Helper (old)', b3: 'Pixel Scribe' },
    goals: { g1: 'Book the venue', g2: 'Send the invitations', g3: 'Book the venue', g4: 'Archive old notes', g5: 'Draw the logo' },
    chats: { c1: 'Picnic crew', c2: 'Studio notes' },
    messages: { c1: [['Ana', 'Sunday could work.'], ['Ben', 'I will check the park.']], c2: [['Ana', 'Notes are in the shared folder.']] },
    brickLine: 'Sample Brick. Works on goals you give it.',
  },
  ar: {
    dir: 'rtl', name: 'العربية',
    tabs: { chats: 'المحادثات', bricks: 'Bricks', goals: 'الأهداف' }, back: 'رجوع', message: 'رسالة', send: 'إرسال', draftBadge: 'مسودة', goalsShortcut: 'الأهداف', openGoals: 'فتح الأهداف',
    call: 'في مكالمة · متصل', brickOf: 'Brick', active: 'نشط', paused: 'متوقف مؤقتًا', goal: 'هدف',
    placeholderTitle: 'افتح محادثة', placeholderText: 'لا شيء لعرضه بعد. ابدأ محادثة أو اقترب من شخص لتظهر رسائلك هنا.',
    hint: { bricks: 'اختر Brick لعرضه هنا.', goals: 'اختر هدفًا لعرضه هنا.' },
    assumedTitle: 'افتراض، لم يُلتقط', assumedText: 'لم يلتقط أحد ما يعرضه الوضع الحالي هنا عند فتح محادثة واختيار Brick أو هدف. هنا تبقى المحادثة على الجانب للمتابعة.',
    draft: 'هل ننقل النزهة إلى الأحد، إذا',
    bricks: { b1: 'Sage Helper', b2: 'Sage Helper (old)', b3: 'Pixel Scribe' },
    goals: { g1: 'احجز المكان', g2: 'أرسل الدعوات', g3: 'احجز المكان', g4: 'أرشفة الملاحظات القديمة', g5: 'ارسم الشعار' },
    chats: { c1: 'أصدقاء النزهة', c2: 'ملاحظات الاستوديو' },
    messages: { c1: [['Ana', 'الأحد مناسب.'], ['Ben', 'سأتحقق من الحديقة.']], c2: [['Ana', 'الملاحظات في المجلد المشترك.']] },
    brickLine: 'Brick تجريبي. يعمل على الأهداف التي تعطيه.',
  },
};
export const LANGS = ['en', 'ar'];
export const DRAFT_MAX = 500;
export const STARTS = [{ id: 'chat', label: 'Chat open, with a draft and a call' }, { id: 'none', label: 'Nothing open' }];

export const clampWidth = (w) => Math.min(WIDTH_MAX, Math.max(WIDTH_MIN, Math.round(Number(w) || 0) || WIDTH_MIN));
export const twoColumn = (layout, width) => layout !== 'one-column' && width >= BREAKPOINT;

export function initialState(start = 'chat', lang = 'en') {
  const s = STARTS.some((x) => x.id === start) ? start : 'chat';
  const l = Object.hasOwn(COPY, lang) ? lang : 'en';
  const open = s === 'chat';
  return { start: s, lang: l, tab: 'chats', chat: open ? 'c1' : null, list: !open, brick: null, brickGoals: false, goal: null, stack: [], draft: open ? COPY[l].draft : '', call: open, widths: [], taps: 0, wrong: 0, reached: false, returned: false };
}

const snap = (s) => ({ tab: s.tab, chat: s.chat, list: s.list, brick: s.brick, brickGoals: s.brickGoals, goal: s.goal });
const go = (s, patch, extra = {}) => ({ ...s, ...patch, stack: [...s.stack, snap(s)], taps: s.taps + 1, ...extra });

/** Is the person where the journey started (the chat, or the Chats list when nothing was open)? */
const isHome = (s) => { const here = screen(s); return s.start === 'chat' ? here.kind === 'chat' && here.chat === 'c1' : here.kind === 'chats'; };

/** One tap or change. Returns a new state; the old one is never changed. */
export function reduce(s, a) {
  switch (a.type) {
    case 'tab': return ['chats', 'bricks', 'goals'].includes(a.tab) ? go(s, { tab: a.tab, ...(a.tab === 'chats' ? { list: true } : {}), brick: null, brickGoals: false, goal: null }) : s;
    case 'chat': return CHATS.includes(a.id) ? go(s, { tab: 'chats', chat: a.id, list: false, brick: null, brickGoals: false, goal: null }) : s;
    case 'brick': return BRICKS.some((b) => b.id === a.id) ? go(s, { tab: 'bricks', brick: a.id, brickGoals: false, goal: null }, { wrong: s.wrong + (a.id === TARGET.brick ? 0 : 1) }) : s;
    case 'brickGoals': return BRICKS.some((b) => b.id === a.id) ? go(s, { tab: 'bricks', brick: a.id, brickGoals: true, goal: null }, { wrong: s.wrong + (a.id === TARGET.brick ? 0 : 1) }) : s;
    case 'goal': {
      if (!Object.hasOwn(GOALS, a.id)) return s;
      const patch = s.tab === 'bricks' ? { goal: a.id, brick: GOALS[a.id].brick, brickGoals: true } : { tab: 'goals', goal: a.id, brick: null, brickGoals: false };
      return go(s, patch, { wrong: s.wrong + (a.id === TARGET.goal ? 0 : 1), reached: s.reached || a.id === TARGET.goal });
    }
    case 'savedLink': return go(s, { tab: 'goals', goal: TARGET.goal, brick: null, brickGoals: false }, { reached: true });
    case 'back': {
      if (!s.stack.length) return s;
      const prev = s.stack[s.stack.length - 1];
      const next = { ...s, ...prev, stack: s.stack.slice(0, -1), taps: s.taps + 1 };
      return { ...next, returned: s.returned || (s.reached && !isHome(s) && isHome(next)) };
    }
    case 'width': { const w = clampWidth(a.width); return s.widths.includes(w) ? s : { ...s, widths: [...s.widths, w] }; }
    case 'draft': return s.chat ? { ...s, draft: String(a.text ?? '').slice(0, DRAFT_MAX) } : s;
    case 'reset': return initialState(s.start, s.lang);
    default: return s;
  }
}

/** The one place the person has reached, whatever the layout. */
export function screen(s) {
  if (s.tab === 'chats') return { kind: s.chat && !s.list ? 'chat' : 'chats', chat: s.chat };
  if (s.tab === 'bricks') return s.goal ? { kind: 'goal', goal: s.goal, brick: s.brick } : s.brickGoals ? { kind: 'brick-goals', brick: s.brick } : s.brick ? { kind: 'brick', brick: s.brick } : { kind: 'bricks' };
  return s.goal ? { kind: 'goal', goal: s.goal } : { kind: 'goals' };
}

/** What each layout draws at this width: one pane, or a list and a detail pane. Pure description, no DOM. */
export function view(s, layout, width) {
  const sc = screen(s);
  if (!twoColumn(layout, width)) return { columns: 1, panes: [sc] };
  const list = { kind: s.tab === 'chats' ? 'chats' : s.tab, selected: { chat: s.chat, brick: s.brick, goal: s.goal } };
  if (s.tab === 'chats') return { columns: 2, panes: [list, s.chat ? { kind: 'chat', chat: s.chat } : { kind: 'placeholder', source: layout === 'today' ? 'code' : 'sim' }] };
  if (layout === 'today') return { columns: 2, panes: [sc, s.chat ? { kind: 'assumed-chat', chat: s.chat } : { kind: 'placeholder', source: 'code' }] };
  return { columns: 2, panes: [list, s.goal ? { kind: 'goal', goal: s.goal, brick: s.brick } : s.brickGoals ? { kind: 'brick-goals', brick: s.brick } : s.brick ? { kind: 'brick', brick: s.brick } : { kind: 'hint', tab: s.tab }] };
}

/** The review's checks. `basis` says how much to trust a tick: measured from what the person did, kept by the sample itself, or not simulated. */
export function checks(s) {
  const crossed = CROSSING.filter((w) => s.widths.includes(w));
  const done = (ok) => (ok ? 'done' : 'todo');
  return [
    { id: 'goal', text: 'Reached the right goal: “Book the venue” of Sage Helper, not Sage Helper (old)', status: done(s.reached), basis: 'measured', note: s.wrong ? `${s.wrong} wrong turn${s.wrong === 1 ? '' : 's'} so far` : 'No wrong turns so far' },
    { id: 'resize', text: 'Resized across 669, 670 and 671 px', status: done(crossed.length === 3), basis: 'measured', note: crossed.length === 3 ? '' : `still to visit: ${CROSSING.filter((w) => !crossed.includes(w)).join(', ')}` },
    { id: 'back', text: s.start === 'chat' ? 'Back until you are in the chat again' : 'Back until you are at the Chats list again', status: done(s.returned), basis: 'measured', note: '' },
    { id: 'selection', text: 'The picked Brick and goal stayed picked when the width changed', status: 'kept', basis: 'by the sample', note: 'The sample keeps them by construction. Whether the real app does is not tested here.' },
    ...(s.start === 'chat' ? [
      { id: 'draft', text: 'The unsent draft is exactly as it was', status: s.draft === COPY[s.lang].draft ? 'kept' : 'changed', basis: 'by the sample', note: 'Kept by construction here. Needs the real app.' },
      { id: 'call', text: 'The call is still connected', status: s.call ? 'kept' : 'changed', basis: 'by the sample', note: 'Kept by construction here. Needs the real app.' },
    ] : []),
  ];
}

export const GAPS = [
  'What Today shows when a chat is open and someone opens Bricks or Goals: not captured. Today is drawn with an assumption and says so.',
  'Whether 669, 670 and 671 px really straddle the breakpoint in the running chat panel: the 670 px breakpoint is taken from the review, not verified.',
  'Real components: this page is plain HTML drawn to look like Universe. The game is a separate app, so none of its components run here.',
  'Scroll position, keyboard order and focus after a resize: only the order of the controls on this page is real. Scroll is not simulated.',
  'Back history is modelled the same in every layout. The real app may differ.',
  'The saved Goals link: the arrival screen is assumed (it opens that goal on top of where you were).',
  'Real Arabic shaping and a real iPhone: the sample wording is not reviewed, and this page cannot stand in for a device.',
  'Draft and call: kept by the sample, so they prove nothing about the real app.',
];

export function parseCompare(query = {}) {
  const layout = [...LAYOUT_IDS, 'all'].includes(query.layout) ? query.layout : 'all';
  const lang = Object.hasOwn(COPY, query.lang) ? query.lang : 'en';
  const start = STARTS.some((x) => x.id === query.start) ? query.start : 'chat';
  const w = query.w ? clampWidth(query.w) : null;
  return { layout, lang, start, w };
}

/** The exact public text for a feedback issue. The page adds only what is shown; the person writes the rest. */
export function feedbackDraft({ id = 'Q-20', layout, width, lang, start, s, verdict, text }) {
  const meta = Object.hasOwn(COMPARISONS, id) ? COMPARISONS[id] : { title: id, area: '' };
  const lay = layout === 'all' ? 'all three side by side' : LAYOUTS.find((l) => l.id === layout)?.label ?? layout;
  const sc = screen(s);
  const langOk = Object.hasOwn(COPY, lang) ? lang : 'en';
  const where = [`${id} comparison page (sample data, simulated)`, `layout: ${lay}`, `panel width: ${width} px`, `language: ${COPY[langOk].name}`, `start: ${STARTS.find((x) => x.id === start)?.label}`, `screen: ${sc.kind}`, `taps: ${s.taps}, wrong turns: ${s.wrong}`].join('; ');
  return { template: 'proposal.yml', area: meta.area, title: `[Proposal] ${id} comparison: ${verdict}`.trim(), where, problem: `${verdict}. ${text}`.trim(), wanted: '' };
}
export const VERDICTS = ['This worked', 'This was confusing', 'This broke something', 'I prefer another layout'];
