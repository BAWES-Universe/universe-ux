// Regenerates handbook/approvals.md from the issues labelled `decision`
// (guide section 2 and section 5). No dependencies. Never hand-edit the output.
//
// The issue body is the original record and is never edited here. A later comment
// supersedes it only when that comment is recorded: it starts with the shared-login
// byline, names `recorded_by`, names this decision's stable ID, says what it
// `Supersedes`, and has a time. Comments without that structure are not authority.
// A comment that tries to correct a row but is not recorded, and recorded comments
// that disagree at the same time, leave the row `unresolved` (not a grant).
//
// Owner words and other chat text are not copied. The publication choice in guide
// section 5 is still open, so this index publishes only the public fields below.
//
// Usage: npm run approvals            (reads the public GitHub API)
//        GITHUB_TOKEN=... npm run approvals   (optional, for a higher rate limit)
//        node tools/generate-approvals.mjs --from issues.json   (offline)
//
// `--from` is a JSON array of issue objects. Each may include `thread`, an array of
// `{ body, created_at }` in GitHub comment shape. The live path fills `thread` from
// the comments API. The issue body in that file is left unchanged.
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = process.env.APPROVALS_REPO || 'BAWES-Universe/universe-ux';
const OUT = new URL('../handbook/approvals.md', import.meta.url);
const BYLINE = /^Posted by .+ via the shared login \(not proof of identity\)$/;
const PUBLIC_KEYS = ['status', 'when', 'verification', 'build'];

export function field(body, name) {
  const re = new RegExp(`^\\|\\s*\`?${name}\`?\\s*\\|\\s*(.*?)\\s*\\|\\s*$`, 'mi');
  const m = (body || '').match(re);
  return m ? m[1].trim() : '';
}

const cell = (s) => (s || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');

function firstLine(body) {
  const line = (body || '').split(/\r?\n/).find((l) => l.trim());
  return line ? line.trim() : '';
}

function decisionId(issue) {
  return field(issue.body, 'Stable decision ID').replace(/`/g, '') || `#${issue.number}`;
}

// Public fields a recorded comment may replace. Owner words are never read.
function correctionOf(body) {
  return {
    id: field(body, 'Stable decision ID').replace(/`/g, ''),
    status: field(body, 'Status'),
    when: field(body, 'owner_channel'),
    verification: field(body, 'Verification'),
    build: field(body, 'Build'),
    supersedes: field(body, 'Supersedes'),
    recordedBy: field(body, 'recorded_by'),
  };
}

function isCorrectionAttempt(fields) {
  return PUBLIC_KEYS.some((key) => fields[key]) || Boolean(fields.supersedes);
}

function isRecorded(fields, id, comment) {
  return BYLINE.test(firstLine(comment.body))
    && Boolean(fields.recordedBy)
    && fields.id === id
    && Boolean(fields.supersedes)
    && Boolean(comment.created_at)
    && isCorrectionAttempt(fields);
}

function applyGroup(base, group) {
  const conflict = new Set();
  for (const key of PUBLIC_KEYS) {
    const values = [...new Set(group.map((item) => item[key]).filter(Boolean))];
    if (values.length > 1) conflict.add(key);
  }
  for (const key of PUBLIC_KEYS) {
    if (conflict.has(key)) {
      base[key] = 'unresolved';
      continue;
    }
    const value = group.map((item) => item[key]).find(Boolean);
    if (value) base[key] = value;
  }
  return conflict.size > 0;
}

// Last recorded public fields, plus whether a correction is still unresolved.
export function effectiveDecision(issue) {
  const id = decisionId(issue);
  const base = {
    status: field(issue.body, 'Status'),
    when: field(issue.body, 'owner_channel'),
    verification: field(issue.body, 'Verification'),
    build: field(issue.body, 'Build'),
  };
  const thread = Array.isArray(issue.thread) ? issue.thread : [];
  let unresolved = false;
  let applied = false;
  const recorded = [];
  for (const comment of thread) {
    const fields = correctionOf(comment.body || '');
    if (!isCorrectionAttempt(fields)) continue;
    if (!isRecorded(fields, id, comment)) {
      unresolved = true;
      continue;
    }
    recorded.push({ ...fields, at: comment.created_at });
  }
  const byTime = new Map();
  for (const item of recorded) {
    if (!byTime.has(item.at)) byTime.set(item.at, []);
    byTime.get(item.at).push(item);
  }
  for (const at of [...byTime.keys()].sort()) {
    if (applyGroup(base, byTime.get(at))) unresolved = true;
    else applied = true;
  }
  // An unverifiable correction is not a grant, and neither is the body it failed to replace.
  if (unresolved && !applied) base.status = 'unresolved';
  const corrections = unresolved ? 'unresolved' : applied ? 'applied' : 'none';
  return { ...base, corrections };
}

export function indexDecisions(issues, repo = REPO) {
  const rows = issues.map((issue) => {
    const effect = effectiveDecision(issue);
    const labels = issue.labels || [];
    return {
      id: decisionId(issue),
      title: (issue.title || '').replace(/^Decision\s+\S+?(\s*\(proposed\))?:\s*/, ''),
      ...effect,
      state: issue.state,
      number: issue.number,
      url: issue.html_url,
      imported: labels.some((label) => (label.name || label) === 'imported from Claude notes'),
    };
  }).sort((a, b) => a.id.localeCompare(b.id));

  const lines = [
    '# Approvals index (generated)',
    '',
    `Generated by \`tools/generate-approvals.mjs\` from the issues labelled \`decision\` in ${repo}. **Do not edit by hand**: a correction is a new comment that supersedes (guide section 5), then run \`npm run approvals\`. The decision issues are the record; this file is only an index (guide section 2).`,
    '',
    'A comment supersedes a row only when it is recorded: the shared-login byline, a named `recorded_by`, this decision\'s stable ID, a `Supersedes` value, and a time. Any other correction stays `unresolved` and is not a grant. Comments that are not corrections are ignored. His short decision words stay on the decision issue and are not copied here while the publication choice (guide section 5) is open.',
    '',
    `Decisions: ${rows.length}. Imported from Claude notes: ${rows.filter((row) => row.imported).length}. Proposed: ${rows.filter((row) => /proposed/i.test(row.status)).length}. Unresolved corrections: ${rows.filter((row) => row.corrections === 'unresolved').length}.`,
    '',
    '| Decision ID | What | Status | Owner channel and time | Verification | Build | Corrections | Issue |',
    '|---|---|---|---|---|---|---|---|',
    ...rows.map((row) => `| \`${cell(row.id)}\` | ${cell(row.title)} | ${cell(row.status)}${row.state === 'closed' ? ' (issue closed)' : ''} | ${cell(row.when)} | ${cell(row.verification)} | ${cell(row.build)} | ${cell(row.corrections)} | [#${row.number}](${row.url}) |`),
    '',
  ];
  return lines.join('\n');
}

async function fetchJson(url, headers) {
  const res = await fetch(url, { headers });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  return res.json();
}

async function loadIssues() {
  const from = process.argv.indexOf('--from');
  if (from > -1) return JSON.parse(await readFile(process.argv[from + 1], 'utf8'));
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'universe-ux-approvals' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const issues = [];
  for (let page = 1; ; page++) {
    const batch = await fetchJson(`https://api.github.com/repos/${REPO}/issues?labels=decision&state=all&per_page=100&page=${page}`, headers);
    issues.push(...batch);
    if (batch.length < 100) break;
  }
  const decisions = issues.filter((issue) => !issue.pull_request);
  for (const issue of decisions) {
    const thread = [];
    for (let page = 1; ; page++) {
      const batch = await fetchJson(`https://api.github.com/repos/${REPO}/issues/${issue.number}/comments?per_page=100&page=${page}`, headers);
      thread.push(...batch);
      if (batch.length < 100) break;
    }
    issue.thread = thread;
  }
  return decisions;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const issues = await loadIssues();
  const markdown = indexDecisions(issues);
  await writeFile(OUT, markdown);
  const unresolved = (markdown.match(/\| unresolved \|/g) || []).length;
  console.log(`approvals.md: ${issues.length} decisions, ${unresolved} unresolved`);
}
