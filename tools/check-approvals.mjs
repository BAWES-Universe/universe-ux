// Checks that handbook/approvals.md still matches the issues labelled `decision`.
//
// Event-based on purpose. There is no schedule: this runs from
// .github/workflows/approvals-drift.yml on pull requests that can change the
// index, and whenever a decision issue is opened, closed, reopened, relabelled
// or retitled. The guide forbids clock wording and clock-driven work.
//
// Exit 0 = the file is current. Exit 1 = it has drifted, or the index is missing.
// Exit 2 = it could not be checked at all (GitHub or the file unreadable), which
// is never the same as current.
//
// Usage: node tools/check-approvals.mjs
//        APPROVALS_FILE=handbook/approvals.md node tools/check-approvals.mjs
//        node tools/check-approvals.mjs --from issues.json
import { readFile, appendFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { indexDecisions, loadIssues } from './generate-approvals.mjs';

const REPO = process.env.APPROVALS_REPO || 'BAWES-Universe/universe-ux';
const FILE = process.env.APPROVALS_FILE || 'handbook/approvals.md';

// Only the moment in the stamp may differ between two honest files with the same
// decision set. The rest of the stamp line is content: if the repo it names
// changes, that is drift worth seeing. Replacing the moment in place, rather
// than dropping the line, keeps every later line on the number a reader sees.
const STAMP = /^(Generated at )(\S+)( by `tools\/generate-approvals\.mjs`.*)$/;

export function stripGeneratedAt(markdown) {
  return String(markdown || '')
    .split('\n')
    .map((line) => line.replace(STAMP, '$1<when>$3'))
    .join('\n');
}

// Compares the file as committed (`committed`) with the file the label set
// produces now (`expected`). Returns one entry per differing line, so the
// report can name the row instead of saying "out of date".
export function compareIndex(committed, expected) {
  const have = stripGeneratedAt(committed).replace(/\n+$/, '').split('\n');
  const want = stripGeneratedAt(expected).replace(/\n+$/, '').split('\n');
  const diffs = [];
  const longest = Math.max(have.length, want.length);
  for (let i = 0; i < longest; i += 1) {
    if (have[i] !== want[i]) {
      diffs.push({
        line: i + 1,
        committed: have[i] === undefined ? '(no line)' : have[i],
        expected: want[i] === undefined ? '(no line)' : want[i],
      });
    }
  }
  return diffs;
}

async function summary(lines) {
  if (!process.env.GITHUB_STEP_SUMMARY) return;
  try {
    await appendFile(process.env.GITHUB_STEP_SUMMARY, `${lines.join('\n')}\n`);
  } catch {
    // A missing summary file is not a reason to fail the check.
  }
}

function report(lines) {
  for (const line of lines) console.log(line);
}

// The issues to compare against: live from GitHub, or a saved answer for a test
// or a re-run that must not touch the network.
async function issuesForCheck() {
  const at = process.argv.indexOf('--from');
  if (at === -1) return loadIssues(REPO);
  const path = process.argv[at + 1];
  if (!path) throw new Error('--from needs a file of issues');
  const raw = JSON.parse(await readFile(path, 'utf8'));
  const list = Array.isArray(raw) ? raw : raw.issues;
  if (!Array.isArray(list)) throw new Error('--from file has no list of issues');
  return list;
}

async function run() {
  let issues;
  try {
    issues = await issuesForCheck();
  } catch (error) {
    report([
      '## approvals index: not checked',
      '',
      'The decision label could not be read, so nothing was compared. This is not a pass.',
      '',
      `\`${error.message}\``,
    ]);
    await summary(['## approvals index: not checked', '', `GitHub answered: ${error.message}`, '']);
    process.exitCode = 2;
    return;
  }

  const expected = indexDecisions(issues, REPO);

  let committed;
  try {
    committed = await readFile(FILE, 'utf8');
  } catch (error) {
    const missing = error && error.code === 'ENOENT';
    const head = missing ? '## approvals index: missing' : '## approvals index: not checked';
    const why = missing
      ? `\`${FILE}\` is not in the tree being checked. The index is part of the repo, so a check that cannot find it has failed, not passed.`
      : `\`${FILE}\` could not be read, so nothing was compared. This is not a pass.`;
    report([head, '', why, '', `\`${error.code || error.message}\``]);
    await summary([head, '', why, '']);
    process.exitCode = missing ? 1 : 2;
    return;
  }

  const diffs = compareIndex(committed, expected);

  if (diffs.length === 0) {
    report([
      '## approvals index: current',
      '',
      `\`${FILE}\` matches the issues labelled \`decision\`: ${issues.length} decisions.`,
    ]);
    await summary([
      '## approvals index: current',
      '',
      `\`${FILE}\` matches the issues labelled \`decision\`: ${issues.length} decisions.`,
      '',
    ]);
    return;
  }

  const lines = [
    '## approvals index: drift',
    '',
    `\`${FILE}\` no longer matches the issues labelled \`decision\` (${issues.length} live).`,
    `${diffs.length} line${diffs.length === 1 ? '' : 's'} differ. Run \`npm run approvals\` and commit the result.`,
    '',
    '| line | in the file | from the label set |',
    '|---|---|---|',
    ...diffs.slice(0, 25).map((d) => `| ${d.line} | \`${d.committed.replace(/\|/g, '\\|')}\` | \`${d.expected.replace(/\|/g, '\\|')}\` |`),
  ];
  if (diffs.length > 25) lines.push('', `(${diffs.length - 25} more differing lines are in the job log.)`);
  report(lines);
  await summary(lines);
  process.exitCode = 1;
}

const isMain = process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url));
if (isMain) await run();
