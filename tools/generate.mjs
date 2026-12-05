#!/usr/bin/env node
// Builds generated/ (index.json, coverage.json, records.json, export.md) from the records.
// Refuses to build if the records have errors: a bad record never reaches the index.
// Usage: node tools/generate.mjs [--root <dir>] [--out <dir>]
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { loadAndCheck, printProblems } from './lib/problems.mjs';
import { generateAll } from './lib/generate.mjs';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
const root = resolve(flag('--root') ?? process.cwd());
const out = resolve(flag('--out') ?? join(root, 'generated'));

const { loaded, problems } = loadAndCheck(root);
printProblems(problems.filter((p) => p.level === 'error'));
if (problems.some((p) => p.level === 'error')) { console.error('Not generating: fix the records first.'); process.exit(1); }
const files = generateAll(loaded);
mkdirSync(out, { recursive: true });
for (const [name, text] of Object.entries(files)) writeFileSync(join(out, name), text);
console.log(`Generated ${Object.keys(files).join(', ')} in ${out}`);
