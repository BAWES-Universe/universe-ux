#!/usr/bin/env node
// Builds the static viewer into dist/: the site files, the generated data, and the cleaned pictures.
// Refuses to build from records that fail validation. Deploying dist/ is a separate step (not done here).
//   node tools/build-site.mjs [--root <dir>] [--out <dir>]
import { mkdirSync, writeFileSync, cpSync, existsSync, rmSync, readdirSync, statSync } from 'node:fs';
import { resolve, join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAndCheck, printProblems } from './lib/problems.mjs';
import { generateAll } from './lib/generate.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const flag = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
const root = resolve(flag('--root') ?? join(HERE, '..'));
const out = resolve(flag('--out') ?? join(root, 'dist'));
const PICTURE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg']);

const { loaded, problems } = loadAndCheck(root);
printProblems(problems.filter((p) => p.level === 'error'));
if (problems.some((p) => p.level === 'error')) { console.error('Not building: fix the records first.'); process.exit(1); }

rmSync(out, { recursive: true, force: true });
mkdirSync(join(out, 'data'), { recursive: true });
for (const f of ['index.html', 'app.js', 'lib.mjs', 'style.css', 'sentry-config.js']) cpSync(join(HERE, '..', 'site', f), join(out, f));
const files = generateAll(loaded);
for (const [name, text] of Object.entries(files)) writeFileSync(join(out, 'data', name), text);
let pictures = 0;
const mediaDir = join(root, 'media');
if (existsSync(mediaDir)) {
  const walk = (dir, rel = '') => {
    for (const name of readdirSync(dir).sort()) {
      const p = join(dir, name); const r = rel ? `${rel}/${name}` : name;
      if (statSync(p).isDirectory()) walk(p, r);
      else if (PICTURE_EXT.has(extname(name).toLowerCase())) { mkdirSync(dirname(join(out, 'media', r)), { recursive: true }); cpSync(p, join(out, 'media', r)); pictures++; }
    }
  };
  walk(mediaDir);
}
console.log(`Built ${out}: ${loaded.records.length} record(s), ${pictures} picture(s), data/ ${Object.keys(files).join(', ')}`);
