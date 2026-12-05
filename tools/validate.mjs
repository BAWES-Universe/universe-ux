#!/usr/bin/env node
// Checks every record: shape, cross-references, and that each status is backed by evidence.
// Usage: node tools/validate.mjs [--root <dir>] [--strict]   (--strict also fails on warnings)
import { resolve } from 'node:path';
import { loadAndCheck, printProblems } from './lib/problems.mjs';

const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
const root = resolve(flag('--root') ?? process.cwd());
const strict = args.includes('--strict');

const { loaded, problems } = loadAndCheck(root);
printProblems(problems);
const errors = problems.filter((p) => p.level === 'error').length;
const warnings = problems.length - errors;
const count = loaded.records.length;
console.log(`\n${count} record(s), ${loaded.queue.length} queue item(s), ${loaded.imports.length} import(s): ${errors} error(s), ${warnings} warning(s).`);
process.exit(errors || (strict && warnings) ? 1 : 0);
