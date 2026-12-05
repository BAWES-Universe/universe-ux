#!/usr/bin/env node
// Builds generated/ (index.json, coverage.json, records.json, export.md) from the records.
// Refuses to build if the records have errors: a bad record never reaches the index.
// Usage: node tools/generate.mjs [--root <dir>] [--out <dir>]
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { loadAndCheck, printProblems } from './lib/problems.mjs';
import { generateAll } from './lib/generate.mjs';
import { publicView } from './lib/publish.mjs';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
const root = resolve(flag('--root') ?? process.cwd());
const out = resolve(flag('--out') ?? join(root, 'generated'));

const { loaded, problems } = loadAndCheck(root);
printProblems(problems.filter((p) => p.level === 'error'));
if (problems.some((p) => p.level === 'error')) { console.error('Not generating: fix the records first.'); process.exit(1); }
// Same rule as the site build: a record marked `public: no` is left out, and nothing public may point at it.
const view = publicView(loaded, root);
if (view.problems.length) { printProblems(view.problems); console.error('Not generating: a public record points at a record that is held back (public: no).'); process.exit(1); }
const files = generateAll(view.loaded);
mkdirSync(out, { recursive: true });
for (const [name, text] of Object.entries(files)) writeFileSync(join(out, name), text);
console.log(`Generated ${Object.keys(files).join(', ')} in ${out}`);
