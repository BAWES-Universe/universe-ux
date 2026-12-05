// The Q-20 comparison page: three layouts for one wide-window problem, drawn side by side or one at a time.
// Plain DOM like app.js: every text goes in with textContent, and sizes are set through the style object (the policy forbids style attributes).
import {
  BREAKPOINT, WIDTH_MIN, WIDTH_MAX, PRESET_WIDTHS, LAYOUTS, COMPARISONS, COPY, LANGS, STARTS, VERDICTS, DRAFT_MAX, GAPS, TARGET, BRICKS, GOALS,
  clampWidth, twoColumn, initialState, reduce, view, checks, parseCompare, feedbackDraft,
} from './compare-lib.mjs';

const PANEL_HEIGHT = 540;
let sim = null; let simKey = '';
let fb = { verdict: VERDICTS[0], text: '' };
// A number typed into the width box applies when the box loses focus. If that happens because the pointer went down on another
// control, redrawing right then would swap that control out before the click lands, so the redraw waits until the click is over.
let pointerDown = false; let afterPointer = null; let visit = 0;
if (typeof document !== 'undefined') {
  document.addEventListener('pointerdown', () => { pointerDown = true; }, true);
  for (const ev of ['pointerup', 'pointercancel']) document.addEventListener(ev, () => setTimeout(() => { pointerDown = false; const f = afterPointer; afterPointer = null; if (f) f(); }, 0), true);
}

export function comparisonIds() { return Object.keys(COMPARISONS); }

export function comparePage(ctx, id, query) {
  const { h, link, chrome, labelTag, buildHash, notFound, REPO, suggestion } = ctx;
  if (!id) {
    chrome('home', h('div', { class: 'page' }, h('h1', {}, 'Compare the options'), h('p', { class: 'mut' }, 'Layouts to try side by side, with made-up data.'),
      h('ul', { class: 'list' }, comparisonIds().map((k) => h('li', {}, link(buildHash('compare', { id: k }), `${k} · ${COMPARISONS[k].title}`, { class: 't' }))))));
    return;
  }
  if (!Object.hasOwn(COMPARISONS, id)) return notFound(`There is no comparison for ${id}.`);

  const q = { ...query };
  const opts = parseCompare(q);
  const key = `${opts.start}|${opts.lang}`;
  // every visit to the page starts fresh: nothing from an earlier visit (taps, wrong turns, draft feedback) carries over
  visit += 1; afterPointer = null; const myVisit = visit;
  sim = initialState(opts.start, opts.lang); simKey = key; fb = { verdict: VERDICTS[0], text: '' };
  // a late event (a box losing focus because the page was left) must not touch the address or draw over another page
  const live = () => myVisit === visit && location.hash.startsWith(`#/compare/${encodeURIComponent(id)}`) && !!document.querySelector('.cmp');
  const widthNow = () => (q.w ? clampWidth(q.w) : Math.max(WIDTH_MIN, Math.min(430, document.documentElement.clientWidth - 32)));
  const save = () => history.replaceState(null, '', buildHash('compare', { id, query: q }));
  const dispatch = (a) => { if (!live()) return; sim = reduce(sim, a); draw(true); };
  const setQuery = (patch) => { if (!live()) return; Object.assign(q, patch); const o = parseCompare(q); const k = `${o.start}|${o.lang}`; if (k !== simKey) { sim = initialState(o.start, o.lang); simKey = k; } sim = reduce(sim, { type: 'width', width: widthNow() }); save(); draw(true); };
  const setWidth = (w, soon = false) => { if (!live()) return; q.w = String(clampWidth(w)); sim = reduce(sim, { type: 'width', width: clampWidth(w) }); save(); if (soon && pointerDown) afterPointer = () => { if (live()) draw(true); }; else draw(true); };

  let pendingFocus = null;
  let pendingCaret = null;
  const draw = (keep) => {
    const a = document.activeElement;
    pendingFocus = a?.dataset?.k ?? null;
    pendingCaret = a && typeof a.selectionStart === 'number' ? [a.selectionStart, a.selectionEnd] : null;
    paint(keep);
  };
  function paint(keep) {
    const y = window.scrollY;
    const o = parseCompare(q);
    const width = widthNow();
    sim = reduce(sim, { type: 'width', width });
    const c = COPY[o.lang];
    const layouts = o.layout === 'all' ? LAYOUTS.map((l) => l.id) : [o.layout];

    const seg = (label, items, current, on) => h('div', { class: 'grp' }, h('span', {}, label), h('div', { class: 'seg', role: 'group', 'aria-label': label }, items.map(([v, t]) => h('button', { type: 'button', 'data-k': `ctl:${label}:${v}`, 'aria-pressed': String(current === v), onclick: () => on(v) }, t))));
    const widthRow = h('div', { class: 'grp wrap' }, h('span', {}, 'Panel width'),
      h('button', { class: 'btn', type: 'button', 'data-k': 'ctl:w-1', 'aria-label': 'One pixel narrower', onclick: () => setWidth(widthNow() - 1) }, '−1'),
      h('input', { class: 'wnum', 'data-k': 'ctl:wnum', type: 'number', min: WIDTH_MIN, max: WIDTH_MAX, step: 1, value: width, 'aria-label': 'Panel width in pixels', onchange: (e) => setWidth(e.target.value, true) }),
      h('button', { class: 'btn', type: 'button', 'data-k': 'ctl:w+1', 'aria-label': 'One pixel wider', onclick: () => setWidth(widthNow() + 1) }, '+1'),
      h('input', { class: 'wrange', 'data-k': 'ctl:wrange', type: 'range', min: WIDTH_MIN, max: WIDTH_MAX, step: 1, value: width, 'aria-label': 'Panel width slider', oninput: (e) => { const n = e.target.parentElement.querySelector('.wnum'); if (n) n.value = e.target.value; }, onchange: (e) => setWidth(e.target.value, true) }),
      h('div', { class: 'seg', role: 'group', 'aria-label': 'Width presets' }, PRESET_WIDTHS.map((w) => h('button', { type: 'button', 'data-k': `ctl:preset:${w}`, 'aria-pressed': String(w === width), onclick: () => setWidth(w) }, String(w)))));

    const controls = h('div', { class: 'ctl cmpctl' },
      seg('Layout', [...LAYOUTS.map((l) => [l.id, l.label]), ['all', 'All three']], o.layout, (v) => setQuery({ layout: v })),
      widthRow,
      seg('Language', LANGS.map((l) => [l, COPY[l].name]), o.lang, (v) => setQuery({ lang: v })),
      seg('Start', STARTS.map((x) => [x.id, x.id === 'chat' ? 'Chat open' : 'Nothing open']), o.start, (v) => setQuery({ start: v })),
      h('div', { class: 'grp' }, h('button', { class: 'btn', type: 'button', 'data-k': 'ctl:reset', onclick: () => { sim = initialState(o.start, o.lang); draw(true); } }, 'Reset'), h('button', { class: 'btn', type: 'button', 'data-k': 'ctl:saved', onclick: () => dispatch({ type: 'savedLink' }) }, 'Open the saved Goals link')));

    const frames = layouts.map((lid) => frame(lid));
    function frame(lid) {
      const lay = LAYOUTS.find((l) => l.id === lid);
      const two = twoColumn(lid, width);
      const cap = h('div', { class: 'fcap' }, h('b', {}, lay.label), ' ', labelTag('MOCK'), h('span', { class: `tag basis ${lid === 'today' ? 'part' : 'sim'}` }, lay.basis), h('span', { class: 'small mut' }, two ? 'two columns' : 'one column'));
      // The scaler is always left to right, so a right-to-left panel inside it is shrunk from the same corner.
      const scaler = h('div', { class: 'u-scaler', dir: 'ltr' }, panel(lid, width));
      scaler.style.width = `${width}px`; scaler.style.height = `${PANEL_HEIGHT}px`;
      const box = h('div', { class: 'u-frame', 'data-w': width }, scaler);
      return h('section', { class: 'fwrap', 'aria-label': `${lay.label}, simulation at ${width} px` }, cap, h('p', { class: 'small mut fnote' }, lay.basisNote), box);
    }

    function panel(lid, w) {
      const v = view(sim, lid, w);
      const root = h('div', { class: `u-panel ${v.columns === 2 ? 'two' : 'one'}`, dir: c.dir, lang: o.lang, role: 'group', 'aria-label': `${LAYOUTS.find((l) => l.id === lid).label} panel` });
      const k = (a, i = '') => [lid, a, i].filter(Boolean).join(':');
      const btn = (key, cls, kids, onclick, extra = {}) => h('button', { type: 'button', class: cls, 'data-k': key, onclick, ...extra }, kids);
      const strip = h('div', { class: 'u-strip' }, 'Sample data · simulation');
      const top = h('div', { class: 'u-top' },
        btn(k('back'), 'u-back', ['←', h('span', {}, ` ${c.back}`)], () => dispatch({ type: 'back' }), { disabled: !sim.stack.length, 'aria-label': c.back }),
        h('div', { class: 'u-tabs', role: 'group', 'aria-label': 'Sections' }, ['chats', 'bricks', 'goals'].map((t) => btn(k('tab', t), 'u-tab', c.tabs[t], () => dispatch({ type: 'tab', tab: t }), { 'aria-pressed': String(sim.tab === t) }))),
        );
      const call = sim.call ? h('div', { class: 'u-call' }, h('i', { class: 'dot' }), ` ${c.chats.c1} · ${c.call}`) : null;

      const gname = (gid) => c.goals[gid];
      const bname = (bid) => c.bricks[bid];
      const row = (key, main, sub, onclick, sel, extra) => h('div', { class: `u-row${sel ? ' sel' : ''}` }, btn(key, 'u-main', [h('b', {}, main), sub ? h('span', { class: 'u-sub' }, sub) : null], onclick, { 'aria-current': sel ? 'true' : null }), extra ?? null);
      const status = (st) => h('span', { class: `u-st ${st}` }, st === 'paused' ? c.paused : c.active);
      const pane = (p) => {
        switch (p.kind) {
          case 'chats': return h('div', { class: 'u-list', 'aria-label': c.tabs.chats }, ['c1', 'c2'].map((cid) => row(k('chat', cid), c.chats[cid], cid === 'c1' && sim.draft ? `${c.draftBadge}: ${sim.draft}` : c.messages[cid].at(-1)[1], () => dispatch({ type: 'chat', id: cid }), sim.chat === cid)));
          case 'chat': return chatPane(p.chat, false);
          case 'assumed-chat': return chatPane(p.chat, true);
          case 'placeholder': return h('div', { class: 'u-empty' }, h('b', {}, c.placeholderTitle), h('p', {}, c.placeholderText), h('span', { class: `tag basis ${p.source === 'code' ? 'part' : 'sim'}` }, p.source === 'code' ? 'Confirmed in game code' : 'Simulated: shown only in Chats'));
          case 'hint': return h('div', { class: 'u-empty quiet' }, h('p', {}, c.hint[p.tab]));
          case 'bricks': return h('div', { class: 'u-list', 'aria-label': c.tabs.bricks }, BRICKS.map((b) => row(k('brick', b.id), bname(b.id), c.brickLine, () => dispatch({ type: 'brick', id: b.id }), sim.brick === b.id,
            btn(k('brickGoals', b.id), 'u-short', c.goalsShortcut, () => dispatch({ type: 'brickGoals', id: b.id }), { 'aria-label': `${c.goalsShortcut}: ${bname(b.id)}` }))));
          case 'brick': return h('div', { class: 'u-detail' }, h('h4', {}, bname(p.brick)), h('p', { class: 'u-sub' }, c.brickLine), btn(k('openGoals', p.brick), 'u-open', c.openGoals, () => dispatch({ type: 'brickGoals', id: p.brick })));
          case 'brick-goals': return h('div', { class: 'u-list', 'aria-label': `${bname(p.brick)} · ${c.tabs.goals}` }, h('h4', {}, `${bname(p.brick)} › ${c.tabs.goals}`), BRICKS.find((b) => b.id === p.brick).goals.map((gid) => row(k('goal', gid), gname(gid), null, () => dispatch({ type: 'goal', id: gid }), sim.goal === gid, status(GOALS[gid].status))));
          case 'goals': return h('div', { class: 'u-list', 'aria-label': c.tabs.goals }, Object.keys(GOALS).map((gid) => row(k('goal', gid), gname(gid), bname(GOALS[gid].brick), () => dispatch({ type: 'goal', id: gid }), sim.goal === gid, status(GOALS[gid].status))));
          case 'goal': return h('div', { class: 'u-detail' }, h('p', { class: 'u-sub' }, `${bname(GOALS[p.goal].brick)} › ${c.tabs.goals}`), h('h4', {}, gname(p.goal)), status(GOALS[p.goal].status), h('p', { class: 'u-sub' }, `${c.brickOf}: ${bname(GOALS[p.goal].brick)}`));
          default: return h('div', {});
        }
      };
      // A typed draft changes other things on the page (the Chats-list preview, the checklist). Update those in place and leave the box being typed in alone.
      function draftChanged(except) {
        document.querySelectorAll('.u-draft').forEach((el) => { if (el !== except) el.value = sim.draft; });
        document.querySelectorAll('[data-k$=":chat:c1"] .u-sub').forEach((el) => { el.textContent = sim.draft ? `${c.draftBadge}: ${sim.draft}` : c.messages.c1.at(-1)[1]; });
        document.querySelector('ul.checks')?.replaceWith(checksList(checks(sim)));
      }
      function chatPane(cid, assumed) {
        const composer = h('input', { class: 'u-draft', type: 'text', value: cid === 'c1' ? sim.draft : '', placeholder: c.message, 'aria-label': c.message, dir: 'auto', 'data-k': k('draft', cid), maxlength: String(DRAFT_MAX),
          oninput: (e) => { if (cid !== 'c1') return; sim = reduce(sim, { type: 'draft', text: e.target.value }); draftChanged(e.target); } });
        return h('div', { class: 'u-chat' },
          assumed ? h('div', { class: 'u-assumed' }, h('b', {}, c.assumedTitle), h('span', {}, ` ${c.assumedText}`)) : null,
          h('h4', {}, c.chats[cid]),
          h('div', { class: 'u-msgs' }, c.messages[cid].map(([who, text]) => h('p', {}, h('b', {}, `${who}: `), text))),
          h('div', { class: 'u-comp' }, composer, h('span', { class: 'u-send' }, c.send)));
      }
      const cols = h('div', { class: `u-cols ${v.columns === 2 ? 'two' : 'one'}` }, v.panes.map((p, i) => h('div', { class: `u-pane${i === 0 ? ' first' : ''}` }, pane(p))));
      root.append(strip, top, ...(call ? [call] : []), cols);
      return root;
    }

    // ---- the side: task, run, feedback, gaps ----
    const run = checks(sim);
    const checksList = (rows) => h('ul', { class: 'checks' }, rows.map((r) => h('li', { class: r.status }, h('span', { class: 'mk', 'aria-hidden': 'true' }, mark[r.status]), h('span', {}, r.text, h('span', { class: `tag basis ${r.basis === 'measured' ? 'meas' : 'sim'}` }, r.basis), r.note ? h('span', { class: 'small mut' }, ` ${r.note}`) : null))));
    const mark = { done: '✓', todo: '○', kept: '=', changed: '✗' };
    const tasks = h('div', { class: 'tile cmpside' },
      h('h3', {}, 'Try this'),
      h('ol', {}, [
        `Start with “${o.start === 'chat' ? 'Chat open' : 'Nothing open'}”. ${o.start === 'chat' ? 'There is an unsent draft and a call.' : 'Check that the empty-chat message shows only in Chats.'}`,
        `Open Bricks. Two have almost the same name. Use the Goals shortcut of ${COPY[o.lang].bricks[TARGET.brick]}, not the (old) one.`,
        `Open the goal “${COPY[o.lang].goals[TARGET.goal]}”.`,
        'Change the panel width across 669, 670 and 671 px.',
        'Press Back until you are where you started. Is the draft still there?',
        'Try “Open the saved Goals link”, then switch the language to Arabic and repeat.',
      ].map((t) => h('li', {}, t))),
      h('div', { class: 'small mut' }, `Your run: ${sim.taps} tap${sim.taps === 1 ? '' : 's'}, ${sim.wrong} wrong turn${sim.wrong === 1 ? '' : 's'}.`),
      checksList(run),
      h('p', { class: 'small mut' }, 'Use the time and the wrong turns only to compare layouts that pass. “By the sample” ticks are kept by this page itself and prove nothing about the real app.'));

    const draft = () => feedbackDraft({ id, layout: o.layout, width, lang: o.lang, start: o.start, s: sim, verdict: fb.verdict, text: fb.text });
    const preview = h('pre', { 'aria-live': 'polite' });
    const warn = h('div', { class: 'note warn', hidden: true, role: 'alert' });
    let blocked = false;
    const open = h('a', { class: 'btn primary', rel: 'noopener noreferrer', target: '_blank', href: '#/compare', onclick: (e) => { if (blocked) e.preventDefault(); } }, 'Open on GitHub');
    const copy = h('button', { class: 'btn', type: 'button' }, 'Copy as text');
    const refresh = () => {
      const d = draft(); const text = suggestion.asText(d);
      preview.textContent = text;
      const w = suggestion.leak(text); const long = !w.length && !suggestion.fits(d);
      const msg = w.length ? `Do not send this: ${w.join('; ')}.` : long ? 'Too long for one step. Shorten it, or use “Copy as text”.' : '';
      warn.hidden = !msg; warn.textContent = msg; blocked = Boolean(msg);
      open.setAttribute('href', blocked ? '#/compare' : suggestion.url(d)); open.setAttribute('aria-disabled', String(blocked));
    };
    const verdictSel = h('select', { name: 'verdict', 'data-k': 'fb:verdict', 'aria-label': 'What happened', onchange: (e) => { fb.verdict = e.target.value; refresh(); } }, VERDICTS.map((x) => h('option', { value: x, selected: fb.verdict === x }, x)));
    const note = h('textarea', { name: 'note', 'data-k': 'fb:note', rows: 3, maxlength: 1500, dir: 'auto', 'aria-label': 'What you saw', oninput: (e) => { fb.text = e.target.value; refresh(); } }); note.value = fb.text;
    copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(suggestion.asText(draft())); copy.textContent = 'Copied'; } catch { copy.textContent = 'Copy failed: select the text above'; } });
    const feedback = h('div', { class: 'tile cmpside' }, h('h3', {}, 'Say what you saw'),
      h('p', { class: 'small mut' }, 'The page adds the layout, width, language, screen and your taps. You see the exact public text first. Nothing is sent from here: GitHub opens with it filled in.'),
      h('form', { class: 'box', onsubmit: (e) => e.preventDefault() }, h('label', {}, 'What happened', verdictSel), h('label', {}, 'What you saw (made-up data only, no real names or keys)', note)),
      preview, warn, h('div', { class: 'pager' }, open, copy));

    const gaps = h('div', { class: 'tile cmpside' }, h('h3', {}, 'What this page cannot show'), h('ul', {}, GAPS.map((g) => h('li', {}, g))));

    const scaleNote = h('p', { class: 'small mut scalenote', hidden: true, role: 'status' });
    const intro = h('div', { class: 'cmphead' },
      h('p', { class: 'small' }, link(buildHash('queue', { id }), `← ${id}`), ' · ', link(`https://github.com/${REPO}/issues/14`, 'Issue 14', { rel: 'noopener noreferrer', target: '_blank' })),
      h('h1', {}, `${id} · ${COMPARISONS[id].title}: compare the layouts`),
      h('div', { class: 'chips' }, labelTag('MOCK'), h('span', { class: 'tag hold' }, 'Sample data'), h('span', { class: 'tag hold' }, 'Made-up names, nothing private')),
      h('p', { class: 'mut' }, `Same sample chat, Bricks and goals in every layout. Change the panel width and the layout follows the panel, not your screen (it splits into two columns from ${BREAKPOINT} px, a number taken from the review and not yet checked in the real app). “All three” puts them side by side when there is room (otherwise two across or one under the other), and a tap in one moves all three.`));

    chrome('compare', h('div', { class: 'page cmp' }, intro, controls, scaleNote, h('div', { class: 'cmpgrid' }, h('div', { class: 'cmpframes', tabindex: '-1' }, frames), h('div', { class: 'cmpsides' }, tasks, feedback, gaps))));
    refresh();
    fit(scaleNote);
    if (pendingFocus) {
      const t = document.querySelector(`[data-k="${CSS.escape(pendingFocus)}"]`);
      // a control that is now disabled (Back with nothing left to go back to) cannot hold focus: keep it on the panels instead of dropping it to the page
      const to = t && !t.disabled ? t : document.querySelector('.cmpframes');
      to?.focus({ preventScroll: true });
      if (to === t && pendingCaret && typeof t.setSelectionRange === 'function') { try { t.setSelectionRange(pendingCaret[0], pendingCaret[1]); } catch { /* not a text box */ } }
    }
    if (keep) window.scrollTo(0, y);
    document.title = `${id} · compare the layouts · Universe UX`;
  }

  draw(false);
  const refit = () => { const n = document.querySelector('.scalenote'); if (n) fit(n); };
  if (!comparePage.listening) { comparePage.listening = true; window.addEventListener('resize', refit); }
}

/** Shrink a panel that is wider than the screen so it fits, and say so. The layout still follows the panel width, not the screen. */
function fit(note) {
  // "All three" go side by side when each can stay readable (at least 60% size), otherwise two across, otherwise one under the other.
  const box = document.querySelector('.cmpframes');
  const frames = [...document.querySelectorAll('.u-frame')];
  if (box && frames.length) {
    const w = Number(frames[0].dataset.w); const gap = 18; const avail = box.clientWidth || w;
    let cols = 1;
    for (let n = Math.min(3, frames.length); n > 1; n -= 1) { if ((avail - gap * (n - 1)) / n / w >= 0.6) { cols = n; break; } }
    box.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
  }
  let worst = 1;
  for (const f of frames) {
    const w = Number(f.dataset.w); const avail = f.parentElement.clientWidth || w;
    const scale = Math.min(1, avail / w);
    worst = Math.min(worst, scale);
    const p = f.firstElementChild;
    p.style.transformOrigin = 'top left'; p.style.transform = scale < 1 ? `scale(${scale})` : 'none';
    f.style.height = `${Math.ceil(PANEL_HEIGHT * scale)}px`;
  }
  note.hidden = worst >= 1;
  note.textContent = worst < 1 ? `Shown at ${Math.round(worst * 100)}% so the panel fits your screen. The layout still follows the panel width above, not your screen.` : '';
}
