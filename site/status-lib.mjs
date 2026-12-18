// The status board's logic: pure functions, no page and no network, shared by the viewer, the build and the tests.
// The hand-written part of every row lives in status/*.md. What GitHub knows (open, draft, merged, which release)
// is read at build time into data/status-github.json and laid over the rows here, so PR state is never typed by hand.

// The states a row can be in, in the order work moves. `parked` = held by the owner's own word; `dropped` = he ruled it out.
export const BOARD_STATES = ['asked', 'mocked', 'agreed', 'building', 'in review', 'merged', 'released', 'parked', 'dropped'];

export const STATE_HELP = {
  asked: 'He asked for it or reported it. No agreed design or picture yet.',
  mocked: 'A picture or mock exists. It waits for a yes or for agreement.',
  agreed: 'He said yes, or reviewers agreed. Nobody has opened a pull request.',
  building: 'Only draft pull requests so far.',
  'in review': 'At least one open pull request waits for checks, reviews or his merge.',
  merged: 'Merged into the integration branch (game universe-develop, Orbit develop). Not on the production branch yet.',
  released: 'On the production branch inside a version tag. Whether the running site has it is not checked here.',
  parked: 'Held by his own word. The row says when it may move.',
  dropped: 'Ruled out.',
};

export const REPOS = {
  game: { full: 'BAWES-Universe/workadventure-universe', name: 'game', integration: 'universe-develop', production: 'universe' },
  orbit: { full: 'BAWES-Universe/workadventure-universe-admin', name: 'Orbit', integration: 'develop', production: 'main' },
  ux: { full: 'BAWES-Universe/universe-ux', name: 'ux', integration: 'main', production: 'main' },
};

export const PR_REF = /^(game|orbit|ux)#(\d{1,6})(?:\s+(.*))?$/;
export const RECORD_REF = /^[A-L]-(J|S|ST|TR)\d{2,3}$/;
export const ARTIFACT_REF = /^artifact:([A-Za-z0-9]{10,40})$/;
export const GITHUB_URL = /^https:\/\/github\.com\/BAWES-Universe\/[A-Za-z0-9._-]+\/[^\s<>"']+$/;

/** "game#2292 open (stacked)" -> { repo: 'game', n: 2292, key: 'game#2292', note: 'open (stacked)' } or null. */
export function parsePrRef(ref) {
  const m = PR_REF.exec(String(ref).trim());
  return m ? { repo: m[1], n: Number(m[2]), key: `${m[1]}#${m[2]}`, note: m[3] ?? '' } : null;
}

export const prUrl = (p, kind = 'pull') => `https://github.com/${REPOS[p.repo].full}/${kind}/${p.n}`;

/** What one mock reference points at: a record on this site, a ux issue or PR, a claude.ai artifact, or a GitHub file. */
export function parseMockRef(ref) {
  const s = String(ref).trim();
  if (RECORD_REF.test(s)) return { kind: 'record', id: s };
  const pr = parsePrRef(s);
  if (pr && pr.repo === 'ux') return { kind: 'ux', n: pr.n, href: `https://github.com/${REPOS.ux.full}/issues/${pr.n}`, label: `ux #${pr.n}` };
  if (pr) return { kind: 'github', href: prUrl(pr, 'issues'), label: `${REPOS[pr.repo].name} #${pr.n}` };
  const a = ARTIFACT_REF.exec(s);
  if (a) return { kind: 'artifact', href: `https://claude.ai/artifact/${a[1]}`, label: 'claude.ai mock (owner sign-in)' };
  if (GITHUB_URL.test(s)) {
    const file = s.split('/').pop();
    return { kind: 'github', href: s, label: decodeURIComponent(file) };
  }
  return null;
}

const RANK = { building: 0, 'in review': 1, merged: 2, released: 3 };

/**
 * What GitHub says about one PR, as a board state: draft -> building, open -> in review, merged -> merged or released
 * (released only when the merge commit sits inside a version tag on the production branch). Closed unmerged -> null.
 * `gh` is the entry for that PR in data/status-github.json, or undefined when it was not read.
 */
export function prBoardState(gh) {
  if (!gh || !gh.state) return undefined;
  if (gh.state === 'draft') return 'building';
  if (gh.state === 'open') return 'in review';
  if (gh.state === 'merged') return gh.release ? 'released' : 'merged';
  return null; // closed without merging: says nothing about the row
}

/**
 * The state GitHub implies for a row from its `prs` (the least advanced of its live PRs), or undefined when GitHub
 * was not read for every PR, or null when the row has no live PR. `related` refs never count.
 */
export function autoState(item, github) {
  const prs = (item.prs ?? []).map(parsePrRef).filter(Boolean);
  if (!prs.length) return null;
  let worst = null;
  for (const p of prs) {
    const s = prBoardState(github?.prs?.[p.key]);
    if (s === undefined) return undefined; // not read: never guess
    if (s === null) continue;
    if (worst === null || RANK[s] < RANK[worst]) worst = s;
  }
  return worst;
}

/** The state a row shows: GitHub's for rows with PRs (when read), else the hand-written state. Parked and dropped stay. */
export function effectiveState(item, github) {
  if (item.state === 'parked' || item.state === 'dropped') return { state: item.state, source: 'hand', drift: false };
  const auto = autoState(item, github);
  if (auto) return { state: auto, source: 'github', drift: auto !== item.state, handState: item.state };
  return { state: item.state, source: 'hand', drift: false };
}

/** A row looks lost when it is not built yet (asked, mocked or agreed), nobody owns it and it has no PR. */
export function looksLost(item, state = item.state) {
  if (!['asked', 'mocked', 'agreed'].includes(state)) return false;
  const owner = String(item.owner ?? '').trim().toLowerCase();
  return (item.prs ?? []).length === 0 && (owner === '' || owner === 'none');
}

/** Every mock named by a section's rows, once, in the order first named. */
export function gatherMocks(section) {
  const seen = new Map();
  for (const it of section.items ?? []) for (const ref of it.mocks ?? []) if (!seen.has(ref)) seen.set(ref, []);
  for (const it of section.items ?? []) for (const ref of it.mocks ?? []) seen.get(ref).push(it.id);
  return [...seen.entries()].map(([ref, items]) => ({ ref, items }));
}

/** Count rows per effective state over the whole board (all states listed, zeros included), plus lost rows. */
export function countStates(board, github) {
  const by = Object.fromEntries(BOARD_STATES.map((s) => [s, 0]));
  let lost = 0; let drift = 0; let rows = 0;
  for (const sec of board) for (const it of sec.items ?? []) {
    const e = effectiveState(it, github);
    by[e.state]++; rows++;
    if (looksLost(it, e.state)) lost++;
    if (e.drift) drift++;
  }
  return { by_state: by, rows, lost, drift };
}

/** Board sections in display order (by `order`, then id). */
export const sortSections = (board) => [...board].sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || (a.id < b.id ? -1 : 1));

// How current each pictured journey on this site is. The values a `journeys` entry may carry.
export const CURRENCY = ['current', 'built', 'outdated', 'on hold', 'superseded', 'unverified'];
