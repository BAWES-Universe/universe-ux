#!/usr/bin/env node
// Link check for the markdown files in the repository.
//   Relative links, images and #anchors: always checked, always blocking.
//   External https links: only with --external. A link that answers 404 or 410 blocks. A link that cannot be
//   reached right now (timeout, 403, 429, 5xx) is a warning, because the web is flaky and a pull request must not
//   fail for it. Addresses that point at private networks are never fetched.
//
//   node tools/check-links.mjs [--root <dir>] [--external] [--only <file> ...]

import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, dirname, relative, resolve, posix, isAbsolute, sep } from 'node:path';
import { URL_RE } from './scan/rules.mjs';
import { fileURLToPath } from 'node:url';

const SKIP_DIRS = new Set(['.git', 'node_modules', 'generated', 'dist']);

// Symbolic links are not followed: a dangling or looping link cannot crash the walk, and a link cannot lead out of the repository.
function walk(dir, out = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (SKIP_DIRS.has(entry.name) || entry.isSymbolicLink()) continue;
    const p = join(dir, entry.name);
    if (entry.isDirectory()) walk(p, out);
    else if (entry.isFile() && /\.md$/i.test(entry.name)) out.push(p);
  }
  return out;
}

export function slugify(heading) {
  // Like GitHub: an underscore inside a word stays (snake_case), one that only marks emphasis (_word_) goes.
  return heading.trim().toLowerCase().replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/<[^>]+>/g, '').replace(/[`*~[\]()]/g, '')
    .replace(/(?<![\p{L}\p{N}])_+|_+(?![\p{L}\p{N}])/gu, '')
    .replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
}
/** Decode a percent-encoded link part; a malformed % is kept as written instead of crashing the whole check. */
const safeDecode = (fn, s) => { try { return fn(s); } catch { return s; } };
export function anchorsOf(text) {
  const seen = new Map(); const out = new Set();
  let fence = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) { fence = !fence; continue; }
    if (fence) continue;
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    let slug = slugify(m[2]);
    const n = seen.get(slug) ?? 0; seen.set(slug, n + 1);
    if (n) slug = `${slug}-${n}`;
    out.add(slug);
  }
  return out;
}

/** Links in a markdown file, outside code fences and inline code. Returns [{url, line}]. */
export function extractLinks(text) {
  const links = []; let fence = false; let inFront = false;
  text.split(/\r?\n/).forEach((raw, i) => {
    const ln = i + 1;
    if (i === 0 && raw.trim() === '---') { inFront = true; return; }
    if (inFront) { if (raw.trim() === '---') inFront = false; else for (const m of raw.matchAll(/https?:\/\/[^\s"'<>)\]}]+/g)) links.push({ url: m[0].replace(/[.,;:!?]+$/, ''), line: ln, external: true }); return; }
    if (/^\s*(```|~~~)/.test(raw)) { fence = !fence; return; }
    if (fence) return;
    const line = raw.replace(/`[^`]*`/g, '');
    for (const m of line.matchAll(/!?\[[^\]]*\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/g)) links.push({ url: m[1], line: ln });
    // A footnote definition, [^1]: text, is not a link definition.
    for (const m of line.matchAll(/^\s*\[(?!\^)[^\]]+\]:\s*<?(\S+?)>?(?:\s|$)/g)) links.push({ url: m[1], line: ln });
    for (const m of line.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) links.push({ url: m[1], line: ln });
    for (const m of line.matchAll(/<(https?:\/\/[^>\s]+)>/g)) links.push({ url: m[1], line: ln });
    URL_RE.lastIndex = 0;
    for (const m of line.matchAll(URL_RE)) links.push({ url: m[0].replace(/[.,;:!?]+$/, ''), line: ln, bare: true });
  });
  // De-duplicate the same url on the same line (a [text](url) also matches the bare pattern).
  const seen = new Set();
  return links.filter((l) => { const k = `${l.line}\0${l.url}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

const isPrivateHost = (h) => /^(localhost|.*\.local|.*\.internal|.*\.lan|.*\.test|.*\.invalid|.*\.example|example\.(com|org|net))$/i.test(h) || /^(10\.|127\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.)/.test(h) || h === '[::1]';

// True when target is root itself or below it. A plain prefix test would let /work/repo-private pass for /work/repo.
export function isInside(root, target) {
  const rel = relative(resolve(root), resolve(target));
  return !isAbsolute(rel) && rel !== '..' && !rel.startsWith(`..${sep}`);
}

export function checkInternal(root, files) {
  const problems = [];
  const anchorCache = new Map();
  const anchors = (abs) => { if (!anchorCache.has(abs)) anchorCache.set(abs, anchorsOf(readFileSync(abs, 'utf8'))); return anchorCache.get(abs); };
  for (const abs of files) {
    const rel = relative(root, abs).split('\\').join('/');
    const text = readFileSync(abs, 'utf8');
    for (const { url, line } of extractLinks(text)) {
      if (/^javascript:/i.test(url)) { problems.push({ level: 'error', file: rel, line, message: `link runs code: ${url.slice(0, 40)}` }); continue; }
      // Any other scheme (https, mailto, ftp, ws, ...) or a protocol-relative link is not a file in this repository.
      if (/^([a-z][a-z0-9+.-]+:|\/\/)/i.test(url)) continue;
      if (/^#\d+$/.test(url)) continue; // an issue number
      const [pathPart, anchor] = url.split('#');
      const clean = safeDecode(decodeURI, pathPart.split('?')[0]);
      const target = clean === '' ? abs : clean.startsWith('/') ? join(root, clean) : resolve(dirname(abs), clean);
      if (!isInside(root, target)) { problems.push({ level: 'error', file: rel, line, message: `link leaves the repository: ${url}` }); continue; }
      if (!existsSync(target)) { problems.push({ level: 'error', file: rel, line, message: `broken link: ${url} (no such file)` }); continue; }
      if (anchor && /\.md$/i.test(target) && statSync(target).isFile() && !anchors(target).has(safeDecode(decodeURIComponent, anchor).toLowerCase())) {
        problems.push({ level: 'error', file: rel, line, message: `broken link: ${url} (no heading "${anchor}" in ${posix.basename(target)})` });
      }
    }
  }
  return problems;
}

export async function checkExternal(root, files, { fetchImpl = fetch, allowPrivate = false, timeoutMs = 10000, max = 200, concurrency = 5 } = {}) {
  const urls = new Map();
  for (const abs of files) {
    const rel = relative(root, abs).split('\\').join('/');
    for (const { url, line } of extractLinks(readFileSync(abs, 'utf8'))) {
      if (!/^https:\/\//i.test(url)) continue;
      let u; try { u = new URL(url); } catch { continue; }
      if (!allowPrivate && isPrivateHost(u.hostname)) continue;
      u.hash = '';
      const k = u.toString();
      if (!urls.has(k)) urls.set(k, { file: rel, line });
    }
  }
  const problems = [];
  const list = [...urls.entries()];
  if (list.length > max) { problems.push({ level: 'warning', file: '', line: 0, message: `${list.length} external links; only the first ${max} were checked` }); list.length = max; }
  let idx = 0;
  async function worker() {
    for (;;) {
      const i = idx++; if (i >= list.length) return;
      const [url, where] = list[i];
      const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), timeoutMs);
      try {
        let res = await fetchImpl(url, { method: 'HEAD', redirect: 'follow', signal: ctl.signal, headers: { 'user-agent': 'universe-ux-link-check' } });
        if (res.status === 405 || res.status === 403 || res.status === 400) res = await fetchImpl(url, { method: 'GET', redirect: 'follow', signal: ctl.signal, headers: { 'user-agent': 'universe-ux-link-check' } });
        if (res.status === 404 || res.status === 410) problems.push({ level: 'error', ...where, message: `broken link: ${url} answered ${res.status}` });
        else if (res.status >= 400) problems.push({ level: 'warning', ...where, message: `could not confirm ${url} (answered ${res.status})` });
      } catch (e) {
        problems.push({ level: 'warning', ...where, message: `could not confirm ${url} (${e.name === 'AbortError' ? 'timed out' : 'not reachable'})` });
      } finally { clearTimeout(t); }
    }
  }
  await Promise.all(Array.from({ length: Math.min(concurrency, list.length) }, worker));
  return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === resolve(fileURLToPath(import.meta.url))) {
  const args = process.argv.slice(2);
  const flag = (n) => { const i = args.indexOf(n); return i === -1 ? null : args[i + 1]; };
  const root = resolve(flag('--root') ?? process.cwd());
  const only = args.includes('--only') ? args.slice(args.indexOf('--only') + 1).filter((a) => !a.startsWith('--')) : null;
  const files = walk(root);
  const externalFiles = only ? only.map((f) => resolve(root, f)).filter((f) => existsSync(f) && /\.md$/i.test(f)) : files;
  const problems = checkInternal(root, files);
  if (args.includes('--external')) problems.push(...await checkExternal(root, externalFiles));
  for (const p of problems) {
    if (process.env.GITHUB_ACTIONS) console.log(`::${p.level}${p.file ? ` file=${p.file}${p.line ? ',line=' + p.line : ''}` : ''}::${p.message}`);
    else console.log(`${p.level === 'error' ? 'ERROR  ' : 'warning'} ${p.file}${p.line ? ':' + p.line : ''}: ${p.message}`);
  }
  const errors = problems.filter((p) => p.level === 'error').length;
  console.log(`${files.length} markdown file(s) checked: ${errors} broken, ${problems.length - errors} warning(s).`);
  process.exit(errors ? 1 : 0);
}
