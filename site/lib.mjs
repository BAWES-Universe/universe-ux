// The viewer's logic with no page in it, so it can be tested in Node. app.js does the drawing.
// Nothing here ever builds HTML from record text: callers turn these plain values into DOM nodes with textContent.

export const STATUSES = ['Discovered', 'Observed', 'Interactive', 'Checked', 'Verified live'];
export const FLAGS = ['Missing', 'Stale', 'Approved exception', 'Unclassified'];
export const EVIDENCE_LABELS = ['CAPTURED', 'BUILT RENDER', 'RECONSTRUCTED', 'MOCK'];
export const MATURITIES = ['Today', 'Proposed', 'Candidate'];
export const REPO = 'BAWES-Universe/universe-ux';
export const DIMENSIONS = ['device', 'lang', 'role', 'state', 'network'];
export const DIMENSION_LABELS = { device: 'Width', lang: 'Picture language', role: 'Role', state: 'State', network: 'Network' };
const LANGUAGE_NAMES = { en: 'English', ar: 'Arabic' };

// Text size (build checklist line 9). `id` is what is remembered on the device and set on <html data-text-size>; style.css
// turns it into the --ts multiplier. Anything else read back from storage falls back to normal.
export const TEXT_SIZES = [
  { id: 'normal', label: 'A', name: 'Normal text' },
  { id: 'large', label: 'A+', name: 'Large text' },
  { id: 'larger', label: 'A++', name: 'Larger text' },
];
export const TEXT_SIZE_KEY = 'ux-text-size';
export function textSizeOf(stored) { return TEXT_SIZES.some((t) => t.id === stored) ? stored : 'normal'; }

// ---- routes: #/ , #/area/D , #/r/<id> , #/j/<id>/step?device=phone , #/search?q=x , #/changes , #/propose?... ----

export function parseHash(hash) {
  const raw = String(hash || '').replace(/^#/, '');
  const [pathPart, queryPart = ''] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean).map((p) => { try { return decodeURIComponent(p); } catch { return p; } });
  const query = {};
  for (const pair of queryPart.split('&')) {
    if (!pair) continue;
    const i = pair.indexOf('=');
    const k = i === -1 ? pair : pair.slice(0, i);
    const v = i === -1 ? '' : pair.slice(i + 1);
    try { query[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, ' ')); } catch { /* ignore a bad pair */ }
  }
  const [route = 'home', a, b] = parts;
  switch (route) {
    case 'area': return { route: 'area', id: /^[A-L]$/i.test(a ?? '') ? a.toUpperCase() : null, query };
    case 'r': return { route: 'record', id: a ?? null, query };
    case 'j': return { route: 'journey', id: a ?? null, step: b ?? null, query };
    case 'search': return { route: 'search', query };
    case 'changes': return { route: 'changes', query };
    case 'propose': return { route: 'propose', query };
    case 'journeys': return { route: 'journeys', query };
    case 'status': return { route: 'status', query };
    case 'queue': return { route: 'queue', id: a ?? null, query };
    case 'compare': return { route: 'compare', id: a ?? null, query };
    default: return { route: 'home', query };
  }
}

export function buildHash(route, params = {}) {
  const q = Object.entries(params.query ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
  const enc = encodeURIComponent;
  let path;
  switch (route) {
    case 'area': path = `/area/${enc(params.id)}`; break;
    case 'record': path = `/r/${enc(params.id)}`; break;
    case 'journey': path = `/j/${enc(params.id)}${params.step ? '/' + enc(params.step) : ''}`; break;
    case 'queue': path = `/queue${params.id ? '/' + enc(params.id) : ''}`; break;
    case 'compare': path = `/compare${params.id ? '/' + enc(params.id) : ''}`; break;
    case 'home': path = '/'; break;
    default: path = `/${route}`;
  }
  return `#${path}${q ? '?' + q : ''}`;
}

// ---- search: plain words, all words must appear, a word may be the start of a longer one ----

// Words keep their combining marks (Devanagari vowel signs, Thai tone marks) so they are not cut in pieces.
// Marks that are optional decoration are dropped, so a plain query still finds a fully marked word:
// Latin accents, Arabic vowel marks and Hebrew points.
const OPTIONAL_MARKS = /[\u0300-\u036f\u0591-\u05c7\u064b-\u065f\u0670]/g;
export function tokenize(text) {
  return String(text ?? '').toLowerCase().normalize('NFKD').replace(OPTIONAL_MARKS, '').match(/[\p{L}\p{N}\p{M}]+/gu) ?? [];
}

/** Build one searchable entry per record, queue item, import and area. */
export function buildSearchIndex(data) {
  const entries = [];
  const add = (type, id, title, fields, extra = {}) => {
    const weighted = [];
    for (const [text, weight] of fields) if (text) weighted.push({ tokens: tokenize(text), weight });
    entries.push({ type, id, title, weighted, ...extra });
  };
  for (const a of data.areas) add('area', a.id, `${a.id}. ${a.name}`, [[a.id, 20], [a.name, 10], [a.must_include, 2], [a.owner, 1]], { area: a.id });
  for (const r of data.records) {
    add('record', r.id, r.title, [
      [r.id, 30], [r.title, 10], [r.summary, 4], [r.kind, 2], [r.status, 2], [r.maturity, 2], [(r.flags ?? []).join(' '), 2], [r.epic, 2], [(r.evidence ?? []).map((e) => e.label).join(' '), 1],
      [(r.steps ?? []).map((s) => `${s.title} ${s.text} ${s.expected ?? ''}`).join(' '), 3], [(r.unknowns ?? []).map((u) => u.text).join(' '), 2], [r.body, 1],
    ], { area: r.area, kind: r.kind, status: r.status, maturity: r.maturity ?? null });
  }
  for (const q of data.queue ?? []) add('queue', q.id, `${q.id} · ${q.title}`, [[q.id, 30], [q.title, 10], [q.next_action, 3], [q.type, 2], [q.body, 1]], { area: q.area ?? null });
  for (const i of data.imports ?? []) add('import', i.id, `${i.id} · ${i.title}`, [[i.id, 30], [i.title, 10], [i.pack, 2], [i.body, 1]]);
  return entries;
}

export function search(entries, query, filters = {}) {
  const words = tokenize(query);
  if (!words.length) return [];
  const out = [];
  for (const e of entries) {
    if (filters.area && e.area !== filters.area) continue;
    if (filters.type && e.type !== filters.type) continue;
    if (filters.kind && e.kind !== filters.kind) continue;
    let score = 0; let ok = true;
    for (const w of words) {
      let best = 0;
      for (const f of e.weighted) {
        for (const t of f.tokens) {
          if (t === w) best = Math.max(best, f.weight * 3);
          else if (t.startsWith(w)) best = Math.max(best, f.weight * 2);
          else if (w.length >= 3 && t.includes(w)) best = Math.max(best, f.weight);
        }
      }
      if (!best) { ok = false; break; }
      score += best;
    }
    if (ok) out.push({ ...e, score });
  }
  return out.sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1));
}

// ---- journeys: pictures for a step under the chosen controls, and switching between Today / Proposed / Candidate ----

/** Values seen across a journey's frames for each control, in first-seen order. A picture language already chosen stays offered on a journey that has no picture in it, so switching version does not drop it. */
export function controlValues(journey, chosen = {}) {
  const out = Object.fromEntries(DIMENSIONS.map((d) => [d, []]));
  for (const s of journey.steps ?? []) for (const f of s.frames ?? []) for (const d of DIMENSIONS) if (f[d] && !out[d].includes(f[d])) out[d].push(f[d]);
  if (Object.hasOwn(LANGUAGE_NAMES, chosen.lang) && !out.lang.includes(chosen.lang)) out.lang.push(chosen.lang);
  return out;
}

/** Frames of a step that fit the chosen controls. A frame that does not name a value fits any choice. */
export function pickFrames(step, choice) {
  const frames = step?.frames ?? [];
  const fits = (f, strict) => DIMENSIONS.every((d) => !choice[d] || (strict ? f[d] === choice[d] : !f[d] || f[d] === choice[d]));
  const name = (lang) => (Object.hasOwn(LANGUAGE_NAMES, lang) ? LANGUAGE_NAMES[lang] : lang);
  // A frame with no language marked stays usable, but it is never passed off as a picture in the chosen language.
  const unmarked = (shown) => (choice.lang && shown.some((f) => !f.lang) ? `A picture shown here has no language marked, so it may not be in ${name(choice.lang)}.` : null);
  const say = (...notes) => notes.filter(Boolean).join(' ') || null;
  const exact = frames.filter((f) => fits(f, false));
  if (exact.length) return { frames: exact, note: unmarked(exact) };
  if (!frames.length) return { frames: [], note: null };
  // A missing translation is named, with the language shown in its place. The choice itself is left as it is for the next step.
  const inLang = frames.filter((f) => !choice.lang || !f.lang || f.lang === choice.lang);
  if (!inLang.length) {
    const shown = frames.some((f) => f.lang === 'en') ? 'en' : frames[0].lang;
    const other = pickFrames(step, { ...choice, lang: shown });
    return { frames: other.frames, note: say(`No ${name(choice.lang)} picture for this step. Showing ${name(shown)}.`, other.note) };
  }
  const which = choice.lang && inLang.every((f) => f.lang === choice.lang) ? `${name(choice.lang)} ` : '';
  const left = !which && inLang.length < frames.length ? ' that is not marked as another language' : '';
  return { frames: inLang, note: say(`There is no picture for this combination, so every ${which}picture for this step${left} is shown.`, unmarked(inLang)) };
}

/** The journeys that make up one journey across maturities: itself plus its counterparts, keyed by maturity. */
export function maturityGroup(byId, id) {
  const self = byId.get(id);
  if (!self) return {};
  const group = {};
  const put = (r) => { if (r && r.kind === 'journey') group[r.maturity ?? 'unset'] = r; };
  put(self);
  for (const c of self.counterparts ?? []) put(byId.get(c));
  for (const other of byId.values()) if (other.kind === 'journey' && (other.counterparts ?? []).includes(id)) put(other);
  return group;
}

/** Where to land when switching to another maturity at the same step. */
export function switchMaturity(fromJourney, stepId, toJourney) {
  const steps = toJourney.steps ?? [];
  const same = steps.find((s) => s.id === stepId);
  if (same) return { stepId, message: null };
  const from = (fromJourney.steps ?? []).find((s) => s.id === stepId);
  const moved = from?.moved_to && steps.find((s) => s.id === from.moved_to);
  if (moved) return { stepId: moved.id, message: `This step moved: in ${toJourney.maturity ?? 'the other version'} it is "${moved.title}".` };
  const note = from?.no_equal ? ` ${from.no_equal}` : '';
  return { stepId: steps[0]?.id ?? null, message: `This step has no equal in ${toJourney.maturity ?? 'the other version'}.${note} Showing its first step.` };
}

// ---- coverage ----

export function statusSegments(byStatus) {
  const total = STATUSES.reduce((n, s) => n + (byStatus[s] ?? 0), 0);
  return STATUSES.map((s) => ({ status: s, count: byStatus[s] ?? 0, share: total ? (byStatus[s] ?? 0) / total : 0 }));
}

// ---- a small, safe markdown reader: returns plain blocks, never HTML ----

export function parseMarkdown(src) {
  // Every kind of line end (including a lone CR, U+2028 and U+2029) splits lines, so no line can hide a heading from its own pattern.
  const lines = String(src ?? '').split(/\r\n|[\r\n\u2028\u2029]/);
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (/^\s*$/.test(line)) { i++; continue; }
    const fence = /^\s*(```|~~~)\s*(\S*)/.exec(line);
    if (fence) {
      const body = []; i++;
      while (i < lines.length && !/^\s*(```|~~~)\s*$/.test(lines[i])) body.push(lines[i++]);
      i++;
      blocks.push({ type: 'code', text: body.join('\n') });
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) { blocks.push({ type: 'heading', level: h[1].length, inline: parseInline(h[2]) }); i++; continue; }
    if (/^\s*>\s?/.test(line)) { const q = []; while (i < lines.length && /^\s*>\s?/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, '')); blocks.push({ type: 'quote', inline: parseInline(q.join(' ')) }); continue; }
    if (/^\s*[-*+]\s+/.test(line) || /^\s*\d+[.)]\s+/.test(line)) {
      const ordered = /^\s*\d+[.)]\s+/.test(line); const items = [];
      while (i < lines.length && (/^\s*[-*+]\s+/.test(lines[i]) || /^\s*\d+[.)]\s+/.test(lines[i]))) items.push(parseInline(lines[i++].replace(/^\s*(?:[-*+]|\d+[.)])\s+/, '')));
      blocks.push({ type: 'list', ordered, items });
      continue;
    }
    if (/^\s*\|.*\|\s*$/.test(line) && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1] ?? '')) {
      const cells = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
      const head = cells(line); i += 2; const rows = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) rows.push(cells(lines[i++]).map(parseInline));
      blocks.push({ type: 'table', head: head.map(parseInline), rows });
      continue;
    }
    const para = [lines[i++]]; // always takes the current line, so a line that matches no block can never stall the loop
    while (i < lines.length && !/^\s*$/.test(lines[i]) && !/^(#{1,6}\s|\s*(```|~~~)|\s*>\s?|\s*[-*+]\s+|\s*\d+[.)]\s+)/.test(lines[i])) para.push(lines[i++]);
    blocks.push({ type: 'paragraph', inline: parseInline(para.join(' ')) });
  }
  return blocks;
}

/** Inline pieces: text, strong, em, code, link. A link is kept only when it is https or a #/ route. */
export function parseInline(text) {
  const out = []; let rest = String(text ?? '');
  const re = /\*\*([^*]+)\*\*|__([^_]+)__|\*([^*\s][^*]*)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\)/;
  while (rest) {
    const m = re.exec(rest);
    if (!m) { out.push({ t: 'text', v: rest }); break; }
    if (m.index) out.push({ t: 'text', v: rest.slice(0, m.index) });
    if (m[1] ?? m[2]) out.push({ t: 'strong', v: m[1] ?? m[2] });
    else if (m[3]) out.push({ t: 'em', v: m[3] });
    else if (m[4]) out.push({ t: 'code', v: m[4] });
    else {
      const href = m[6];
      if (/^https:\/\/[^\s]+$/i.test(href) || /^#\//.test(href)) out.push({ t: 'link', v: m[5], href });
      else out.push({ t: 'text', v: m[5] });
    }
    rest = rest.slice(m.index + m[0].length);
  }
  return out;
}

// ---- Suggest: the exact public text, before anything is sent ----

const AREA_OPTIONS = {
  A: 'A. Opening and coming back', B: 'B. Chats and messages', C: 'C. People', D: 'D. Bricks', E: 'E. Apps and computers', F: 'F. Rooms and the map',
  G: 'G. Voice and video', H: 'H. Making and sharing', I: 'I. Orbit, account and administration', J: 'J. Money, keys and usage', K: 'K. Helping build Universe', L: 'L. Foundations',
};

/** Only the screen, the state, the revision and the language are added by the page; the person writes the rest. */
export function suggestionDraft({ record, step, choice = {}, revision, title = '', problem = '', wanted = '' }) {
  const where = [
    record ? `${record.id} · ${record.title}` : null,
    step ? `step "${step.title}" (${step.id})` : null,
    record?.maturity ? `version: ${record.maturity}` : null,
    choice.device ? `width: ${choice.device}` : null,
    choice.lang ? `language: ${choice.lang}` : null,
    choice.role ? `role: ${choice.role}` : null,
    choice.state ? `state: ${choice.state}` : null,
    revision ? `records revision: ${revision}` : null,
  ].filter(Boolean).join('; ');
  return { template: 'proposal.yml', area: record ? AREA_OPTIONS[record.area] ?? '' : '', title: `[Proposal] ${title}`.trim(), where, problem, wanted };
}

// A last, cheap check for things that must never go in a public issue. The CI scan is the real one.
const LEAK_HINTS = [
  [/\b(?:sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16}|AIza[0-9A-Za-z_-]{35}|xox[abprs]-[A-Za-z0-9-]{10,})/, 'it looks like it contains a key or token'],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, 'it contains a private key'],
  [/[A-Za-z0-9._%+-]+@(?!example\.(?:com|org|net)\b)[A-Za-z0-9-]+\.[A-Za-z]{2,}/, 'it looks like it contains a real email address (use name@example.com)'],
];
export function leakWarnings(text) { return LEAK_HINTS.filter(([re]) => re.test(text)).map(([, msg]) => msg); }

export function issueUrl(draft) {
  const p = new URLSearchParams({ template: draft.template, title: draft.title });
  for (const k of ['area', 'where', 'problem', 'wanted']) if (draft[k]) p.set(k, draft[k]);
  return `https://github.com/${REPO}/issues/new?${p.toString()}`;
}
// GitHub refuses very long addresses (HTTP 414), and non-Latin text grows about nine times when encoded.
// Past this length the page asks for a shorter text, or the copy button, instead of a link that would fail.
export const ISSUE_URL_LIMIT = 6000;
export const issueUrlFits = (draft) => issueUrl(draft).length <= ISSUE_URL_LIMIT;
export function draftAsText(draft) {
  return `${draft.title}\n\nArea: ${draft.area}\n\nWhere: ${draft.where}\n\nThe problem today:\n${draft.problem}\n\nThe result you want:\n${draft.wanted}\n`;
}

// ---- "What's new": the pictured journeys on this site, by day ----

const LEAD_ORDER = ['Proposed', 'Candidate', 'Today', 'Unreviewed']; // a superseded drawing is not news
const framesOfJourney = (j) => (j.steps ?? []).flatMap((s) => s.frames ?? []).filter((f) => f.image);

/** Every journey linked to this one through counterparts, directly or through another, in either direction. */
function linkedJourneys(byId, start) {
  const found = new Map([[start.id, start]]);
  for (const r of found.values()) {
    const named = (r.counterparts ?? []).map((id) => byId.get(id));
    const naming = [...byId.values()].filter((o) => (o.counterparts ?? []).includes(r.id));
    for (const o of [...named, ...naming]) if (o?.kind === 'journey') found.set(o.id, o);
  }
  return [...found.values()];
}

/**
 * Pictured journeys as cards, grouped by day, newest first. One card per journey group (Today and Proposed together),
 * led by the Proposed side; a superseded drawing gets no card. A record holds no "added to the site" date, so the day is the newest date on the group:
 * recorded, updated, evidence or picture. `shots` are up to three of the lead's pictures: phone ones first, and for a
 * proposed lead its own drawings before the captured screens it reuses.
 */
export function journeyDays(byId) {
  const pictured = [...byId.values()].filter((r) => r.kind === 'journey' && framesOfJourney(r).length);
  const seen = new Set(); const cards = [];
  for (const m of LEAD_ORDER) {
    for (const j of pictured.filter((r) => (r.maturity ?? 'Unreviewed') === m).sort((a, b) => (a.id < b.id ? 1 : -1))) {
      if (seen.has(j.id)) continue;
      const group = linkedJourneys(byId, j);
      for (const o of group) seen.add(o.id);
      const date = group.flatMap((r) => [r.recorded, r.updated, ...(r.evidence ?? []).map((e) => e.date), ...framesOfJourney(r).map((f) => f.date)])
        .filter((d) => /^\d{4}-\d{2}-\d{2}/.test(String(d ?? ''))).map((d) => String(d).slice(0, 10)).sort().at(-1) ?? '';
      const proposed = j.maturity === 'Proposed' || j.maturity === 'Candidate';
      const rank = (f) => (/phone/.test(f.device ?? '') ? 0 : 4) + (f.lang && f.lang !== 'en' ? 2 : 0) + (proposed && f.label === 'CAPTURED' ? 1 : 0);
      const unique = [...new Map(framesOfJourney(j).map((f) => [f.image, f])).values()];
      const best = [...unique].sort((a, b) => rank(a) - rank(b)).slice(0, 3);
      const shots = unique.filter((f) => best.includes(f)); // in the journey's own order
      const sides = ['Today', 'Proposed', 'Candidate'].filter((side) => group.some((r) => r.maturity === side));
      cards.push({ journey: j, date, shots, sides });
    }
  }
  cards.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.journey.id < b.journey.id ? 1 : -1));
  const days = [];
  for (const c of cards) {
    if (days.at(-1)?.date !== c.date) days.push({ date: c.date, cards: [] });
    days.at(-1).cards.push(c);
  }
  return days;
}

/** The year dates are read against: the newest journey day's, else this year's, so an older year is always said. */
export const referenceYear = (days, now = new Date()) => days[0]?.date.slice(0, 4) || String(now.getFullYear());

// ---- keeping the reader's place when a page is drawn again ----
const CONTROLS = 'a[href], button, input, select, textarea, summary';
const keyOf = (el) => el.closest('[data-key]')?.getAttribute('data-key') ?? null;
const regionOf = (el) => el.closest('header, main, footer')?.tagName ?? null;
const groupOf = (el) => el.closest('[aria-label]')?.getAttribute('aria-label') ?? null;
// The controls a redrawn `el` could be: same region, same card or row, same kind.
const likely = (root, spot) => [...root.querySelectorAll(CONTROLS)].filter((el) => !el.disabled && regionOf(el) === spot.region && keyOf(el) === spot.key);
const sameLink = (el, spot) => el.tagName === spot.tag && spot.href !== null && el.getAttribute('href') === spot.href;
const sameText = (el, spot) => el.tagName === spot.tag && el.textContent === spot.text && groupOf(el) === spot.group;

function focusSpot(root, el) {
  if (!el || el === root || !root.contains(el)) return null;
  const spot = { key: keyOf(el), region: regionOf(el), group: groupOf(el), tag: el.tagName, href: el.getAttribute('href'), text: el.textContent };
  const same = spot.href !== null ? sameLink : sameText;
  return { ...spot, n: Math.max(0, likely(root, spot).filter((x) => same(x, spot)).indexOf(el)) };
}

// The same link, else the same words, else (the card's button changed) the first control of the same card or row.
function findSpot(root, spot) {
  const all = likely(root, spot);
  for (const same of [sameLink, sameText]) {
    const hits = all.filter((el) => same(el, spot));
    if (hits.length) return hits[Math.min(spot.n, hits.length - 1)];
  }
  return spot.key === null ? null : all[0] ?? null;
}

/**
 * Runs `redraw` (which replaces what is inside `root`) and puts keyboard focus back where it was, with open lists left
 * open. When the link or card it was on is gone, focus goes to the page's main part, never back to the top of the
 * document. The page stays scrolled where it was, except that a focused control that was on screen stays at the same
 * height when rows appear above it. Focus is left alone when it was not inside the page.
 */
export function redrawKeepingPlace(root, doc, redraw, win = doc.defaultView) {
  const spot = focusSpot(root, doc.activeElement);
  const y = win?.scrollY;
  const top = spot ? doc.activeElement.getBoundingClientRect?.().top : undefined;
  const onScreen = top >= 0 && top < win?.innerHeight;
  const open = new Map([...root.querySelectorAll('details')].map((d) => [keyOf(d), d.open]));
  redraw();
  for (const d of root.querySelectorAll('details')) if (open.has(keyOf(d))) d.open = open.get(keyOf(d));
  win?.scrollTo(0, y);
  if (!spot) return;
  const found = findSpot(root, spot);
  const target = found ?? root.querySelector('main');
  if (!found) target?.setAttribute('tabindex', '-1');
  target?.focus({ preventScroll: true });
  if (found && onScreen) win.scrollBy(0, found.getBoundingClientRect().top - top);
}
