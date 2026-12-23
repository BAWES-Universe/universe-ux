// Reads what GitHub knows about every pull request the status board names: draft, open, merged or closed, and, for a
// merged one, the first version tag on the production branch that holds its merge commit. Read-only, public REST API.
// A token is used only when one is in the environment (GITHUB_TOKEN or GH_TOKEN); without one GitHub allows 60 reads
// an hour, which this stays under for a board of this size. Nothing is written to GitHub. Never throws: a failed read is
// listed under `errors` and the board shows the hand-written state for those rows.

import { REPOS, UNANSWERED, parsePrRef, uxPictureRefs, baseKind, targetOf } from '../../site/status-lib.mjs';

const API = 'https://api.github.com';
/**
 * Which reader wrote a read. Raise it whenever a field's meaning changes, so a saved read from an older reader is
 * never trusted for what it could not tell. Reader 3: merged PRs carry base, release_unknown, on_integration, and a
 * release tag is named first only when proven.
 */
export const READER = 3;
const SEMVER = /^v(\d+)\.(\d+)\.(\d+)$/;

/**
 * Every PR key the board names, grouped by repo: { game: Set(2292, ...), ... }. That is `prs` and `related`, plus the
 * ux picture references of rows with no yes yet, so "What's new" can tell a draft picture from a ready one.
 * `pictures: false` leaves those out: the work PRs alone.
 */
export function boardPrNumbers(board, { pictures = true } = {}) {
  const by = {};
  for (const sec of board) for (const it of (sec.data ?? sec).items ?? []) {
    const refs = [...(it.prs ?? []), ...(it.related ?? [])].map(parsePrRef);
    if (pictures && UNANSWERED.includes(it.state)) refs.push(...uxPictureRefs(it));
    for (const p of refs) if (p) (by[p.repo] ??= new Set()).add(p.n);
  }
  return by;
}

function prState(pr) {
  if (pr.merged_at) return 'merged';
  if (pr.state === 'closed') return 'closed';
  return pr.draft ? 'draft' : 'open';
}

/**
 * @param board   loaded status sections (as from loadAll().board, or plain section objects)
 * @param opts    { token, fetchImpl, maxTags (default 4), maxListPages (default 5), timeoutMs (default 15000), now }
 */
export async function readGithubState(board, opts = {}) {
  const token = opts.token ?? process.env.GITHUB_TOKEN ?? process.env.GH_TOKEN ?? '';
  const fetchImpl = opts.fetchImpl ?? fetch;
  const maxTags = opts.maxTags ?? 4;
  const maxListPages = opts.maxListPages ?? 5;
  const timeoutMs = opts.timeoutMs ?? 15000;
  // One budget for the whole read, so a slow GitHub cannot hold a build or the drift job past its own limit.
  const deadline = Date.now() + (opts.totalMs ?? 120000);
  const OUT_OF_TIME = 'GitHub read stopped: its time budget ran out, so the rest was not read';
  const out = { reader: READER, read_at: (opts.now ?? new Date()).toISOString().slice(0, 16) + 'Z', complete: true, calls: 0, calls_by: {}, errors: [], repos: {}, prs: {} };
  // Work PRs first, then what only a picture reference names, so a picture read can never use up time or requests
  // that the board's states rest on.
  const work = boardPrNumbers(board, { pictures: false });
  const pictureOnly = Object.fromEntries(Object.entries(boardPrNumbers(board))
    .map(([repo, ns]) => [repo, new Set([...ns].filter((n) => !work[repo]?.has(n)))]).filter(([, ns]) => ns.size));
  const listed = new Map(); // a page the first pass listed is not asked for again

  let current = '';
  const get = async (path) => {
    if (listed.has(path)) return listed.get(path);
    const left = deadline - Date.now();
    if (left <= 0) throw new Error(OUT_OF_TIME);
    out.calls++;
    // Reads per repo and kind, so the report shows where the hourly budget goes (60 without a token).
    const kind = /\/compare\//.test(path) ? 'compare' : /\/tags\?/.test(path) ? 'tags' : /\?/.test(path) ? 'list' : 'single';
    const by = (out.calls_by[current] ??= {});
    by[kind] = (by[kind] ?? 0) + 1;
    const ctrl = new AbortController();
    // The read stops at whichever comes first: this request's own limit or what is left of the whole budget.
    // Say which one stopped it, so a budget that ran out on the last read is reported as the budget.
    const byBudget = left <= timeoutMs;
    const timer = setTimeout(() => ctrl.abort(), Math.min(timeoutMs, left));
    try {
      const res = await fetchImpl(`${API}${path}`, { signal: ctrl.signal, headers: { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28', 'user-agent': 'universe-ux-status-board', ...(token ? { authorization: `Bearer ${token}` } : {}) } });
      if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${shown(path)}`);
      const body = await res.json();
      if (kind === 'list') listed.set(path, body);
      return body;
    } catch (e) {
      if (!ctrl.signal.aborted) throw e;
      throw new Error(byBudget ? OUT_OF_TIME : `GitHub did not answer within ${Math.round(timeoutMs / 1000)} s for ${shown(path)}`);
    } finally { clearTimeout(timer); }
  };
  const fail = (e) => {
    out.complete = false;
    const msg = String(e?.message ?? e).slice(0, 200);
    if (!out.errors.includes(msg)) out.errors.push(msg); // the time-budget stop is listed once, not once per read
  };

  for (const [repo, numbers] of [work, pictureOnly].flatMap((by) => Object.entries(by))) {
    current = repo;
    const r = REPOS[repo];
    const found = new Map();
    try {
      // Recently updated PRs first: one list read covers a hundred of them.
      for (let page = 1; page <= maxListPages && found.size < numbers.size; page++) {
        const list = await get(`/repos/${r.full}/pulls?state=all&sort=updated&direction=desc&per_page=100&page=${page}`);
        for (const pr of list) if (numbers.has(pr.number)) found.set(pr.number, pr);
        if (list.length < 100) break;
      }
      // A `related` ref may name an issue (for example the claimable issue of a row): the issue list covers those.
      for (let page = 1; page <= maxListPages && found.size < numbers.size; page++) {
        const list = await get(`/repos/${r.full}/issues?state=all&sort=updated&direction=desc&per_page=100&page=${page}`);
        for (const it of list) if (numbers.has(it.number) && !found.has(it.number) && !it.pull_request) found.set(it.number, { ...it, is_issue: true });
        if (list.length < 100) break;
      }
    } catch (e) { fail(e); }
    // Anything still unresolved: read it as an issue first (that works for issues and PRs alike), then the PR fields.
    // A failure stays with that one reference.
    for (const n of numbers) {
      if (found.has(n)) continue;
      try {
        const it = await get(`/repos/${r.full}/issues/${n}`);
        found.set(n, it.pull_request ? await get(`/repos/${r.full}/pulls/${n}`) : { ...it, is_issue: true });
      } catch (e) { fail(e); }
    }

    // Which version tag first holds each merge commit, counting only tags that are themselves on the production
    // branch (a tag cut on a side branch proves nothing). Game and Orbit only: ux has no version tags, and a merge to
    // its main is not proof that the site deployed, so a merged ux PR stays `merged`.
    // Each merged PR ends with release = a tag, release = null only when it is proven not to be in any production tag,
    // or release_unknown = true when the reads could not tell (then the board keeps the row's written state).
    const release = new Map(); const unknown = new Set();
    const merged = [...found.values()].filter((pr) => !pr.is_issue && pr.merged_at && pr.merge_commit_sha);
    out.repos[repo] = { production: r.production, tags_read: [], tags_not_on_production: [] };
    let firstProven = false;
    if (merged.length && repo !== 'ux') {
      try {
        // Every tag page (GitHub does not promise an order), so the newest version tag is never missed.
        // Each tag is compared by the commit it named when the list was read, so a tag moved during the read cannot
        // pass one check as the old commit and another as the new one. Labels keep the tag's name.
        const names = []; const at = new Map();
        for (let page = 1; page <= 10; page++) {
          const list = await get(`/repos/${r.full}/tags?per_page=100&page=${page}`);
          for (const t of list) { names.push(t.name); if (/^[0-9a-f]{40}$/.test(String(t.commit?.sha ?? ''))) at.set(t.name, t.commit.sha); }
          if (list.length < 100) break;
          if (page === 10) throw new Error(`more than 1000 tags in ${r.full}: release not read`);
        }
        const tags = names.filter((n) => SEMVER.test(n))
          .sort((a, b) => { const x = SEMVER.exec(a).slice(1).map(Number), y = SEMVER.exec(b).slice(1).map(Number); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; });
        const recent = [];
        // A tag listed without its commit cannot be pinned: a move during the read could go unseen, so no release
        // claim rests on it. The read stops here for this repo and its merges keep their written state.
        const ref = (tag) => { const sha = at.get(tag); if (!sha) throw new Error(`${repo}: tag ${tag} was listed without its commit, so releases were not read`); return sha; };
        // Production tags older than the window are not read. Only a linear window with nothing left out lets
        // "not in the newest tag" stand for "in no production tag"; otherwise the production branch must say so.
        let unchecked = tags.length;
        for (const tag of tags.reverse()) {
          if (recent.length > maxTags) break;
          unchecked--;
          // The production branch holds the tag when it is ahead of it or the same commit.
          const cmp = await get(`/repos/${r.full}/compare/${ref(tag)}...${encodeURIComponent(r.production)}?per_page=1`);
          if (cmp.status === 'ahead' || cmp.status === 'identical') recent.unshift(tag);
          else out.repos[repo].tags_not_on_production.push(tag);
        }
        // A range longer than the page cap is listed only in part: then "not between the tags read" proves nothing.
        let capped = false; let nonLinear = false;
        for (let i = 1; i < recent.length; i++) {
          for (let page = 1; page <= 10; page++) {
            const cmp = await get(`/repos/${r.full}/compare/${ref(recent[i - 1])}...${ref(recent[i])}?per_page=100&page=${page}`);
            // Each newer production tag should hold the older one. If not, "not in the newest" proves nothing.
            if (page === 1 && cmp.status && cmp.status !== 'ahead' && cmp.status !== 'identical') nonLinear = true;
            for (const c of cmp.commits ?? []) if (!release.has(c.sha)) release.set(c.sha, recent[i]);
            if ((cmp.commits ?? []).length < 100) break;
            if (page === 10) capped = true;
          }
          out.repos[repo].tags_read.push(recent[i]);
        }
        // A tag is named as the FIRST that holds a merge only when every production tag was read and they form one
        // line. Off one line, a commit listed between two tags may already sit in an older tag (in A and C, not in B,
        // so B...C lists it); with older tags left unread, one of them may hold it. Either way the merge is released,
        // but the label says "or earlier" (applied when the result is written, so a later failed read cannot skip it).
        firstProven = !nonLinear && !unchecked;
        // A merge not found between the tags read: ask git, never the clock (commit times can be out of order).
        // One paged compare lists every integration-branch commit the newest production tag does not hold; a merge in
        // that list is proven not released. Any other merge is checked on its own against the newest tag.
        const newest = recent[recent.length - 1];
        const notInNewest = new Set();
        const rest = merged.filter((pr) => !release.has(pr.merge_commit_sha));
        if (newest && rest.length) {
          try {
            for (let page = 1; page <= 10; page++) {
              const cmp = await get(`/repos/${r.full}/compare/${ref(newest)}...${encodeURIComponent(r.integration)}?per_page=100&page=${page}`);
              for (const c of cmp.commits ?? []) notInNewest.add(c.sha);
              if ((cmp.commits ?? []).length < 100) break;
            }
          } catch (e) { fail(e); } // the single checks below still decide each merge
        }
        if (!newest && rest.length) fail(`${repo}: no version tag on ${r.production} was found, so releases were not read`);
        if (nonLinear && rest.length) fail(`${repo}: the production version tags do not follow one line, so a merge missing from the newest one was not dated`);
        // Not in the newest tag. Proven unreleased when the tags read are one line and none was left out, or when the
        // production branch itself does not hold the merge (every production tag is on that branch). Else unknown.
        // One paged compare lists every integration-branch commit the production branch lacks: a merge in it needs no
        // read of its own. Read once, only when a merge needs it.
        let offProduction;
        const offProductionSet = async () => {
          if (offProduction) return offProduction;
          offProduction = new Set();
          try {
            for (let page = 1; page <= 10; page++) {
              const cmp = await get(`/repos/${r.full}/compare/${encodeURIComponent(r.production)}...${encodeURIComponent(r.integration)}?per_page=100&page=${page}`);
              for (const c of cmp.commits ?? []) offProduction.add(c.sha);
              if ((cmp.commits ?? []).length < 100) break;
            }
          } catch (e) { fail(e); } // the single reads below still decide each merge
          return offProduction;
        };
        const notInAnyTag = async (pr) => {
          if (nonLinear) { unknown.add(pr.number); return; }
          if (!unchecked) return;
          if ((await offProductionSet()).has(pr.merge_commit_sha)) return;
          try {
            const cmp = await get(`/repos/${r.full}/compare/${pr.merge_commit_sha}...${encodeURIComponent(r.production)}?per_page=1`);
            if (cmp.status === 'ahead' || cmp.status === 'identical') unknown.add(pr.number); // an older tag may hold it
          } catch (e) { fail(e); unknown.add(pr.number); }
        };
        for (const pr of rest) {
          if (!newest) { unknown.add(pr.number); continue; }
          if (notInNewest.has(pr.merge_commit_sha)) { await notInAnyTag(pr); continue; }
          try {
            const cmp = await get(`/repos/${r.full}/compare/${pr.merge_commit_sha}...${ref(newest)}?per_page=1`);
            if (cmp.status !== 'ahead' && cmp.status !== 'identical') { await notInAnyTag(pr); continue; }
          } catch (e) { fail(e); unknown.add(pr.number); continue; }
          // In the newest tag. Every range was listed in full, so it is in the oldest tag read or an earlier one.
          // A range was cut short: only an ancestry check on the oldest tag proves that; otherwise say the newest.
          if (recent.length === 1) { release.set(pr.merge_commit_sha, newest); continue; }
          if (!capped) { release.set(pr.merge_commit_sha, `${recent[0]} or earlier`); continue; }
          let inOldest = false;
          try {
            const old = await get(`/repos/${r.full}/compare/${pr.merge_commit_sha}...${ref(recent[0])}?per_page=1`);
            inOldest = old.status === 'ahead' || old.status === 'identical';
          } catch (e) { fail(e); }
          release.set(pr.merge_commit_sha, `${inOldest ? recent[0] : newest} or earlier`);
        }
      } catch (e) { fail(e); for (const pr of merged) if (!release.has(pr.merge_commit_sha)) unknown.add(pr.number); }
    }
    // A PR merged into a side branch, or straight into production, counts as merged only once git shows its merge on
    // the integration branch (say, after the parent PR merged, or after production was merged back), whatever branch
    // it first targeted. One read each; there are rarely any.
    const onIntegration = new Map();
    for (const pr of found.values()) {
      const base = pr.base?.ref;
      if (pr.is_issue || !pr.merged_at || !pr.merge_commit_sha || !base || base === r.integration) continue;
      if (release.has(pr.merge_commit_sha)) continue; // in a production tag: released either way
      try {
        const cmp = await get(`/repos/${r.full}/compare/${pr.merge_commit_sha}...${encodeURIComponent(r.integration)}?per_page=1`);
        onIntegration.set(pr.number, cmp.status === 'ahead' || cmp.status === 'identical');
      } catch (e) { fail(e); }
    }
    for (const [n, pr] of found) {
      if (pr.is_issue) { out.prs[`${repo}#${n}`] = { state: 'issue', issue_state: pr.state, merged_at: null, release: null }; continue; }
      const state = prState(pr);
      out.prs[`${repo}#${n}`] = {
        // No title: nothing on the board shows it, and text anyone can edit upstream is not republished unreviewed.
        state,
        merged_at: pr.merged_at ?? null,
        // The branch it targets: a PR merged into a side branch has not reached the integration branch yet.
        // Only the kind of branch ('integration', 'production', 'side'), never its name: names are chosen upstream.
        target: baseKind(pr.base?.ref, repo),
        // The live head of an open or draft PR, so evidence can be compared with the revision it covered.
        head: state === 'open' || state === 'draft' ? String(pr.head?.sha ?? '').slice(0, 7) || null : null,
        // The day a ux PR opened: "What's new" says it beside a picture that waits.
        ...(repo === 'ux' && /^\d{4}-\d{2}-\d{2}T/.test(String(pr.created_at)) ? { opened: String(pr.created_at).slice(0, 10) } : {}),
        release: state === 'merged' && repo !== 'ux' ? releaseLabel(release.get(pr.merge_commit_sha), firstProven) : null,
        ...(state === 'merged' && unknown.has(n) ? { release_unknown: true } : {}),
        ...(onIntegration.has(n) ? { on_integration: onIntegration.get(n) } : {}),
      };
    }
  }
  return out;
}

/** A request path as a diagnostic shows it: a compare names no commit or branch, only that it was an ancestry check. */
function shown(path) {
  const p = path.split('?')[0];
  return p.replace(/\/compare\/.*$/, '/compare (an ancestry check)');
}

/** Every board reference a diagnostic names: `game#12` or a GitHub path such as /repos/<owner>/<repo>/issues/12. */
function refsIn(msg) {
  const keys = [];
  for (const m of msg.matchAll(/\b(game|orbit|ux)#(\d+)/g)) keys.push(`${m[1]}#${Number(m[2])}`);
  for (const m of msg.matchAll(/\/repos\/([^/\s]+\/[^/\s?]+)\/(?:issues|pulls)\/(\d+)/g)) {
    const repo = Object.keys(REPOS).find((k) => REPOS[k].full === m[1]);
    keys.push(repo ? `${repo}#${Number(m[2])}` : `${m[1]}#${m[2]}`);
  }
  return keys;
}

/** The tag as written, or "<tag> or earlier" when that tag is not proven the first to hold the merge. */
function releaseLabel(tag, firstProven) {
  if (!tag) return null;
  return firstProven || tag.endsWith(' or earlier') ? tag : `${tag} or earlier`;
}

const PR_FIELDS = ['state', 'issue_state', 'merged_at', 'target', 'on_integration', 'head', 'opened', 'release', 'release_unknown'];

/**
 * A GitHub read cut down to what the current board names, field by field, before it is published or trusted.
 * A saved read from an older board cannot publish entries the board no longer names, and a saved read made before a
 * PR was added cannot claim to be complete: the missing PR is listed under `errors` and `complete` becomes false.
 * Every repo the board can name (REPOS) is public, so nothing here is more than an anonymous visitor can read.
 */
export function scopeToBoard(gh, board) {
  const wanted = boardPrNumbers(board);
  // A saved diagnostic that names a reference the board no longer holds is left out, so taking a reference off the
  // board withdraws it from the next build too. The board's own gaps are worked out again below.
  const named = new Set(Object.entries(wanted).flatMap(([repo, ns]) => [...ns].map((n) => `${repo}#${n}`)));
  const callsBy = Object.fromEntries(Object.entries(gh?.calls_by ?? {}).filter(([k]) => k in REPOS).map(([k, v]) => [k, Object.fromEntries(Object.entries(v ?? {}).map(([a, b]) => [String(a).slice(0, 20), Number(b) || 0]))]));
  // A saved read from an older reader (or one that names none) cannot tell "not released" from "not checked", nor
  // a side-branch merge from one on the integration branch, and early readers counted tags that were not on the
  // production branch: its merged PRs keep their written state. Open, draft and closed states are still used.
  const current = gh?.reader === READER;
  const out = { reader: current ? READER : null, read_at: gh?.read_at ?? null, complete: Boolean(gh?.complete), calls: Number(gh?.calls ?? 0), calls_by: callsBy, errors: (Array.isArray(gh?.errors) ? gh.errors : []).map((e) => String(e).slice(0, 200)).filter((e) => refsIn(e).every((k) => named.has(k)) && !/\b[0-9a-f]{40}\b/.test(e)), repos: {}, prs: {} };
  const missing = []; const stale = [];
  for (const [repo, numbers] of Object.entries(wanted)) {
    if (gh?.repos?.[repo]) {
      const r = gh.repos[repo];
      const list = (v) => (Array.isArray(v) ? v : []).map(String); // a malformed saved field never throws
      out.repos[repo] = { production: REPOS[repo].production, tags_read: list(r.tags_read), tags_not_on_production: list(r.tags_not_on_production) };
    }
    for (const n of numbers) {
      const key = `${repo}#${n}`;
      const e = gh?.prs?.[key];
      if (!e || typeof e !== 'object' || Array.isArray(e)) { missing.push(key); continue; }
      const entry = Object.fromEntries(PR_FIELDS.filter((f) => f in e).map((f) => [f, e[f]]));
      // The kind of branch only: a stored kind is kept, an older read's raw name is mapped, and the name never leaves.
      if ('target' in e || 'base' in e) entry.target = targetOf(e, repo);
      if (!current && entry.state === 'merged') { entry.release = null; entry.release_unknown = true; stale.push(key); }
      out.prs[key] = entry;
    }
  }
  // With or without a read time: an older reader's merged PRs are never vouched for. The guidance comes before the
  // names, so the 200-character cut can only shorten the list.
  if (stale.length) {
    out.complete = false;
    out.errors.push(`made by an older reader: make a fresh read. ${stale.length} merged PR(s) not trusted: ${stale.join(', ')}`.slice(0, 200));
  }
  // Any read that claims to be one (a read time, or complete) is incomplete when the board names a PR it lacks.
  if (missing.length && (gh?.read_at || gh?.complete)) {
    out.complete = false;
    out.errors.push(`not in this read (named on the board after it was made, or not found): ${missing.join(', ')}`.slice(0, 200));
  }
  return out;
}

/** The board rows whose hand-written state disagrees with GitHub, for the drift report. */
export function driftRows(board, github, effectiveState) {
  const rows = [];
  for (const sec of board) for (const it of (sec.data ?? sec).items ?? []) {
    const e = effectiveState(it, github);
    if (e.drift) rows.push({ section: (sec.data ?? sec).id, id: it.id, title: it.title, written: it.state, github: e.github ?? e.state });
  }
  return rows;
}

/**
 * True when all that could not be read are picture references that only "What's new" uses: the ux pictures of rows
 * with no yes yet, not also named in `prs` or `related`. The comparison below does not rest on them.
 */
function onlyPicturesUnread(board, gh) {
  const items = board.flatMap((sec) => (sec.data ?? sec).items ?? []);
  const work = new Set(items.flatMap((it) => [...(it.prs ?? []), ...(it.related ?? [])].map(parsePrRef)).filter(Boolean).map((p) => p.key));
  const pictures = new Set(items.filter((it) => UNANSWERED.includes(it.state)).flatMap(uxPictureRefs).map((p) => p.key).filter((k) => !work.has(k)));
  const errors = gh.errors ?? [];
  return errors.length > 0 && [...work].every((k) => gh.prs?.[k]) && errors.every((e) => { const refs = refsIn(e); return refs.length > 0 && refs.every((k) => pictures.has(k)); });
}

/** The drift report as markdown lines. A partial read never claims agreement for rows it could not compare. */
export function driftReport(board, gh, effectiveState, countStates, boardProblems = []) {
  const drift = driftRows(board, gh, effectiveState);
  const c = countStates(board.map((b) => b.data ?? b), gh);
  const partial = !gh.complete && !onlyPicturesUnread(board, gh);
  const broken = boardProblems.length > 0;
  // Rows whose PR state is unknown (not read, or read but inconclusive) were not compared, whatever `complete` says.
  const uncompared = board.flatMap((sec) => ((sec.data ?? sec).items ?? []).filter((it) => effectiveState(it, gh).tracking === 'unknown').map((it) => it.id));
  return [
    `### Status board, GitHub read at ${gh.read_at ?? 'never'} (${gh.calls ?? 0} reads${gh.complete ? '' : ', INCOMPLETE'})`,
    '',
    ...(Object.keys(gh.calls_by ?? {}).length ? [`Reads: ${Object.entries(gh.calls_by).map(([repo, k]) => `${repo} ${Object.entries(k).map(([a, b]) => `${a} ${b}`).join(', ')}`).join('; ')}.`, ''] : []),
    `Rows ${c.rows}: ${Object.entries(c.by_state).map(([k, v]) => `${k} ${v}`).join(', ')}. Unclaimed: ${c.unclaimed} (queued ${c.unclaimed - c.lost}). Looks lost: ${c.lost}.`,
    '',
    ...(broken ? [`**The board itself has ${boardProblems.length} problem(s), so agreement is not claimed.** A section that fails its checks is left out of the GitHub read and every count below until it is fixed (\`npm run validate\`):`,
      ...boardProblems.map((p) => `- ${p.file}${p.path ? ' ' + p.path : ''}: ${p.message}`), ''] : []),
    drift.length ? `**${drift.length} row(s) say one thing and GitHub another.** Update the row's \`state\` (and its waiting and next step):`
      : broken ? 'No difference was found in the sections that passed their checks.'
      : uncompared.length ? `**Agreement could not be verified for ${uncompared.length} row(s)** (${uncompared.join(', ')}): their PR state is unknown, so they keep their written state. No difference was found in the rows that were compared.`
      : partial ? '**Agreement could not be verified:** GitHub was only partly read, so rows with an unread PR were not compared. No difference was found in the rows that were read.'
        : 'Every row with a PR agrees with GitHub.',
    ...drift.map((d) => `- ${d.id} (${d.section}) "${d.title}": written \`${d.written}\`, GitHub says \`${d.github}\``),
    ...(drift.length && (partial || uncompared.length) ? ['', `Rows whose PR state is unknown were not compared${uncompared.length ? ` (${uncompared.join(', ')})` : ''}, so there may be more.`] : []),
    ...((gh.errors ?? []).length ? ['', 'Not read:', ...gh.errors.map((e) => `- ${e}`)] : []),
  ];
}
