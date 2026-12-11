// Regenerates handbook/approvals.md from the issues labelled `decision`.
// No dependencies. Never hand-edit the output.
//
// This file is a navigation index only: decision ID, title, and issue link.
// Status, verification, owner words, and corrections stay on the decision issue.
// This generator does not decide whether a comment supersedes anything.
//
// Usage: npm run approvals
//        GITHUB_TOKEN=... npm run approvals
//        node tools/generate-approvals.mjs --from issues.json
import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO = process.env.APPROVALS_REPO || 'BAWES-Universe/universe-ux';
const OUT = new URL('../handbook/approvals.md', import.meta.url);

// The one line in the output that changes every time the file is regenerated.
// It is a read stamp, not content: `tools/check-approvals.mjs` ignores it, so a
// stale index still shows up as drift. APPROVALS_NOW lets a caller pin it.
export function stamp(now = process.env.APPROVALS_NOW || new Date().toISOString()) {
  return String(now).replace(/\.\d{3}Z$/, 'Z');
}

export function field(body, name) {
  const re = new RegExp(`^\\|\\s*\`?${name}\`?\\s*\\|\\s*(.*?)\\s*\\|\\s*$`, 'mi');
  const m = (body || '').match(re);
  return m ? m[1].trim() : '';
}

const cell = (s) => (s || '').replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');

function decisionId(issue) {
  return field(issue.body, 'Stable decision ID').replace(/`/g, '') || `#${issue.number}`;
}

function titleOf(issue) {
  return (issue.title || '').replace(/^Decision\s+\S+?(\s*\(proposed\))?:\s*/, '');
}

// Navigation rows only. Issue bodies are read for the stable ID and are not modified.
export function indexDecisions(issues, repo = REPO, at = stamp()) {
  const rows = issues.map((issue) => ({
    id: decisionId(issue),
    title: titleOf(issue),
    number: issue.number,
    url: issue.html_url,
  })).sort((a, b) => a.id.localeCompare(b.id));

  const lines = [
    '# Approvals index (generated)',
    '',
    `Generated at ${cell(at)} by \`tools/generate-approvals.mjs\` from the issues labelled \`decision\` in ${repo}. **Do not edit by hand**: run \`npm run approvals\`. This file is a navigation index only (decision ID, title, issue link). Status, verification, and corrections stay on the decision issue, which is the record (guide section 2 and section 5).`,
    '',
    `Decisions: ${rows.length}.`,
    '',
    '| Decision ID | What | Issue |',
    '|---|---|---|',
    ...rows.map((row) => `| \`${cell(row.id)}\` | ${cell(row.title)} | [#${row.number}](${row.url}) |`),
    '',
  ];
  return lines.join('\n');
}

export async function loadIssues(repo = REPO) {
  const from = process.argv.indexOf('--from');
  if (from > -1) return JSON.parse(await readFile(process.argv[from + 1], 'utf8'));
  const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'universe-ux-approvals' };
  if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  const issues = [];
  for (let page = 1; ; page++) {
    const res = await fetch(`https://api.github.com/repos/${repo}/issues?labels=decision&state=all&per_page=100&page=${page}`, { headers });
    if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
    const batch = await res.json();
    issues.push(...batch);
    if (batch.length < 100) break;
  }
  return issues.filter((issue) => !issue.pull_request);
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) {
  const issues = await loadIssues();
  await writeFile(OUT, indexDecisions(issues));
  console.log(`approvals.md: ${issues.length} decisions`);
}
