// What may be published. The site is built from an allowlist, never from "everything in the repository":
//   - a record marked `public: no` is left out entirely (and nothing public may point at it);
//   - a picture is copied only if an included record, queue item or import names it;
//   - the finished output is checked against the list of files it should hold, and for the ids of withheld records.

import { existsSync, readdirSync, readFileSync, realpathSync, statSync } from 'node:fs';
import { join, extname, sep } from 'node:path';
import { checkModel } from './rules.mjs';

export const PICTURE_EXT = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg']);
export const SITE_FILES = ['index.html', '404.html', 'app.js', 'lib.mjs', 'compare.js', 'compare-lib.mjs', 'status-lib.mjs', 'style.css', 'sentry-config.js', 'logo.svg', 'favicon.svg', 'favicon.png', 'apple-touch-icon.png', 'universe-ux-social.png', 'inter.woff2', 'space-grotesk.woff2'];
// Written by the build from tools/lib/policy.mjs, not copied from site/.
export const GENERATED_FILES = ['_headers'];
export const DATA_FILES = ['index.json', 'coverage.json', 'records.json', 'export.md', 'status-github.json'];

/** A media path is safe only if it has no empty, `.` or `..` part and, once symlinks are resolved, is still inside the repository's media folder. */
export function isSafeMedia(root, rel) {
  if (rel.split('/').some((part) => part === '' || part === '.' || part === '..' || part.includes('\\'))) return false;
  try {
    const base = realpathSync(join(root, 'media'));
    const real = realpathSync(join(root, rel));
    return real.startsWith(base + sep);
  } catch { return false; }
}

export const isWithheld = (d) => d?.public === 'no' || d?.public === false;

// Fixed text published for a held-back evidence entry. Never the entry's own label, which is free text in practice (C9).
export const HELD_BACK_LABEL = 'Evidence held back';

/** A held-back evidence entry keeps only fixed text and the held-back mark. Nothing it said (label, source, note, revision, date, version, picture path, any nested field) is published. */
export const reduceEvidence = (list) => (Array.isArray(list) ? list.map((e) => (isWithheld(e) ? { label: HELD_BACK_LABEL, public: 'no' } : e)) : list);

// A record, queue item or import whose evidence list holds a held-back entry is replaced by a copy with that entry reduced.
const reduced = (r) => (Array.isArray(r.data?.evidence) && r.data.evidence.some(isWithheld) ? { ...r, data: { ...r.data, evidence: reduceEvidence(r.data.evidence) } } : r);

// A path ends at a space, a quote, a bracket, an unmatched `)` (as in ![](media/x.png)) or markdown emphasis/code marks (`media/a.png`, **media/a.png**, _media/a.png_).
const MEDIA_REF = /media\/(?:[^\s()"'<>\]`*|\\]|\([^\s()"'<>\]`*|\\]*\))+/g;

/** Every media path named anywhere in the given values (front matter fields and body text). */
export function mediaNamedIn(values) {
  const found = new Set();
  const visit = (v) => {
    if (typeof v === 'string') { for (const m of v.matchAll(MEDIA_REF)) found.add(m[0].replace(/[.,;:_]+$/, '')); }
    else if (Array.isArray(v)) v.forEach(visit);
    else if (v && typeof v === 'object') Object.values(v).forEach(visit);
  };
  values.forEach(visit);
  return found;
}

/**
 * Narrows the loaded repository to what may be published.
 * Returns { loaded, withheld: [ids], media: Set of media paths to copy, problems: errors caused by withholding }.
 */
export function publicView(loaded, root) {
  const withheld = loaded.records.filter((r) => r.ok && isWithheld(r.data)).map((r) => r.data.id);
  const kept = loaded.records.filter((r) => !(r.ok && isWithheld(r.data)));
  // A public record that points at a record held back would name it in the output, or point at nothing.
  const problems = withheld.length ? checkModel({ ...loaded, records: kept }, root).filter((p) => p.level === 'error') : [];
  // What is generated and published is the reduced copy: held-back evidence entries lose their source, note, date, revision, version and picture path.
  const view = { ...loaded, records: kept.map(reduced), queue: loaded.queue.map(reduced), imports: loaded.imports.map(reduced) };
  // Pictures are collected only from what is left, so a picture named only by held-back evidence is never copied.
  const named = [];
  for (const group of [view.records, view.queue, view.imports]) for (const r of group) named.push(r.data, r.body ?? '');
  for (const a of Object.values(loaded.areas ?? {})) named.push(a.data, a.body ?? '');
  const media = new Set([...mediaNamedIn(named)].filter((m) => existsSync(join(root, m)) && isSafeMedia(root, m)));
  return { loaded: view, withheld, media, problems };
}

function listFiles(dir, rel = '') {
  const out = [];
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name); const r = rel ? `${rel}/${name}` : name;
    if (statSync(p).isDirectory()) out.push(...listFiles(p, r)); else out.push(r);
  }
  return out;
}

/**
 * Checks a finished build. Returns a list of problems (empty when the output holds only what it should):
 * only the site files, the generated data and the pictures that were named; and none of the withheld ids anywhere.
 */
export function verifyBuild(outDir, { media, withheld }) {
  const problems = [];
  const allowed = new Set([...SITE_FILES, ...GENERATED_FILES, ...DATA_FILES.map((f) => `data/${f}`), ...[...media]]);
  const files = listFiles(outDir);
  for (const f of files) if (!allowed.has(f)) problems.push(`unexpected file in the build: ${f}`);
  for (const f of allowed) if (!files.includes(f)) problems.push(`missing from the build: ${f}`);
  const textExt = new Set(['.html', '.js', '.mjs', '.css', '.json', '.md', '.svg']);
  for (const f of files) {
    if (!textExt.has(extname(f).toLowerCase()) && !GENERATED_FILES.includes(f)) continue;
    const text = readFileSync(join(outDir, f), 'utf8');
    for (const id of withheld) if (new RegExp(`(?<![A-Za-z0-9-])${id}(?![A-Za-z0-9-])`).test(text)) problems.push(`${f} names the withheld record ${id}`);
  }
  return problems;
}
