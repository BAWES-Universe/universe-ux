// The Universe UX viewer. Plain JavaScript, no framework, no build step, no outside files.
// Every piece of text from a record goes in with textContent. Record text is never parsed as HTML in this file.
import {
  STATUSES, FLAGS, EVIDENCE_LABELS, MATURITIES, DIMENSIONS, DIMENSION_LABELS, REPO, parseHash, buildHash, buildSearchIndex, search,
  controlValues, pickFrames, TEXT_SIZES, TEXT_SIZE_KEY, textSizeOf, maturityGroup, switchMaturity, statusSegments, parseMarkdown, suggestionDraft, leakWarnings, issueUrl, issueUrlFits, draftAsText, journeyDays, referenceYear, redrawKeepingPlace,
} from './lib.mjs';
import { comparePage } from './compare.js';
import { BOARD_STATES, STATE_HELP, REPOS, parsePrRef, prUrl, parseMockRef, mergedOffMainLine, mergedIntoSideBranch, targetOf, TARGETS, effectiveState, looksLost, isUnclaimed, gatherMocks, countStates, sortSections, unreadNotice, readSummary, newsLists, newsReadNote, shortDay } from './status-lib.mjs';
import { COMPARISONS } from './compare-lib.mjs';

const app = document.getElementById('app');

// ---- text size (build checklist line 9): remembered on this device, set before the first page is drawn ----
// Storage can be refused (private browsing, blocked site data); the size then works for this visit only.
function readTextSize() { try { return textSizeOf(localStorage.getItem(TEXT_SIZE_KEY)); } catch { return 'normal'; } }
function applyTextSize(id) {
  if (id === 'normal') delete document.documentElement.dataset.textSize; else document.documentElement.dataset.textSize = id;
}
let TEXT_SIZE = readTextSize();
applyTextSize(TEXT_SIZE);
let DATA; let INDEX; let SEARCH; let BY_ID; let GITHUB; const CURRENCY = new Map(); // GITHUB: undefined while loading, null when it could not be read

// ---- tiny DOM helper ----
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs ?? {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k === 'dir' || k === 'lang') el.setAttribute(k, v);
    else el.setAttribute(k, v === true ? '' : String(v));
  }
  for (const kid of kids.flat(Infinity)) { if (kid === null || kid === undefined || kid === false) continue; el.append(kid.nodeType ? kid : document.createTextNode(String(kid))); }
  return el;
}
const txt = (s) => document.createTextNode(String(s));
const link = (href, text, attrs = {}) => h('a', { href, ...attrs }, text);
const go = (hash) => { location.hash = hash; };
const plus = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// ---- small pieces ----
// A class token cannot hold a space, so 'Verified live' becomes 'Verified-live' (style.css uses the same spelling).
const cls = (v) => String(v).trim().replace(/\s+/g, '-');
const statusTag = (s) => h('span', { class: `tag st-${cls(s)}`, title: `Status: ${s}` }, s);
const labelTag = (l) => h('span', { class: `tag ev-${cls(l)}`, title: `Evidence label: ${l}` }, l);
const flagTag = (f) => h('span', { class: 'tag flag', title: `Flag: ${f}` }, f);
const matTag = (m) => h('span', { class: `tag mat m-${m}`, title: `Version: ${m}` }, m);
const unvTag = () => h('span', { class: 'tag unv', title: 'Nothing has run yet. A written record only' }, 'Unverified');
const heldTag = () => h('span', { class: 'tag hold', title: 'The picture is held back until a cleaned copy exists' }, 'picture held back');
const isHeld = (e) => e.public === 'no' || e.public === false;

function statusBar(byStatus) {
  const bar = h('div', { class: 'bar', role: 'img', 'aria-label': 'Records by status: ' + STATUSES.map((s) => `${s} ${byStatus[s] ?? 0}`).join(', ') });
  const segs = statusSegments(byStatus);
  const any = segs.some((s) => s.count);
  for (const [i, s] of segs.entries()) { if (!s.count) continue; const seg = h('i', { title: `${s.status}: ${s.count}` }); seg.style.width = `${(s.share * 100).toFixed(2)}%`; seg.style.background = `var(--s${i})`; bar.append(seg); }
  if (!any) bar.append(h('i', { title: 'Nothing listed yet' }));
  return bar;
}
function legend() { return h('div', { class: 'legend' }, STATUSES.map((s, i) => { const sp = h('span', {}, s); sp.style.setProperty('--c', `var(--s${i})`); return sp; })); }

function markdown(src) {
  const root = h('div', { class: 'prose', dir: 'auto' });
  const inline = (parts) => parts.map((p) => {
    if (p.t === 'text') return txt(p.v);
    if (p.t === 'strong') return h('strong', {}, p.v);
    if (p.t === 'em') return h('em', {}, p.v);
    if (p.t === 'code') return h('code', {}, p.v);
    return p.href.startsWith('#/') ? link(p.href, p.v) : h('a', { href: p.href, rel: 'noopener noreferrer', target: '_blank' }, p.v);
  });
  for (const b of parseMarkdown(src)) {
    if (b.type === 'heading') root.append(h(`h${Math.min(6, b.level + 2)}`, {}, inline(b.inline)));
    else if (b.type === 'paragraph') root.append(h('p', {}, inline(b.inline)));
    else if (b.type === 'quote') root.append(h('blockquote', {}, inline(b.inline)));
    else if (b.type === 'code') root.append(h('pre', {}, b.text));
    else if (b.type === 'list') root.append(h(b.ordered ? 'ol' : 'ul', {}, b.items.map((it) => h('li', {}, inline(it)))));
    else if (b.type === 'table') root.append(h('div', { class: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, b.head.map((c) => h('th', {}, inline(c))))), h('tbody', {}, b.rows.map((r) => h('tr', {}, r.map((c) => h('td', {}, inline(c)))))))));
  }
  return root;
}

function recordLink(r, text) { return link(r.kind === 'journey' && (r.steps ?? []).length ? buildHash('journey', { id: r.id, step: r.steps[0].id }) : buildHash('record', { id: r.id }), text ?? r.title); }
function idLink(id) { const r = BY_ID.get(id); return r ? link(buildHash('record', { id }), id, { title: r.title }) : h('span', { class: 'mut' }, id); }

// ---- page chrome ----
function chrome(active, ...content) {
  const q = parseHash(location.hash).route === 'search' ? (parseHash(location.hash).query.q ?? '') : '';
  const nav = [['home', 'Explore', '#/'], ['status', 'Status board', '#/status'], ['journeys', 'Try a journey', '#/journeys'], ['changes', 'What’s new', '#/changes'], ['propose', 'Propose a change', '#/propose']];
  const input = h('input', { type: 'search', name: 'q', placeholder: 'Search in ordinary words', 'aria-label': 'Search', value: q, autocomplete: 'off' });
  const form = h('form', { role: 'search', onsubmit: (e) => { e.preventDefault(); go(buildHash('search', { query: { q: input.value.trim() } })); } }, input, h('button', { class: 'btn', type: 'submit' }, 'Search'));
  const header = h('header', { class: 'top' },
    h('a', { href: '#/', class: 'brand', 'aria-label': 'Universe UX, home' }, h('img', { src: 'logo.svg', alt: 'BAWES Universe', width: 122, height: 38 }), h('b', {}, 'UX')),
    h('nav', { 'aria-label': 'Main' }, nav.map(([k, t, href]) => link(href, t, active === k ? { 'aria-current': 'page' } : {}))),
    textSizeControl(),
    form);
  const foot = h('footer', { class: 'foot' },
    h('span', {}, `Records revision ${INDEX.fingerprint} · index v${INDEX.index_version}`),
    link('data/export.md', 'Whole export (one markdown file)'), link('data/index.json', 'Machine index'), link('data/records.json', 'All records'),
    h('span', {}, 'Public and open source. Made-up data only. Unfixed security problems are reported privately, never here.'),
    link(`https://github.com/${REPO}/blob/main/SECURITY.md`, 'Report privately', { rel: 'noopener noreferrer', target: '_blank' }));
  // Controls are rebuilt on every change; put keyboard focus back on the same button so keyboard users keep their place.
  const was = document.activeElement;
  const spot = was && was !== document.body && app.contains(was) && was.tagName === 'BUTTON' && was.closest('[aria-label]')
    ? { group: was.closest('[aria-label]').getAttribute('aria-label'), text: was.textContent } : null;
  app.replaceChildren(header, h('main', { id: 'main' }, content), foot);
  if (spot) {
    const again = [...app.querySelectorAll('[aria-label] button')].find((b) => !b.disabled && b.textContent === spot.text && b.closest('[aria-label]').getAttribute('aria-label') === spot.group);
    again?.focus();
  }
}
const page = (...c) => h('div', { class: 'page' }, c);
// Three sizes. Changing it only sets the --ts multiplier in style.css, so the page is not redrawn and nothing typed is lost.
function textSizeControl() {
  const seg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Text size' });
  for (const t of TEXT_SIZES) {
    seg.append(h('button', {
      type: 'button', class: `ts-${t.id}`, title: t.name, 'aria-label': t.name, 'aria-pressed': String(t.id === TEXT_SIZE),
      onclick: () => {
        try { localStorage.setItem(TEXT_SIZE_KEY, t.id); } catch { /* not remembered; still applies to this visit */ }
        TEXT_SIZE = t.id;
        applyTextSize(t.id);
        for (const b of seg.querySelectorAll('button')) b.setAttribute('aria-pressed', String(b.title === t.name));
      },
    }, t.label));
  }
  return h('div', { class: 'tsize' }, h('span', { 'aria-hidden': 'true' }, 'Text'), seg);
}

// ---- pages ----
// The screens of a journey that has pictures: its first frames, for the gallery card.
function firstFrames(j) {
  for (const st of j.steps ?? []) { const f = (st.frames ?? []).filter((x) => x.image); if (f.length) return f; }
  return [];
}
function areaName(id) { return DATA.areas.find((a) => a.id === id)?.name ?? `Area ${id}`; }
function galleryCard(j) {
  const group = maturityGroup(BY_ID, j.id);
  const others = MATURITIES.filter((m) => group[m] && group[m].id !== j.id);
  const pics = firstFrames(j).filter((f) => !/desktop|wide|tablet|pane/.test(f.device ?? '')).slice(0, 1);
  const other = others.map((m) => group[m]).find((o) => firstFrames(o).length);
  const otherPic = other ? firstFrames(other).filter((f) => !/desktop|wide|tablet|pane/.test(f.device ?? ''))[0] : null;
  const shots = [otherPic && j.maturity !== 'Today' ? otherPic : null, pics[0] ?? firstFrames(j)[0]].filter(Boolean);
  // "Today" is the comparison side, not proof of the live product: a Today picture that is not a capture says so on the card too.
  const todayPic = j.maturity === 'Today' ? shots[shots.length - 1] : (other?.maturity === 'Today' && shots.length > 1 ? shots[0] : null);
  const todayRec = j.maturity === 'Today' ? j : other;
  const todayEv = todayPic ? ((todayRec?.evidence ?? []).find((e) => e.label === todayPic.label) ?? (todayRec?.evidence ?? [])[0]) : null;
  const todayNote = todayPic && todayPic.label !== 'CAPTURED'
    ? h('span', { class: 'sub', dir: 'auto' }, `Today picture: ${String(todayPic.label).toLowerCase()}${todayEv?.revision ? ` from ${todayEv.revision}` : ''}${todayPic.date && !String(todayEv?.revision ?? '').includes(String(todayPic.date).slice(0, 4)) ? `, ${todayPic.date}` : ''}. Not checked on the current release.`) : null;
  const a = link(recordHref(j), '', { class: 'gcard' });
  a.append(
    h('div', { class: `shot${shots.length === 1 ? ' one' : ''}` }, shots.map((f) => h('figure', {}, h('img', { src: f.image, alt: '', loading: 'lazy' }), f.label ? labelTag(f.label) : null))),
    h('b', { dir: 'auto' }, j.title),
    h('div', { class: 'chips' }, j.maturity ? matTag(j.maturity) : null, others.map((m) => h('span', { class: 'tag hold' }, `+ ${m}`))),
    h('span', { class: 'sub' }, `${areaName(j.area)} · ${plus(j.steps.length, 'step', 'steps')}`), ...(todayNote ? [todayNote] : []));
  return a;
}
function recordHref(r) { return r.kind === 'journey' && (r.steps ?? []).length ? buildHash('journey', { id: r.id, step: r.steps[0].id }) : buildHash('record', { id: r.id }); }

function homePage() {
  const t = INDEX.coverage.total;
  // One card per journey group, led by the Proposed side when there is one, so Today and Proposed are not shown twice.
  const withPics = DATA.records.filter((r) => r.kind === 'journey' && firstFrames(r).length);
  const shown = new Set(); const cards = [];
  for (const m of ['Proposed', 'Candidate', 'Today', 'Superseded', 'Unreviewed']) {
    for (const j of withPics.filter((r) => (r.maturity ?? 'Unreviewed') === m)) {
      if (shown.has(j.id)) continue;
      for (const o of Object.values(maturityGroup(BY_ID, j.id))) shown.add(o.id);
      cards.push(galleryCard(j));
    }
  }
  const quick = h('div', { class: 'quick' },
    link('#/journeys', '', { class: 'main' }), link('#/', ''), link('#/propose', ''), link('#/changes', ''));
  const q = [['Try a journey', 'Walk it step by step, Today beside Proposed.'], ['Explore Universe', 'Every part of the product, A to L.'], ['Propose a change', 'Say what is wrong and what you want.'], ['What’s new', 'What waits for a yes, what is being drawn, what is new.']];
  [...quick.children].forEach((a, i) => { a.append(h('b', {}, q[i][0]), h('span', {}, q[i][1])); });
  quick.children[1].addEventListener('click', (e) => { e.preventDefault(); document.getElementById('areas-h')?.scrollIntoView({ behavior: 'smooth' }); });
  const totals = h('div', { class: 'totals', 'aria-label': 'Totals across the whole product' },
    ...[['Surfaces', t.surfaces], ['States', t.states], ['Transitions', t.transitions], ['Journeys', t.journeys], ['Unknown', t.unknown], ['Unverified', t.unverified], ['Pictures held back', t.pictures_held_back]]
      .map(([k, v]) => h('div', {}, h('b', {}, v), h('span', {}, k))));
  const parts = h('div', { class: 'plist', id: 'areas' }, DATA.areas.map((a) => {
    const n = DATA.records.filter((r) => r.area === a.id && r.kind === 'journey').length;
    const p = DATA.records.filter((r) => r.area === a.id && r.kind === 'journey' && firstFrames(r).length).length;
    const el = link(buildHash('area', { id: a.id }), '');
    el.append(h('b', {}, `${a.id}. ${a.name}`), h('span', {}, p ? `${plus(n, 'journey', 'journeys')} · ${p} with pictures` : plus(n, 'journey', 'journeys')));
    return el;
  }));
  chrome('home', page(
    h('div', { class: 'hero' },
      h('h1', {}, 'See Universe, screen by screen'),
      h('p', { class: 'mut' }, 'Today next to what is proposed, on phone and desktop. Made-up people only. Anyone, person or Brick, can suggest a change.')),
    quick,
    h('h2', {}, `Journeys with pictures (${cards.length})`),
    cards.length ? h('div', { class: 'gallery' }, cards) : h('p', { class: 'note' }, 'No journey has pictures yet. Adding one is a good first job: see docs/build-checklist.md.'),
    h('h2', { id: 'areas-h' }, 'Explore Universe'), parts,
    h('details', { class: 'more' }, h('summary', {}, 'Details: how much of each part is listed and checked'),
      totals,
      h('p', { class: 'note' }, 'Surfaces, states, transitions and journeys are counted separately. "Unknown" is an identified gap. Missing evidence never passes: a status is shown only when the evidence behind it is on the record.'),
      legend(), h('div', { class: 'areas' }, DATA.areas.map((a) => areaTile(a)))),
  ));
  document.title = 'Universe UX';
}

function areaTile(a) {
  const c = INDEX.coverage.by_area[a.id];
  const flags = FLAGS.filter((f) => c.flags[f]);
  return h('section', { class: 'tile', 'aria-label': `Area ${a.id}` },
    h('h3', {}, link(buildHash('area', { id: a.id }), `${a.id}. ${a.name}`)),
    h('div', { class: 'seats' }, `Owner: ${a.owner} · Backup: ${a.backup}`),
    h('div', { class: 'counts' }, ...[['surfaces', c.surfaces], ['states', c.states], ['transitions', c.transitions], ['journeys', c.journeys]].map(([k, v]) => h('div', {}, h('b', {}, v), h('span', {}, k)))),
    statusBar(c.by_status),
    h('div', { class: 'chips' }, c.unknown ? h('span', { class: 'tag flag' }, `${c.unknown} unknown`) : null, c.unverified ? h('span', { class: 'tag unv' }, `${c.unverified} unverified`) : null, flags.map((f) => h('span', { class: 'tag flag' }, `${f} ${c.flags[f]}`)), c.pictures_held_back ? h('span', { class: 'tag hold' }, `${c.pictures_held_back} pictures held back`) : null),
    h('div', { class: 'small mut' }, 'Next: ', a.next_action));
}

function recordRow(r) {
  const ev = [...new Set((r.evidence ?? []).filter((e) => !isHeld(e)).map((e) => e.label))];
  return h('tr', {},
    h('td', {}, link(buildHash('record', { id: r.id }), r.id)),
    h('td', { dir: 'auto' }, r.title),
    h('td', {}, statusTag(r.status)),
    h('td', {}, r.maturity ? matTag(r.maturity) : ''),
    h('td', {}, h('div', { class: 'chips' }, (r.flags ?? []).map(flagTag), r.unverified ? unvTag() : null)),
    h('td', {}, h('div', { class: 'chips' }, ev.map(labelTag))));
}
function recordTable(records) {
  if (!records.length) return h('p', { class: 'mut' }, 'None listed yet. "Not listed yet" does not mean "nothing there".');
  return h('div', { class: 'scroll' }, h('table', {}, h('thead', {}, h('tr', {}, ['ID', 'Title', 'Status', 'Version', 'Flags', 'Evidence'].map((x) => h('th', {}, x)))), h('tbody', {}, records.map(recordRow))));
}

function areaPage(id) {
  const a = DATA.areas.find((x) => x.id === id);
  if (!a) return notFound(`There is no area ${id ?? ''}.`);
  const c = INDEX.coverage.by_area[id];
  const recs = DATA.records.filter((r) => r.area === id);
  const group = (k) => recs.filter((r) => r.kind === k);
  const q = (DATA.queue ?? []).filter((x) => x.area === id || (x.affected_areas ?? []).includes(id));
  chrome('home', page(
    h('p', { class: 'small' }, link('#/', '← All areas')),
    h('h1', {}, `${a.id}. ${a.name}`),
    h('p', {}, h('b', {}, 'Owner: '), a.owner, ' · ', h('b', {}, 'Backup: '), a.backup, a.backup_role ? ` (role: Owner ${a.backup_role})` : ''),
    h('p', { dir: 'auto' }, h('b', {}, 'Must explicitly include: '), a.must_include),
    h('p', {}, h('b', {}, 'Next action: '), a.next_action),
    h('div', { class: 'counts' }, ...[['surfaces', c.surfaces], ['states', c.states], ['transitions', c.transitions], ['journeys', c.journeys]].map(([k, v]) => h('div', {}, h('b', {}, v), h('span', {}, k)))),
    statusBar(c.by_status), legend(),
    h('div', { class: 'chips' }, c.unknown ? h('span', { class: 'tag flag' }, `${c.unknown} unknown`) : null, c.unverified ? h('span', { class: 'tag unv' }, `${c.unverified} unverified`) : null, FLAGS.filter((f) => c.flags[f]).map((f) => h('span', { class: 'tag flag' }, `${f} ${c.flags[f]}`))),
    (a.unknowns ?? []).length ? h('div', {}, h('h2', {}, 'Unknown'), h('ul', {}, a.unknowns.map((u) => h('li', {}, u.text)))) : null,
    a.body ? markdown(a.body) : null,
    h('h2', {}, `Journeys (${group('journey').length})`), recordTable(group('journey')),
    h('h2', {}, `Surfaces (${group('surface').length})`), recordTable(group('surface')),
    group('state').length ? [h('h2', {}, `States (${group('state').length})`), recordTable(group('state'))] : null,
    group('transition').length ? [h('h2', {}, `Transitions (${group('transition').length})`), recordTable(group('transition'))] : null,
    q.length ? [h('h2', {}, `Queue (${q.length})`), h('ul', { class: 'list' }, q.map((x) => h('li', {}, link(buildHash('queue', { id: x.id }), `${x.id} · ${x.title}`, { class: 't' }), x.next_action ? h('div', { class: 'small mut' }, `Next: ${x.next_action}`) : null)))] : null,
  ));
  document.title = `${a.id}. ${a.name} · Universe UX`;
}

function evidenceBlock(r) {
  const ev = r.evidence ?? [];
  if (!ev.length && !(r.checks ?? []).length) return h('p', { class: 'note' }, 'Unverified: nothing has run yet. This record is written down only.');
  return h('div', {},
    ev.length ? h('ul', { class: 'list' }, ev.map((e) => h('li', {}, isHeld(e) ? null : [labelTag(e.label), ' '], e.live ? h('span', { class: 'tag st-Verified-live' }, `live ${e.version ?? ''}`) : null, ' ', e.cleaned_copy ? h('span', { class: 'tag hold' }, 'cleaned copy') : null, isHeld(e) ? [' ', heldTag()] : null,
      h('div', { class: 'small mut' }, [e.source, e.date, e.revision].filter(Boolean).join(' · ')), e.note ? h('div', { class: 'small', dir: 'auto' }, e.note) : null))) : null,
    (r.checks ?? []).length ? h('ul', { class: 'list' }, r.checks.map((k) => h('li', {}, h('b', {}, k.id), ` — ${k.result}`, h('div', { class: 'small mut' }, [k.date, Object.entries(k.revisions ?? {}).map(([a, b]) => `${a} ${b}`).join(', ')].filter(Boolean).join(' · '))))) : null);
}

function impactBlocks(r) {
  const sec = (title, items, empty) => h('div', {}, h('h3', {}, title), (items ?? []).length ? h('ul', {}, items.map((x) => h('li', { dir: 'auto' }, x))) : h('p', { class: 'small mut' }, empty));
  const textOrList = (v) => (typeof v === 'string' ? [v] : v);
  return [
    sec('Expected impact', textOrList(r.expected_impact), 'Not written yet.'),
    sec('Observed changes', textOrList(r.observed_changes), 'None. Nothing has run.'),
    sec('Checks still outstanding', textOrList(r.checks_outstanding), 'None listed.'),
  ];
}

function metaLine(r) {
  return h('div', { class: 'chips' }, statusTag(r.status), r.maturity ? matTag(r.maturity) : null, (r.flags ?? []).map(flagTag), r.unverified ? unvTag() : null, r.class ? h('span', { class: 'tag hold' }, r.class) : null, r.epic && r.epic !== 'none' ? h('span', { class: 'tag hold' }, r.epic) : null);
}

function recordPage(id) {
  const r = BY_ID.get(id);
  if (!r) return notFound(`There is no record ${id ?? ''}.`);
  const walk = r.kind === 'journey' && (r.steps ?? []).length;
  chrome('home', page(
    h('p', { class: 'small' }, link(buildHash('area', { id: r.area }), `← Area ${r.area}`)),
    h('h1', { dir: 'auto' }, `${r.id} · ${r.title}`),
    metaLine(r),
    h('p', { class: 'small mut' }, `${r.kind}${r.driver ? ' · driver: ' + r.driver : ''}${(r.acknowledges ?? []).length ? ' · acknowledged by ' + r.acknowledges.join(', ') : ''}${r.reserved_authority && r.reserved_authority !== 'none' ? ' · reserved: ' + (Array.isArray(r.reserved_authority) ? r.reserved_authority.join(', ') : r.reserved_authority) : ''}`),
    r.summary ? h('p', { dir: 'auto' }, r.summary) : null,
    r.reach ? h('p', {}, h('b', {}, 'How to reach it: '), r.reach) : null,
    walk ? h('p', {}, link(buildHash('journey', { id: r.id, step: r.steps[0].id }), 'Walk this journey step by step →', { class: 'btn primary' })) : (r.kind === 'journey' ? h('p', { class: 'note' }, 'No steps are listed for this journey yet, so it cannot be walked.') : null),
    r.surface ? h('p', {}, 'Surface: ', idLink(r.surface)) : null, r.from ? h('p', {}, 'From ', idLink(r.from), ' to ', idLink(r.to)) : null,
    (r.counterparts ?? []).length ? h('p', {}, 'Same journey at another version: ', (r.counterparts ?? []).map((c) => [idLink(c), ' '])) : null,
    h('h2', {}, 'Evidence'), evidenceBlock(r),
    h('div', { class: 'cards' }, ...impactBlocks(r).map((b) => h('div', { class: 'tile' }, b))),
    (r.unknowns ?? []).length ? [h('h2', {}, 'Unknown'), h('ul', {}, r.unknowns.map((u) => h('li', {}, u.text)))] : null,
    (r.queue ?? []).length ? h('p', {}, 'Queue: ', r.queue.map((q) => [link(buildHash('queue', { id: q }), q), ' '])) : null,
    (r.queue ?? []).some((q) => Object.hasOwn(COMPARISONS, q)) ? h('p', {}, r.queue.filter((q) => Object.hasOwn(COMPARISONS, q)).map((q) => link(buildHash('compare', { id: q }), `Compare the options for ${q} →`, { class: 'btn' }))) : null,
    r.body ? [h('h2', {}, 'Notes'), markdown(r.body)] : null,
  ));
  document.title = `${r.id} · ${r.title} · Universe UX`;
}

// ---- the journey viewer ----
function journeyPage(id, stepId, query) {
  const j = BY_ID.get(id);
  if (!j || j.kind !== 'journey') return notFound(`There is no journey ${id ?? ''}.`);
  const steps = j.steps ?? [];
  if (!steps.length) return recordPage(id);
  const idx = Math.max(0, steps.findIndex((s) => s.id === stepId));
  const step = steps[idx];
  const values = controlValues(j, query);
  const group = maturityGroup(BY_ID, id);
  const choice = {};
  for (const d of DIMENSIONS) {
    const want = query[d];
    choice[d] = values[d].includes(want) ? want : (d === 'lang' ? (values.lang.includes('en') ? 'en' : values.lang[0]) : values[d][0]) ?? '';
  }
  // The chosen Compare view (side by side or one) is kept on every move inside the journey.
  const keepView = query.view === 'one' || query.view === 'pair' ? { view: query.view } : {};
  const goStep = (sid, extra = {}) => go(buildHash('journey', { id, step: sid, query: { ...choice, ...keepView, ...extra } }));
  const setControl = (d, v) => { const q = { ...choice, ...keepView, [d]: v }; history.replaceState(null, '', buildHash('journey', { id, step: step.id, query: q })); render(); };

  const matSeg = h('div', { class: 'seg', role: 'group', 'aria-label': 'Version' }, MATURITIES.map((m) => {
    const target = group[m];
    return h('button', { type: 'button', 'aria-pressed': String(j.maturity === m), disabled: !target, title: target ? `Show ${m} at this step` : `No ${m} version of this journey`,
      onclick: () => { if (!target || target.id === id) return; const sw = switchMaturity(j, step.id, target); go(buildHash('journey', { id: target.id, step: sw.stepId, query: { ...choice, ...keepView, switched: sw.message ?? '' } })); } }, m);
  }));
  // Side by side: the other version of this journey at the same point (Today beside Proposed), as agreed in plan v3.1 (Compare).
  const other = ['Today', 'Proposed', 'Candidate'].map((m) => group[m]).find((o) => o && o.id !== id) ?? null;
  const view = other ? (query.view === 'one' || query.view === 'pair' ? query.view : (window.innerWidth >= 900 ? 'pair' : 'one')) : 'one';
  const setView = (v) => { history.replaceState(null, '', buildHash('journey', { id, step: step.id, query: { ...choice, view: v } })); render(); };
  const viewSeg = other ? h('div', { class: 'grp' }, h('span', {}, 'Compare'), h('div', { class: 'seg', role: 'group', 'aria-label': 'Compare' },
    h('button', { type: 'button', 'aria-pressed': String(view === 'pair'), onclick: () => setView('pair') }, `Side by side with ${other.maturity}`),
    h('button', { type: 'button', 'aria-pressed': String(view === 'one'), onclick: () => setView('one') }, 'This one only'))) : null;
  const ctl = h('div', { class: 'ctl' }, h('div', { class: 'grp' }, h('span', {}, 'Version'), matSeg), viewSeg,
    ...DIMENSIONS.filter((d) => values[d].length).map((d) => h('div', { class: 'grp' }, h('span', {}, DIMENSION_LABELS[d]), h('div', { class: 'seg', role: 'group', 'aria-label': DIMENSION_LABELS[d] },
      values[d].map((v) => h('button', { type: 'button', 'aria-pressed': String(choice[d] === v), onclick: () => setControl(d, v) }, v))))),
    h('div', { class: 'grp' }, h('button', { class: 'btn', type: 'button', onclick: () => history.back() }, '← Back'), h('button', { class: 'btn', type: 'button', onclick: () => go(buildHash('journey', { id, step: steps[0].id })) }, 'Reset')));

  const nav = h('nav', { class: 'steps', 'aria-label': 'Steps' }, steps.map((s, i) => h('button', { type: 'button', 'aria-current': i === idx ? 'step' : null, onclick: () => goStep(s.id) }, h('span', { class: 'n' }, i + 1), h('span', { dir: 'auto' }, s.title))));

  const picked = pickFrames(step, choice);
  // A side's own note (for example, no picture for this exact combination) sits above that side's pictures.
  const framesOf = (p, st) => [p.note ? h('div', { class: 'note' }, p.note) : null, h('div', { class: 'frames' }, p.frames.length ? p.frames.map((f) => frameView(f, st)) : h('div', { class: 'empty' }, h('p', {}, 'No picture for this step yet.'), h('p', { class: 'small' }, 'A picture appears here once a cleaned copy exists. The step is still described beside the pictures.')))];
  let frames = framesOf(picked, step);
  if (view === 'pair') {
    const sw = switchMaturity(j, step.id, other);
    const oStep = (other.steps ?? []).find((x) => x.id === sw.stepId);
    const same = oStep && (oStep.id === step.id || oStep.id === step.moved_to);
    const oSide = h('section', { 'aria-label': other.maturity },
      h('h3', {}, matTag(other.maturity), h('span', { dir: 'auto' }, oStep ? oStep.title : 'No steps')),
      same ? framesOf(pickFrames(oStep, choice), oStep) : h('div', { class: 'frames' }, h('div', { class: 'empty' }, h('p', {}, `No equal step in ${other.maturity}.`), step.no_equal ? h('p', { class: 'small' }, step.no_equal) : null)));
    const mSide = h('section', { 'aria-label': j.maturity ?? 'This version' }, h('h3', {}, j.maturity ? matTag(j.maturity) : null, h('span', { dir: 'auto' }, step.title)), frames);
    frames = h('div', { class: 'pair' }, other.maturity === 'Today' ? [oSide, mSide] : [mSide, oSide]);
  }
  const switched = query.switched ? h('div', { class: 'note warn', role: 'status' }, query.switched) : null;
  const stage = h('section', { class: 'stage', 'aria-label': 'Stage' },
    h('h2', { dir: 'auto' }, `${idx + 1}. ${step.title}`, h('span', { class: 'mut small' }, `  of ${steps.length}`)),
    switched, frames,
    h('div', { class: 'pager' }, h('button', { type: 'button', disabled: idx === 0, onclick: () => goStep(steps[idx - 1].id) }, '← Previous'), h('span', { class: 'sp' }), h('button', { type: 'button', disabled: idx === steps.length - 1, onclick: () => goStep(steps[idx + 1].id) }, 'Next →')));

  const itemRecs = (step.items ?? []).map((i) => BY_ID.get(i)).filter(Boolean);
  const side = h('aside', { class: 'side', 'aria-label': 'About this step' },
    h('div', {}, h('h3', {}, 'This journey'), h('p', { dir: 'auto' }, h('b', {}, `${j.id} · ${j.title}`)), metaLine(j), j.summary ? h('p', { class: 'small', dir: 'auto' }, j.summary) : null, link(buildHash('record', { id }), 'All details and evidence →', { class: 'small' })),
    h('div', {}, h('h3', {}, 'What happens'), h('p', { dir: 'auto' }, step.text)),
    step.expected ? h('div', {}, h('h3', {}, 'Expected result'), h('p', { dir: 'auto' }, step.expected)) : null,
    (step.allowed_actions ?? []).length ? h('div', {}, h('h3', {}, 'Allowed actions'), h('div', { class: 'chips' }, step.allowed_actions.map((a) => h('span', { class: 'tag hold' }, a)))) : null,
    step.no_equal ? h('div', { class: 'note' }, `No equal on the other side: ${step.no_equal}`) : null,
    step.moved_to ? h('div', { class: 'note' }, `This step moved to "${step.moved_to}" in the other version.`) : null,
    itemRecs.length ? h('div', {}, h('h3', {}, 'Shows'), h('ul', {}, itemRecs.map((r) => h('li', {}, link(buildHash('record', { id: r.id }), `${r.id} · ${r.title}`))))) : null,
    // The one Suggest button sits right after what the step shows, before the folded extras.
    h('div', {}, link(buildHash('propose', { query: { record: id, step: step.id, ...choice } }), 'Suggest a change on this step', { class: 'btn primary' })),
    h('details', {}, h('summary', {}, 'Impact and checks'), ...impactBlocks(j)),
    h('details', {}, h('summary', {}, 'Evidence'), evidenceBlock(j)));

  chrome('journeys', h('div', { class: 'jv' },
    h('div', { class: 'bar2' }, h('h1', { dir: 'auto' }, `${j.id} · ${j.title}`), j.maturity ? matTag(j.maturity) : null, statusTag(j.status), j.unverified ? unvTag() : null, (j.flags ?? []).map(flagTag)),
    currencyNote(j.id, view === 'pair' && other ? j.id : null),
    // In side by side the other journey's pictures show too, so its own note shows as well.
    view === 'pair' && other ? currencyNote(other.id, other.id) : null,
    // Read left to right: pick a step, read about it, then look at the pictures.
    ctl, h('div', { class: 'main3' }, nav, side, stage)));
  document.title = `${j.title} · step ${idx + 1} · Universe UX`;
  window.__step = { prev: idx > 0 ? () => goStep(steps[idx - 1].id) : null, next: idx < steps.length - 1 ? () => goStep(steps[idx + 1].id) : null };
}

function frameView(f, step) {
  const img = h('img', { src: f.image, alt: f.caption ?? `${step.title}: ${[f.device, f.lang, f.role, f.state].filter(Boolean).join(', ')}`, loading: 'lazy' });
  return h('figure', { class: `fr${f.device ? ' dev-' + cls(f.device) : ''}` },
    h('div', { class: 'cap' }, labelTag(f.label), ...[f.device, f.lang, f.role, f.state, f.network].filter(Boolean).map((x) => h('span', {}, x)), f.date ? h('span', {}, f.date) : null),
    h('button', { class: 'pic', type: 'button', 'aria-label': 'Open the picture larger', onclick: () => lightbox(f) }, img),
    f.caption ? h('figcaption', { class: 'small mut', dir: 'auto' }, f.caption) : null);
}
function lightbox(f) {
  const close = () => { lb.remove(); document.removeEventListener('keydown', onKey); };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  const lb = h('div', { class: 'lb', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Picture' }, h('div', { class: 'top' }, labelTag(f.label), h('span', { dir: 'auto' }, f.caption ?? f.image), h('button', { class: 'btn', type: 'button', onclick: close }, 'Close (Esc)')), h('div', { class: 'body' }, h('img', { src: f.image, alt: f.caption ?? '' })));
  document.addEventListener('keydown', onKey);
  document.body.append(lb);
  lb.querySelector('button').focus();
}

function journeysPage() {
  const all = DATA.records.filter((r) => r.kind === 'journey');
  const walk = all.filter((r) => (r.steps ?? []).length);
  const rest = all.filter((r) => !(r.steps ?? []).length);
  const row = (r) => h('li', {}, recordLink(r, `${r.id} · ${r.title}`).cloneNode(true), h('div', { class: 'chips' }, statusTag(r.status), r.maturity ? matTag(r.maturity) : null, r.unverified ? unvTag() : null, (r.steps ?? []).length ? h('span', { class: 'tag hold' }, plus(r.steps.length, 'step', 'steps')) : null));
  chrome('journeys', page(h('h1', {}, 'Try a journey'),
    h('p', { class: 'mut' }, 'Pick what a person is trying to do. Walking a journey needs steps; the others are listed so nothing is hidden.'),
    h('h2', {}, `Ready to walk (${walk.length})`), walk.length ? h('ul', { class: 'list' }, walk.map(row)) : h('p', { class: 'note' }, 'No journey has steps yet. Adding steps to a journey record is a good first contribution (see docs/record-format.md).'),
    h('h2', {}, `Listed, not walkable yet (${rest.length})`), rest.length ? h('ul', { class: 'list' }, rest.map(row)) : h('p', { class: 'mut' }, 'None.')));
  document.title = 'Try a journey · Universe UX';
}

// "What's new": what waits for a yes and what is being drawn come from the status board; what is new comes from the
// journeys on this site. Work that is not on the site only links to GitHub: no preview is hosted here.
function newsCard(key, title, meta, tag, action, shots) {
  return h('li', { class: 'news', 'data-key': key },
    shots ? h('div', { class: 'thumbs' }, shots.map((f) => h('img', { src: f.image, alt: f.label ?? '', title: f.label, loading: 'lazy' }))) : null,
    h('div', { class: 'tx' }, h('b', { dir: 'auto' }, title), meta ? h('span', { dir: 'auto' }, meta) : null, tag),
    action);
}
function changesPage() {
  const { waiting, drawing } = newsLists(DATA.board ?? [], GITHUB, (id) => BY_ID.has(id));
  const note = newsReadNote(GITHUB);
  const unread = 'Not known until GitHub is read in full.';
  const days = journeyDays(BY_ID);
  const year = referenceYear(days);
  const out = { rel: 'noopener noreferrer', target: '_blank' };
  const action = (target) => {
    if (target.href) return link(target.href, 'See it on GitHub', { class: 'go', ...out });
    const r = BY_ID.get(target.record);
    return link(recordHref(r), r.kind === 'journey' && (r.steps ?? []).length ? 'Walk it' : 'See it', { class: 'go' });
  };
  const rows = (list, label, tag, empty) => [
    h('h2', {}, label, ' ', h('span', { class: 'count' }, list.length)),
    list.length ? h('ul', { class: 'newslist' }, list.map((x) => newsCard(x.item.id, x.item.title,
      `${tag === 'Draft' ? 'Draft' : x.pictured ? 'Pictures ready' : 'No picture linked yet'} · ${x.opened ? 'opened' : 'asked'} ${shortDay(x.date, year)}`,
      h('i', { class: `tag news-${tag === 'Draft' ? 'draft' : 'waiting'}` }, tag), action(x.target))))
      : h('p', { class: 'mut' }, empty)];
  chrome('changes', page(h('h1', {}, 'What’s new'),
    h('p', { class: 'mut' }, 'Newest first. Anything not on the site yet opens on GitHub.'),
    note ? h('p', { class: 'note' }, note) : null,
    rows(waiting, 'Waiting for a yes', 'Waiting', note ? unread : 'Nothing waits for a yes right now.'),
    rows(drawing, 'Being drawn', 'Draft', note ? unread : 'Nothing still waiting for a yes has a draft picture linked right now.'),
    h('h2', {}, 'New on this site'),
    days.length ? days.map((d) => [h('h3', {}, d.date ? shortDay(d.date, year) : 'No date'),
      h('ul', { class: 'newslist' }, d.cards.map((c) => newsCard(c.journey.id, c.journey.title,
        [c.journey.recorded_by ? `by ${c.journey.recorded_by}` : null, c.sides.join(' and ')].filter(Boolean).join(' · '),
        h('i', { class: 'tag news-site' }, 'On the site'), link(recordHref(c.journey), 'Walk it', { class: 'go' }), c.shots)))])
      : h('p', { class: 'mut' }, 'No journey has pictures yet.'),
    h('p', { class: 'small' }, link('#/queue', `The open queue (${(DATA.queue ?? []).length}) →`))));
  document.title = 'What’s new · Universe UX';
}
function queueList() {
  const q = DATA.queue ?? [];
  if (!q.length) return h('p', { class: 'mut' }, 'No queue items yet.');
  return h('ul', { class: 'list' }, q.map((x) => h('li', {}, link(buildHash('queue', { id: x.id }), `${x.id} · ${x.title}`, { class: 't' }), h('div', { class: 'small mut', dir: 'auto' }, [x.type, x.class].filter(Boolean).join(' · ')), x.next_action ? h('div', { class: 'small' }, `Next: ${x.next_action}`) : null)));
}
function queuePage(id) {
  if (!id) { chrome('changes', page(h('h1', {}, 'Queue'), queueList())); return; }
  const x = (DATA.queue ?? []).find((q) => q.id === id) ?? (DATA.imports ?? []).find((q) => q.id === id);
  if (!x) return notFound(`There is no queue item or import ${id}.`);
  const skip = new Set(['id', 'title', 'path', 'body']);
  const rows = Object.entries(x).filter(([k]) => !skip.has(k)).map(([k, v]) => h('tr', {}, h('th', {}, k.replace(/_/g, ' ')), h('td', { dir: 'auto' }, typeof v === 'object' ? JSON.stringify(v) : String(v))));
  chrome('changes', page(h('p', { class: 'small' }, link('#/queue', '← Queue')), h('h1', { dir: 'auto' }, `${x.id} · ${x.title}`), rows.length ? h('div', { class: 'scroll' }, h('table', {}, h('tbody', {}, rows))) : null, Object.hasOwn(COMPARISONS, x.id) ? h('p', {}, link(buildHash('compare', { id: x.id }), 'Compare the options (sample data) →', { class: 'btn primary' })) : null, x.body ? markdown(x.body) : null));
  document.title = `${x.id} · Universe UX`;
}

function searchPage(query) {
  const q = query.q ?? '';
  const filters = { area: query.area || undefined, type: query.type || undefined };
  const res = q ? search(SEARCH, q, filters) : [];
  const areaSel = h('select', { name: 'area', 'aria-label': 'Area' }, h('option', { value: '' }, 'Any area'), DATA.areas.map((a) => h('option', { value: a.id, selected: query.area === a.id }, `${a.id}. ${a.name}`)));
  const typeSel = h('select', { name: 'type', 'aria-label': 'Kind' }, [['', 'Anything'], ['record', 'Records'], ['queue', 'Queue'], ['import', 'Imports'], ['area', 'Areas']].map(([v, t]) => h('option', { value: v, selected: (query.type ?? '') === v }, t)));
  const input = h('input', { type: 'search', value: q, 'aria-label': 'Search', placeholder: 'Search in ordinary words' });
  const form = h('form', { class: 'ctl', role: 'search', onsubmit: (e) => { e.preventDefault(); go(buildHash('search', { query: { q: input.value.trim(), area: areaSel.value, type: typeSel.value } })); } }, input, areaSel, typeSel, h('button', { class: 'btn primary', type: 'submit' }, 'Search'));
  const href = (r) => (r.type === 'area' ? buildHash('area', { id: r.id }) : r.type === 'record' ? buildHash('record', { id: r.id }) : buildHash('queue', { id: r.id }));
  chrome('home', page(h('h1', {}, 'Search'), form,
    q ? h('p', { class: 'mut', role: 'status' }, `${plus(res.length, 'result', 'results')} for “${q}”`) : h('p', { class: 'mut' }, 'Type a few ordinary words, such as “chat window wide” or “guest sign in”. Every word must appear.'),
    h('ul', { class: 'list' }, res.slice(0, 100).map((r) => h('li', {}, link(href(r), r.title, { class: 't' }), h('div', { class: 'chips' }, h('span', { class: 'tag hold' }, r.type), r.status ? statusTag(r.status) : null, r.maturity ? matTag(r.maturity) : null, r.area ? h('span', { class: 'small mut' }, `Area ${r.area}`) : null))))));
  document.title = `Search${q ? ': ' + q : ''} · Universe UX`;
}

function proposePage(query) {
  const rec = BY_ID.get(query.record ?? '') ?? null;
  const step = rec ? (rec.steps ?? []).find((s) => s.id === query.step) ?? null : null;
  const mk = (name, label, tag = 'input', rows) => h('label', {}, label, h(tag, { name, rows, ...(tag === 'input' ? { type: 'text', maxlength: 200 } : { maxlength: 2000 }), dir: 'auto' }));
  const title = mk('title', 'In a few words'); const problem = mk('problem', 'The problem today', 'textarea', 4); const wanted = mk('wanted', 'The result you want', 'textarea', 4);
  const preview = h('pre', { 'aria-live': 'polite' }); const warn = h('div', { class: 'note warn', hidden: true, role: 'alert' });
  let blocked = false;
  const open = h('a', { class: 'btn primary', rel: 'noopener noreferrer', target: '_blank', href: '#/propose', 'aria-disabled': 'false', onclick: (e) => { if (blocked) e.preventDefault(); } }, 'Open the form on GitHub');
  const copy = h('button', { class: 'btn', type: 'button' }, 'Copy as text');
  const draft = () => suggestionDraft({ record: rec, step, choice: Object.fromEntries(DIMENSIONS.map((d) => [d, query[d]])), revision: INDEX.fingerprint, title: title.querySelector('input').value, problem: problem.querySelector('textarea').value, wanted: wanted.querySelector('textarea').value });
  const refresh = () => {
    const d = draft(); const text = draftAsText(d);
    preview.textContent = text;
    const w = leakWarnings(text);
    const long = !w.length && !issueUrlFits(d);
    const msg = w.length ? `Do not send this: ${w.join('; ')}.` : long ? 'This is too long to open on GitHub in one step. Shorten it, or use “Copy as text” and paste it into a new GitHub issue.' : '';
    warn.hidden = !msg; warn.textContent = msg;
    blocked = Boolean(msg);
    open.setAttribute('href', blocked ? '#/propose' : issueUrl(d));
    open.setAttribute('aria-disabled', String(blocked));
  };
  for (const el of [title, problem, wanted]) el.addEventListener('input', refresh);
  copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(draftAsText(draft())); copy.textContent = 'Copied'; } catch { copy.textContent = 'Copy failed: select the text above'; } });
  chrome('propose', page(h('h1', {}, 'Propose a change'),
    h('p', { class: 'mut' }, 'Say what is wrong and what you want. The page adds only the screen, the state, the revision and the language. Nothing is sent from here: you see the exact public text first, then open GitHub to submit it (signing in to GitHub may be needed).'),
    rec ? h('p', {}, 'About: ', link(buildHash('record', { id: rec.id }), `${rec.id} · ${rec.title}`), step ? ` · step “${step.title}”` : '') : h('p', { class: 'note' }, 'Not about a particular journey? Fine. Or start from a journey step with “Suggest a change here”.'),
    h('form', { class: 'box', onsubmit: (e) => e.preventDefault() }, title, problem, wanted),
    h('div', { class: 'note' }, 'Public and permanent. Made-up data only. No real keys, passwords, chats, screenshots of real people, or details of an unfixed security problem: those go to private reporting (see the footer).'),
    h('h2', {}, 'Exactly what will be public'), preview, warn, h('div', { class: 'pager' }, open, copy)));
  refresh();
  document.title = 'Propose a change · Universe UX';
}

// ---- status board ----
// The hand-written part of every row comes from status/*.md; the state of each pull request comes from GitHub, read when
// the site was built (data/status-github.json). A row whose written state disagrees with GitHub says so.
const stTag = (s) => h('span', { class: `tag bs bs-${cls(s)}`, title: STATE_HELP[s] ?? s }, s);
const utc = (t) => (t ? String(t).replace('T', ' ').replace('Z', ' UTC') : 'never');
function ghLabel(p) {
  const g = GITHUB?.prs?.[p.key];
  if (!g) return 'not read';
  if (g.state === 'merged') return g.release ? (g.release.endsWith(' or earlier') ? `released: in ${g.release.replace(/ or earlier$/, '')}, first in it or an earlier tag (deploy not checked)` : `released: first in ${g.release} (deploy not checked)`) : g.release_unknown ? 'merged, release not read'
    : !TARGETS.includes(targetOf(g, p.repo)) ? (g.on_integration === true ? `merged: git shows it on ${REPOS[p.repo].integration} (target branch not known)` : 'merged, target branch not known: read again')
    : mergedOffMainLine(g, p.repo) ? `merged into a side branch only, not yet into ${REPOS[p.repo].integration}`
      : mergedIntoSideBranch(g, p.repo) && g.on_integration !== true ? `merged into a side branch; whether it reached ${REPOS[p.repo].integration} was not read`
      : p.repo === 'ux' ? 'merged into main (deploy not checked)' : 'merged, not in a release tag';
  if (g.state === 'closed') return 'closed without merging';
  if (g.state === 'issue') return `issue, ${g.issue_state}`;
  return g.head ? `${g.state} at ${g.head}` : g.state;
}
function prChip(ref, related) {
  const p = parsePrRef(ref);
  if (!p) return h('span', {}, ref);
  return h('span', { class: `pr${related ? ' rel' : ''}` },
    h('a', { href: prUrl(p), rel: 'noopener noreferrer', target: '_blank' }, `${REPOS[p.repo].name} #${p.n}`),
    h('span', { class: 'small mut' }, ` ${ghLabel(p)}${related ? ' · related' : ''}`));
}
function mockLink(ref) {
  const m = parseMockRef(ref);
  if (!m) return h('span', {}, ref);
  if (m.kind === 'record') {
    const r = BY_ID.get(m.id);
    const cur = CURRENCY.get(m.id);
    const flag = cur && cur.currency !== 'current' && cur.currency !== 'built' ? h('span', { class: `tag cur cur-${cls(cur.currency)}`, title: cur.why }, cur.currency) : null;
    return h('span', { class: 'mk' }, r ? recordLink(r, `${m.id} · ${r.title}`) : h('span', { class: 'mut' }, m.id), flag);
  }
  return h('span', { class: 'mk' }, h('a', { href: m.href, rel: 'noopener noreferrer', target: '_blank' }, m.label));
}
function currencyNote(id, named = null) {
  const c = CURRENCY.get(id);
  if (!c || c.currency === 'current') return null;
  return h('p', { class: `curnote cur-${cls(c.currency)}`, dir: 'auto' }, h('strong', {}, `${named ? named + ' ' : ''}Pictures ${c.currency}: `), c.why, ' ', link(buildHash('status', { query: { view: 'pictures' } }), 'All pictured journeys'));
}
function boardRow(it, e) {
  const lost = looksLost(it, e.state, e.tracking);
  const unclaimed = isUnclaimed(it, e.state, e.tracking);
  return h('tr', { id: it.id, 'data-key': it.id, class: lost ? 'lostrow' : unclaimed ? 'unclaimedrow' : undefined },
    h('td', { dir: 'auto', 'data-label': 'Item' }, h('div', { class: 't' }, it.title), h('div', { class: 'small mut' }, `${it.id} · owner: ${it.owner}`),
      unclaimed && it.queue ? h('div', { class: 'small' }, h('span', { class: 'tag unclaimed' }, 'unclaimed'), ` queued: ${it.queue}`) : null,
      it.unverified ? h('div', { class: 'small' }, h('span', { class: 'tag unv' }, 'UNVERIFIED'), ` ${it.unverified}`) : null,
      (it.mocks ?? []).length ? h('div', { class: 'small' }, (it.mocks ?? []).map(mockLink)) : null),
    h('td', { dir: 'auto', 'data-label': 'What he asked' }, it.asked, h('div', { class: 'small mut' }, it.asked_on)),
    h('td', { 'data-label': 'State' }, stTag(e.state),
      e.drift ? h('div', { class: 'small drift', title: 'The row says one thing and GitHub another. Update the row.' }, `written: ${e.handState}`) : null,
      e.source === 'github' ? h('div', { class: 'small mut' }, 'from GitHub') : null,
      it.shipped && !(it.prs ?? []).length ? h('div', { class: 'small mut', dir: 'auto' }, `shipped: ${it.shipped}`) : null,
      e.tracking === 'closed' ? h('div', { class: 'small drift' }, 'every PR closed without merging') : null,
      unreadNotice(e, GITHUB) ? h('div', { class: 'small mut' }, unreadNotice(e, GITHUB)) : null,
      lost ? h('div', { class: 'small lost' }, 'looks lost') : null),
    h('td', { 'data-label': 'Pull requests' }, [...(it.prs ?? []).map((r) => prChip(r, false)), ...(it.related ?? []).map((r) => prChip(r, true))]),
    h('td', { dir: 'auto', 'data-label': 'Waiting on' }, it.waiting_on),
    h('td', { dir: 'auto', 'data-label': 'Next step' }, it.next));
}
function statusPage(query) {
  const board = sortSections(DATA.board ?? []);
  const sections = board.filter((s) => (s.items ?? []).length);
  const pictures = board.filter((s) => (s.journeys ?? []).length);
  const want = BOARD_STATES.includes(query.state) ? query.state : '';
  const lostOnly = query.lost === '1';
  const unclaimedOnly = query.unclaimed === '1';
  const area = /^[A-L]$/.test(query.area ?? '') ? query.area : '';
  const c = countStates(sections, GITHUB);
  const read = readSummary(GITHUB);
  const q = (extra) => buildHash('status', { query: { state: want, area, lost: lostOnly ? '1' : '', unclaimed: unclaimedOnly ? '1' : '', ...extra } });
  const chips = h('div', { class: 'chips bsum', 'aria-label': 'Rows by state' },
    link(q({ state: '', lost: '', unclaimed: '' }), `All ${c.rows}`, !want && !lostOnly && !unclaimedOnly ? { class: 'on' } : {}),
    BOARD_STATES.map((s) => link(q({ state: s, lost: '', unclaimed: '' }), h('span', {}, stTag(s), ` ${c.by_state[s]}`), want === s ? { class: 'on' } : {})),
    link(q({ state: '', lost: '', unclaimed: '1' }), `Unclaimed ${c.unclaimed}`, unclaimedOnly ? { class: 'on lost' } : { class: 'lost', title: 'Nobody has accepted these. Queued rows say what they need and which issue to claim.' }),
    link(q({ state: '', lost: '1', unclaimed: '' }), `Looks lost ${c.lost}`, lostOnly ? { class: 'on lost' } : { class: 'lost', title: 'Unclaimed and not even queued.' }),
    c.drift ? h('span', { class: 'small drift', title: 'The written state of these rows disagrees with GitHub; the page shows GitHub\'s.' }, `${c.drift} row(s) to update`) : null);
  const letters = sections.map((s) => s.area).filter((a, i, all) => a && all.indexOf(a) === i).sort();
  const areas = h('div', { class: 'chips bsum', 'aria-label': 'Part of the product' }, link(q({ area: '' }), 'Every part', !area ? { class: 'on' } : {}),
    letters.map((a) => link(q({ area: a }), a, area === a ? { class: 'on' } : {})));
  const body = [];
  if (query.view === 'pictures') {
    for (const sec of pictures) {
      body.push(h('h2', {}, sec.title), h('p', { class: 'small mut' }, `Checked by hand ${utc(sec.read_at)}.`), sec.intro ? h('p', { class: 'mut', dir: 'auto' }, sec.intro) : null,
        h('div', { class: 'scroll' }, h('table', { class: 'board' },
          h('thead', {}, h('tr', {}, ['Journey', 'Pictures', 'Why', 'Look at instead'].map((t) => h('th', {}, t)))),
          h('tbody', {}, sec.journeys.map((j) => h('tr', { 'data-key': j.record }, h('td', { 'data-label': 'Journey' }, mockLink(j.record)), h('td', { 'data-label': 'Pictures' }, h('span', { class: `tag cur cur-${cls(j.currency)}` }, j.currency)), h('td', { dir: 'auto', 'data-label': 'Why' }, j.why), h('td', { 'data-label': 'Look at instead' }, (j.see ?? []).map(mockLink))))))));
    }
  } else {
    for (const sec of sections) {
      if (area && sec.area !== area) continue;
      const rows = (sec.items ?? []).map((it) => ({ it, e: effectiveState(it, GITHUB) })).filter(({ it, e }) => (!want || e.state === want) && (!lostOnly || looksLost(it, e.state, e.tracking)) && (!unclaimedOnly || isUnclaimed(it, e.state, e.tracking)));
      if (!rows.length) continue;
      const mocks = gatherMocks({ items: rows.map((r) => r.it) });
      body.push(h('section', { class: 'bsec', id: `sec-${sec.id}`, 'data-key': sec.id },
        h('h2', {}, sec.area ? `${sec.area} · ${sec.title}` : sec.title),
        h('p', { class: 'small mut' }, `Rows checked by hand ${utc(sec.read_at)}.`),
        sec.intro ? h('p', { class: 'mut', dir: 'auto' }, sec.intro) : null,
        mocks.length ? h('details', { class: 'mocks', open: sec.order === 1 ? true : undefined },
          h('summary', {}, `Pictures and mocks for this part, in one place (${mocks.length})`),
          h('ul', { class: 'list' }, mocks.map((m) => h('li', {}, mockLink(m.ref), h('span', { class: 'small mut' }, ` (${m.items.join(', ')})`))))) : null,
        h('div', { class: 'scroll' }, h('table', { class: 'board' },
          h('thead', {}, h('tr', {}, ['Item', 'What he asked', 'State', 'Pull requests', 'Waiting on', 'Next step'].map((t) => h('th', {}, t)))),
          h('tbody', {}, rows.map(({ it, e }) => boardRow(it, e)))))));
    }
    if (!body.length) body.push(h('p', { class: 'mut' }, 'No row matches.'));
  }
  const total = pictures.reduce((n, s) => n + s.journeys.length, 0);
  chrome('status', page(
    h('h1', {}, 'Status board'),
    h('p', { dir: 'auto' }, 'Every item Khalid asked for: where it stands, its pictures and pull requests, what it waits on and the next step. Discover first, then each part of the product.'),
    h('p', { class: 'small mut' }, `Rows are written by hand; each part says when its rows were last checked. Pull request state ${read}. `,
      link(`https://github.com/${REPO}/blob/main/status/README.md`, 'How to keep a row current', { rel: 'noopener noreferrer', target: '_blank' })),
    chips, areas,
    h('p', { class: 'small' }, query.view === 'pictures' ? link(buildHash('status', {}), '← Back to the board') : link(buildHash('status', { query: { view: 'pictures' } }), `Which pictured journeys are current or outdated (${total})`)),
    body));
  document.title = 'Status board · Universe UX';
}

function notFound(msg) { chrome('home', page(h('h1', {}, 'Not found'), h('p', {}, msg), link('#/', 'Back to the start'))); document.title = 'Not found · Universe UX'; }

function render() {
  const r = parseHash(location.hash);
  document.querySelector('.lb')?.remove();
  switch (r.route) {
    case 'area': return areaPage(r.id);
    case 'record': return recordPage(r.id);
    case 'journey': return journeyPage(r.id, r.step, r.query);
    case 'journeys': return journeysPage();
    case 'search': return searchPage(r.query);
    case 'changes': return changesPage();
    case 'queue': return queuePage(r.id);
    case 'compare': return comparePage({ h, link, chrome, labelTag, buildHash, notFound, REPO, suggestion: { asText: draftAsText, leak: leakWarnings, fits: issueUrlFits, url: issueUrl } }, r.id, r.query);
    case 'propose': return proposePage(r.query);
    case 'status': return statusPage(r.query);
    default: return homePage();
  }
}

document.addEventListener('keydown', (e) => {
  if (!window.__step || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '') || e.altKey || e.ctrlKey || e.metaKey) return;
  if (parseHash(location.hash).route !== 'journey') return;
  if (e.key === 'ArrowRight') window.__step.next?.(); else if (e.key === 'ArrowLeft') window.__step.prev?.();
});

// GitHub's state for the board, read at build time. Optional: a slow or missing file only delays the board's PR labels,
// never another page. Until it arrives (or after 8 seconds without it) the board shows written states and says so.
async function loadGithub() {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 8000);
  try {
    const r = await fetch('data/status-github.json', { signal: ctrl.signal });
    GITHUB = r.ok ? await r.json() : null;
  } catch { GITHUB = null; } finally { clearTimeout(timer); }
  if (!['status', 'changes'].includes(parseHash(location.hash).route)) return;
  // Loaded, missing or timed out: redraw the page so it stops saying "still loading", but keep what the reader was
  // doing: the focused link or control, the search box text and cursor, open lists, and the scroll position.
  const box = app.querySelector('form[role="search"] input');
  const keep = box ? { value: box.value, focused: document.activeElement === box, start: box.selectionStart, end: box.selectionEnd } : null;
  redrawKeepingPlace(app, document, render);
  const again = app.querySelector('form[role="search"] input');
  if (keep && again) {
    again.value = keep.value;
    if (keep.focused) { try { again.setSelectionRange(keep.start, keep.end); } catch { /* not every input type allows it */ } }
  }
}

async function boot() {
  try {
    const [records, index] = await Promise.all([fetch('data/records.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); }), fetch('data/index.json').then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })]);
    DATA = records; INDEX = index;
    for (const sec of DATA.board ?? []) for (const j of sec.journeys ?? []) CURRENCY.set(j.record, j);
    const unverified = new Map(index.records.map((r) => [r.id, r.unverified]));
    DATA.records.forEach((r) => { r.unverified = unverified.get(r.id) ?? false; });
    BY_ID = new Map(DATA.records.map((r) => [r.id, r]));
    SEARCH = buildSearchIndex(DATA);
    window.addEventListener('hashchange', render);
    render();
    loadGithub(); // only the status board and What's new use it, and no page waits for it
  } catch (e) {
    app.replaceChildren(h('main', { class: 'page' }, h('h1', {}, 'Could not load the records'), h('p', {}, 'The viewer reads data/records.json and data/index.json. Open it through a web server (npm run serve), not as a file.'), h('p', { class: 'mut small' }, String(e.message ?? e))));
  }
}
boot();
