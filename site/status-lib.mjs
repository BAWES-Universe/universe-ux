// The status board's logic: pure functions, no page and no network, shared by the viewer, the build and the tests.
// The hand-written part of every row lives in status/*.md. What GitHub knows (open, draft, merged, which release)
// is read at build time into data/status-github.json and laid over the rows here, so PR state is never typed by hand.

// The states a row can be in, in the order work moves. `parked` = held by the owner's own word; `dropped` = he ruled it out.
export const BOARD_STATES = ['asked', 'mocked', 'agreed', 'building', 'in review', 'merged', 'released', 'parked', 'dropped'];

export const STATE_HELP = {
  asked: 'He asked for it or reported it. No agreed design or picture yet.',
  mocked: 'A picture or mock exists. It waits for a yes or for agreement.',
  agreed: 'He said yes, or reviewers agreed. Nobody has opened a pull request.',
  building: 'Only draft pull requests so far, or work merged into a side branch that has not reached the integration branch yet.',
  'in review': 'At least one open pull request waits for checks, reviews or his merge.',
  merged: 'Merged (game universe-develop, Orbit develop, ux main), and not inside a version tag on the production branch. A merged ux PR stays here: its deploy is not checked.',
  released: 'Inside a version tag that is itself on the production branch (game universe, Orbit main). Whether the running site has it is not checked here.',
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
  return m ? { repo: m[1], n: Number(m[2]), key: `${m[1]}#${Number(m[2])}`, note: m[3] ?? '' } : null;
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
    let label = file;
    try { label = decodeURIComponent(file); } catch { /* a stray % in the name: show it as written */ }
    return { kind: 'github', href: s, label };
  }
  return null;
}

const RANK = { building: 0, 'in review': 1, merged: 2, released: 3 };

/**
 * What GitHub says about one PR, as a board state: draft -> building, open -> in review, merged -> merged or released
 * (released only when the merge commit sits inside a version tag on the production branch). Closed unmerged -> null.
 * A PR merged into a side branch (say, a stacked PR into another PR's branch) counts as building until git shows its
 * merge on the integration branch (`on_integration`); when that was not read, its state is unknown. A PR merged straight
 * into production and in no production tag is merged only when git shows it on the integration branch; else unknown. `gh` is the entry for that PR in data/status-github.json, or undefined when it was
 * not read; `repo` is game, orbit or ux.
 */
export function prBoardState(gh, repo) {
  if (!gh || !gh.state) return undefined;
  if (gh.state === 'draft') return 'building';
  if (gh.state === 'open') return 'in review';
  if (gh.state === 'merged') {
    if (gh.release) return 'released';
    if (gh.release_unknown) return undefined; // unknown release: never guess
    // Which branch it targeted is not known (an older read's ambiguous word, or no branch at all): never guess. Only git
    // showing the merge on the integration branch still proves `merged`, whatever the target was.
    if (!TARGETS.includes(targetOf(gh, repo))) return gh.on_integration === true ? 'merged' : undefined;
    if (mergedIntoSideBranch(gh, repo) && typeof gh.on_integration !== 'boolean') return undefined; // not read: never guess
    // Merged straight into production and in no production tag: `merged` means it reached the integration branch,
    // so it counts only when git shows it there. Otherwise (not there, or not read) the written state stands.
    if (mergedIntoProduction(gh, repo)) return gh.on_integration === true ? 'merged' : undefined;
    return mergedOffMainLine(gh, repo) ? 'building' : 'merged';
  }
  return null; // closed without merging, or an issue rather than a PR: says nothing about the row
}

export const TARGETS = ['integration', 'production', 'side'];

/**
 * The kind of branch a raw branch NAME is: 'integration', 'production' or 'side' (null when there is none). A name is
 * only ever compared with the repo's real branches, so a side branch called "integration" is still 'side'.
 */
export function baseKind(branch, repo) {
  const r = REPOS[repo];
  if (!r || typeof branch !== 'string' || !branch) return null;
  if (branch === r.integration) return 'integration'; // ux: main is both, and counts as integration
  if (branch === r.production) return 'production';
  return 'side';
}

/**
 * The kind of branch a PR targeted. The published read keeps it in `target` (never the branch's own name, which
 * anyone with access upstream can choose); an older read or a test may still carry the raw name in `base`.
 */
export function targetOf(gh, repo) {
  if (TARGETS.includes(gh?.target) || gh?.target === 'unknown') return gh.target;
  // A read from before `target` existed may hold either a raw name or a kind in `base`. The words of a kind that are
  // not this repo's real branch names cannot be told apart from a side branch of that name: 'unknown', never a guess.
  const r = REPOS[repo];
  if (r && TARGETS.includes(gh?.base) && gh.base !== r.integration && gh.base !== r.production) return 'unknown';
  return baseKind(gh?.base, repo);
}

/** True when a merged PR targeted a branch that is neither the repo's integration branch nor its production branch. */
export function mergedIntoSideBranch(gh, repo) {
  return Boolean(REPOS[repo] && gh?.state === 'merged' && targetOf(gh, repo) === 'side');
}

/** True when a merged PR targeted the production branch of a repo whose production and integration branches differ. */
export function mergedIntoProduction(gh, repo) {
  const r = REPOS[repo];
  return Boolean(r && r.production !== r.integration && gh?.state === 'merged' && targetOf(gh, repo) === 'production');
}

/** True when git shows that a side-branch merge has not reached the integration branch (still building). */
export function mergedOffMainLine(gh, repo) {
  return mergedIntoSideBranch(gh, repo) && gh.on_integration === false;
}

const BUILT = ['building', 'in review', 'merged', 'released'];

/**
 * What the row's own `prs` say, read from GitHub. `related` refs never count.
 *   tracking 'none'    no PR named
 *   tracking 'unknown' at least one PR was not read: never guess (unread lists them)
 *   tracking 'closed'  every PR was closed without merging: there is no live work
 *   tracking 'live'    auto = the least advanced state among the live PRs (closed ones are history)
 */
export function prTracking(item, github) {
  const prs = (item.prs ?? []).map(parsePrRef).filter(Boolean);
  const unread = []; const closed = [];
  let worst = null;
  for (const p of prs) {
    const s = prBoardState(github?.prs?.[p.key], p.repo);
    if (s === undefined) unread.push(p.key);
    else if (s === null) closed.push(p.key);
    else if (worst === null || RANK[s] < RANK[worst]) worst = s;
  }
  if (!prs.length) return { tracking: 'none', auto: null, unread, closed };
  if (unread.length) return { tracking: 'unknown', auto: undefined, unread, closed };
  if (worst === null) return { tracking: 'closed', auto: null, unread, closed };
  return { tracking: 'live', auto: worst, unread, closed };
}

/** The state GitHub implies for a row: a state, null when it has no live PR, undefined when a PR was not read. */
export function autoState(item, github) {
  const t = prTracking(item, github);
  return t.tracking === 'live' ? t.auto : t.tracking === 'unknown' ? undefined : null;
}

/**
 * The state a row shows. Rows with live PRs show GitHub's state. Parked and dropped stay as written. A row whose PRs
 * were all closed without merging keeps its written state but is flagged when that state claims work in progress.
 * A row with an unread PR shows its written state and says the PR state is unknown.
 */
export function effectiveState(item, github) {
  const t = prTracking(item, github);
  const base = { tracking: t.tracking, unread: t.unread, closed: t.closed, handState: item.state };
  if (item.state === 'parked' || item.state === 'dropped') return { ...base, state: item.state, source: 'hand', drift: false };
  if (t.tracking === 'live') return { ...base, state: t.auto, source: 'github', drift: t.auto !== item.state, github: t.auto };
  if (t.tracking === 'closed') return { ...base, state: item.state, source: 'hand', drift: BUILT.includes(item.state), github: 'closed without merging' };
  return { ...base, state: item.state, source: 'hand', drift: false };
}

/**
 * A row is unclaimed when nobody has accepted it (owner none) and no live PR moves it: either it is not built yet
 * (asked, mocked or agreed) with no PR, or every PR it names was closed without merging. Being queued (`queue`) does
 * not count as a claim. Pass `tracking` from effectiveState when GitHub was read.
 */
export function isUnclaimed(item, state = item.state, tracking) {
  const t = tracking ?? ((item.prs ?? []).length ? 'unknown' : 'none');
  if (state === 'parked' || state === 'dropped') return false;
  if (t === 'none' && !['asked', 'mocked', 'agreed'].includes(state)) return false;
  if (t !== 'none' && t !== 'closed') return false;
  const owner = String(item.owner ?? '').trim().toLowerCase();
  return owner === '' || owner === 'none';
}

/** A row looks lost when it is unclaimed and not even queued: nothing says what it needs or where to claim it. */
export function looksLost(item, state = item.state, tracking) {
  return isUnclaimed(item, state, tracking) && !String(item.queue ?? '').trim();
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
  let lost = 0; let drift = 0; let rows = 0; let unclaimed = 0;
  for (const sec of board) for (const it of sec.items ?? []) {
    const e = effectiveState(it, github);
    by[e.state]++; rows++;
    if (looksLost(it, e.state, e.tracking)) lost++;
    if (isUnclaimed(it, e.state, e.tracking)) unclaimed++;
    if (e.drift) drift++;
  }
  return { by_state: by, rows, lost, unclaimed, drift };
}

/** Board sections in display order (by `order`, then id). */
export const sortSections = (board) => [...board].sort((a, b) => (a.order ?? 99) - (b.order ?? 99) || (a.id < b.id ? -1 : 1));

// How current each pictured journey on this site is. The values a `journeys` entry may carry.
export const CURRENCY = ['current', 'built', 'outdated', 'on hold', 'superseded', 'unverified'];

/**
 * The per-row note for a row whose state stays written because a PR it names was not read (its state, or for a merged
 * PR its release). Shown once the GitHub read has settled: also after a failed read or one without a read time, never
 * while it is still loading (`github` undefined), when the page header already says rows show their written state.
 */
export function unreadNotice(e, github) {
  if (e.tracking !== 'unknown' || github === undefined) return null;
  return `PR state or release not read (${e.unread.join(', ')}), so this is the written state`;
}

/** The page header's words for the GitHub read: loading, failed, read at a time (maybe partly), or saved without a time. */
export function readSummary(github) {
  if (typeof github?.read_at === 'string' && github.read_at) return `read from GitHub ${github.read_at.replace('T', ' ').replace('Z', ' UTC')}${github.complete ? '' : ' (partly: ' + (github.errors ?? []).join('; ') + ')'}`;
  if (github === undefined) return 'is still loading, so rows show their written state for now';
  if (Object.keys(github?.prs ?? {}).length) return 'was saved without a read time; a row shows GitHub state only when every PR it names was read and not all of them were closed';
  return 'could not be read or loaded, so rows show their written state';
}

// ---- "What's new": what waits for a yes and what is being drawn, from the same rows ----

/** The states with no yes yet. Only a row in one of these can wait for a yes or be being drawn. */
export const UNANSWERED = ['asked', 'mocked'];

/** The ux issues and PRs a row names as its pictures. */
export const uxPictureRefs = (item) => (item.mocks ?? []).map(parsePrRef).filter((p) => p && p.repo === 'ux');

/**
 * True when the row waits on the owner. `waiting_on` is where a row says who or what it waits on, and the board names him
 * first: "Khalid ..." or "His ...". Anything else first (a redraw, a thread, a check) means the row waits on that.
 */
export const waitsOnOwner = (item) => /^(Khalid|His)\b/.test(String(item.waiting_on ?? '').trim());

/**
 * What "What's new" says above its lists while the GitHub read is not complete (loading, refused or partial), else null.
 * A refused read still carries a read time, so only `complete` tells. A refused read can list hundreds of errors, so
 * only the first is named here.
 */
export function newsReadNote(github) {
  if (github?.complete && github.read_at) return null;
  const errors = github?.errors ?? [];
  const brief = errors.length > 1 ? { ...github, errors: [errors[0], `and ${errors.length - 1} more`] } : github;
  return `Pull request state ${readSummary(brief)}. These lists may be wrong or incomplete.`;
}

/**
 * The two lists, newest first, built from the board and the GitHub read; nothing is typed for the page.
 *   drawing  a row with no yes yet whose pictures are still a draft ux PR
 *   waiting  any other row in `mocked` that waits on him: a picture exists and his yes is what is missing
 * A row that is `asked` with no draft picture is in neither: nothing says anyone is drawing it.
 * A row that names a PR the read does not hold yet is in neither too: that PR may be a draft, or may have moved the row
 * on. The page says the read is not complete, so nothing is guessed.
 * Each entry: { item, pictured, date, opened, target }. `opened` is true when `date` is the day the linked picture PR
 * opened, else it is the day he asked. `target` is { record } (on this site) or { href } (on GitHub).
 * `hasRecord(id)` says whether this site holds that record.
 */
export function newsLists(board, github, hasRecord = () => false) {
  const waiting = []; const drawing = [];
  const read = (p) => github?.prs?.[p.key];
  const newest = (refs) => [...refs].sort((a, b) => b.n - a.n)[0];
  for (const sec of board) for (const item of sec.items ?? []) {
    const { state, tracking } = effectiveState(item, github);
    if (!UNANSWERED.includes(state) || tracking === 'unknown') continue;
    const ux = uxPictureRefs(item);
    const draft = newest(ux.filter((p) => read(p)?.state === 'draft'));
    if (!draft && !github?.complete && ux.some((p) => !read(p))) continue;
    if (!draft && !(state === 'mocked' && waitsOnOwner(item))) continue;
    // Where the button goes, best first: the picture PR that is still draft or open, the journey on this site, a file or
    // a ux PR or issue holding the pictures, another GitHub reference, and last the row's own file on the board.
    const pr = draft ?? newest(ux.filter((p) => read(p)?.state === 'open'));
    const record = (item.mocks ?? []).map((m) => parseMockRef(m)).find((m) => m?.kind === 'record' && hasRecord(m.id));
    const file = (item.mocks ?? []).find((m) => GITHUB_URL.test(String(m).trim()));
    const other = newest(ux) ?? (item.mocks ?? []).map(parsePrRef).find(Boolean)
      ?? (item.related ?? []).map(parsePrRef).find((p) => p && p.repo === 'ux');
    let linked = pr ?? null; let target;
    if (pr) target = { href: prUrl(pr) };
    else if (record) target = { record: record.id };
    else if (file) target = { href: String(file).trim() };
    else if (other) { linked = other; target = { href: prUrl(other, other.repo === 'ux' ? 'issues' : 'pull') }; }
    else target = { href: `https://github.com/${REPOS.ux.full}/blob/main/${sec.path ?? `status/${sec.id}.md`}` };
    const opened = linked ? read(linked)?.opened : undefined;
    (draft ? drawing : waiting).push({ item, pictured: (item.mocks ?? []).length > 0, date: opened ?? item.asked_on, opened: Boolean(opened), target });
  }
  const order = (a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : a.item.id < b.item.id ? 1 : -1);
  return { waiting: waiting.sort(order), drawing: drawing.sort(order) };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2026-12-09" -> "9 Dec" (with the year when it is not `thisYear`). */
export function shortDay(date, thisYear) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(date));
  if (!m || !MONTHS[Number(m[2]) - 1]) return String(date);
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]}${thisYear && m[1] !== thisYear ? ` ${m[1]}` : ''}`;
}
