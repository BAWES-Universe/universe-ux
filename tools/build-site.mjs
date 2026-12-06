#!/usr/bin/env node
// Builds the static viewer into dist/: the site files, the generated data, and the cleaned pictures.
// Refuses to build from records that fail validation. Deploying dist/ is a separate step (not done here).
//   node tools/build-site.mjs [--root <dir>] [--out <dir>]
import { mkdirSync, writeFileSync, cpSync, copyFileSync, rmSync, statSync } from 'node:fs';
import { resolve, join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAndCheck, printProblems } from './lib/problems.mjs';
import { generateAll } from './lib/generate.mjs';
import { publicView, verifyBuild, PICTURE_EXT, SITE_FILES } from './lib/publish.mjs';
import { buildHeadersFile, checkHeadersFile } from './lib/policy.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
const root = resolve(flag('--root') ?? join(HERE, '..'));
const out = resolve(flag('--out') ?? join(root, 'dist'));

const { loaded, problems } = loadAndCheck(root);
printProblems(problems.filter((p) => p.level === 'error'));
if (problems.some((p) => p.level === 'error')) { console.error('Not building: fix the records first.'); process.exit(1); }

// Only what may be public: records marked `public: no` are left out, and only pictures that included records name are copied.
const view = publicView(loaded, root);
if (view.problems.length) {
  printProblems(view.problems);
  rmSync(out, { recursive: true, force: true }); // an older build must not stay behind to be served
  console.error('Not building: a public record points at a record that is held back (public: no).');
  process.exit(1);
}

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'data'), { recursive: true });
for (const f of SITE_FILES) cpSync(join(HERE, '..', 'site', f), join(out, f));
// The host's headers come from the same module the local server uses, and must fit the host's limits.
const headers = buildHeadersFile(SITE_FILES);
const headerProblems = checkHeadersFile(headers);
if (headerProblems.length) { for (const p of headerProblems) console.error(`ERROR  ${p}`); rmSync(out, { recursive: true, force: true }); console.error('Not building: _headers does not fit the host limits.'); process.exit(1); }
writeFileSync(join(out, '_headers'), headers);
const files = generateAll(view.loaded);
for (const [name, text] of Object.entries(files)) writeFileSync(join(out, 'data', name), text);
let pictures = 0;
for (const rel of [...view.media].sort()) {
  const from = join(root, rel);
  if (!PICTURE_EXT.has(extname(rel).toLowerCase()) || !statSync(from).isFile()) continue;
  mkdirSync(dirname(join(out, rel)), { recursive: true });
  copyFileSync(from, join(out, rel)); // follows a link, so the build holds the picture itself
  pictures++;
}
// The finished output is checked against the allowlist before anything can be served from it.
const leaks = verifyBuild(out, { media: new Set([...view.media].filter((m) => PICTURE_EXT.has(extname(m).toLowerCase()) && statSync(join(root, m)).isFile())), withheld: view.withheld });
if (leaks.length) { for (const l of leaks) console.error(`ERROR  ${l}`); rmSync(out, { recursive: true, force: true }); console.error('Not publishing: the build holds something that is not allowlisted.'); process.exit(1); }
console.log(`Built ${out}: ${view.loaded.records.length} record(s)${view.withheld.length ? ` (${view.withheld.length} held back)` : ''}, ${pictures} picture(s), data/ ${Object.keys(files).join(', ')}`);
