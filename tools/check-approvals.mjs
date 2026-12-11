// Checks that handbook/approvals.md still matches the issues labelled `decision`.
//
// Event-based on purpose. There is no schedule: this runs from
// .github/workflows/approvals-drift.yml on pull requests that can change the
// index, and whenever a decision issue is opened, closed, reopened, relabelled
// or retitled. The guide forbids clock wording and clock-driven work.
//
// Exit 0 = the file is current. Exit 1 = it has drifted. Exit 2 = it could not
// be checked at all (GitHub unreadable), which is never the same as current.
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

// The regeneration stamp is the only line that may differ between two honest
// files with the same decision set. Everything else is content.
export function stripGeneratedAt(markdown) {
  return String(markdown || '')
    .split('\n')
    .filter((line) => !/^Generated at \S+ by `tools\/generate-approvals\.mjs`/.test(line))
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

async function run() {
  let issues;
  try {
    issues = await loadIssues(REPO);
  } catch (error) {
    report([
      '## approvals index: not checked',
      '',
      `GitHub could not be read, so nothing was compared. This is not a pass.`,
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
  } catch {
    report([
      '## approvals index: nothing to compare',
      '',
      `\`${FILE}\` is not on this branch yet, so there is no index to check. The live label set has ${issues.length} decisions.`,
    ]);
    await summary([
      '## approvals index: nothing to compare',
      '',
      `\`${FILE}\` is not on this branch yet. Live label set: ${issues.length} decisions.`,
      '',
    ]);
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
