#!/usr/bin/env node
// Link check for the markdown files in the repository.
//   Relative links, images and #anchors: always checked, always blocking.
//   External https links: only with --external. A link that answers 404 or 410 blocks. A link that cannot be
//   reached right now (timeout, 403, 429, 5xx) is a warning, because the web is flaky and a pull request must not
//   fail for it. Addresses that point at private networks are never fetched.
//
//   node tools/check-links.mjs [--root <dir>] [--external] [--only <file> ...]

import { readFileSync, readdirSync, statSync, existsSync, realpathSync } from 'node:fs';
import { join, dirname, relative, resolve, posix, isAbsolute, sep } from 'node:path';
import { URL_RE } from './scan/rules.mjs';
import { annotationData, annotationValue } from './scan/annotations.mjs';
import { fileURLToPath } from 'node:url';
import https from 'node:https';
import dns from 'node:dns/promises';
import { isIP } from 'node:net';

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
  // Like GitHub: an underscore inside a word stays (snake_case), one that only marks emphasis (_word_) goes. Text in
  // inline code is kept exactly (`__init__` keeps its underscores).
  const plain = heading.trim().replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1');
  const text = plain.split(/(`[^`]*`)/).map((part, k) => (k % 2 ? part.slice(1, -1)
    : part.replace(/<[^>]+>/g, '').replace(/[*~[\]()]/g, '').replace(/(?<![\p{L}\p{N}])_+|_+(?![\p{L}\p{N}])/gu, ''))).join('');
  return text.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-');
}
/** Decode a percent-encoded link part; a malformed % is kept as written instead of crashing the whole check. */
const safeDecode = (fn, s) => { try { return fn(s); } catch { return s; } };
/**
 * Fenced code blocks (GFM): a fence opens with three or more backticks or tildes, and closes only with the same
 * character, at least as many of them, and nothing else on the line. Returns a function that is fed one line at a
 * time and says whether that line is inside a block (fence lines included).
 */
function fenceTracker() {
  let open = null; // { ch, len }
  return (line) => {
    if (open) {
      const m = /^ {0,3}(`{3,}|~{3,})\s*$/.exec(line);
      if (m && m[1][0] === open.ch && m[1].length >= open.len) open = null;
      return true;
    }
    const m = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
    if (m && !(m[1][0] === '`' && m[2].includes('`'))) { open = { ch: m[1][0], len: m[1].length }; return true; }
    return false;
  };
}

export function anchorsOf(text) {
  const seen = new Map(); const out = new Set();
  const inFence = fenceTracker();
  const lines = text.split(/\r?\n/);
  const add = (title) => {
    // Like GitHub: the first free name wins, so "A", "A" and "A-1" become a, a-1 and a-1-1.
    const base = slugify(title);
    let slug = base; let n = seen.get(base) ?? 0;
    while (out.has(slug)) { n += 1; slug = `${base}-${n}`; }
    seen.set(base, n);
    out.add(slug);
  };
  lines.forEach((line, i) => {
    if (inFence(line)) return;
    const m = /^ {0,3}(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (m) { add(m[2]); return; }
    // Setext heading: a line of text underlined with === or ---.
    if (i + 1 < lines.length && /^ {0,3}(=+|-+)\s*$/.test(lines[i + 1]) && /\S/.test(line) && !/^\s*([>|#<*+-]|\d+[.)]\s|`{3}|~{3})/.test(line) && !/^ {0,3}(=+|-+)\s*$/.test(line)) add(line.trim());
  });
  return out;
}

/** The destination of an inline link or image that starts at `s[from]` (just after `](`), with balanced and escaped parentheses. */
function inlineDestination(s, from) {
  let i = from;
  const blank = (k) => s[k] === ' ' || s[k] === '\t' || (s[k] === '\n' && s[k + 1] !== '\n'); // one line break is allowed, a blank line is not
  while (blank(i)) i++;
  let dest = '';
  if (s[i] === '<') {
    const end = s.indexOf('>', i + 1);
    if (end === -1) return null;
    dest = s.slice(i + 1, end); i = end + 1;
  } else {
    let depth = 0;
    for (; i < s.length; i++) {
      const c = s[i];
      if (c === '\\' && i + 1 < s.length) { dest += s[i + 1]; i++; continue; }
      if (c === '(') depth++;
      else if (c === ')') { if (depth === 0) break; depth--; }
      else if (/\s/.test(c)) break;
      dest += c;
    }
  }
  while (blank(i)) i++;
  if (s[i] === '"' || s[i] === "'") { const q = s[i]; const end = s.indexOf(q, i + 1); if (end === -1) return null; i = end + 1; while (blank(i)) i++; }
  return s[i] === ')' && dest ? dest : null;
}
function* inlineLinks(body) {
  for (const m of body.matchAll(/\]\(/g)) {
    // A link text must come before: [..]( , in the same paragraph (it may run over several lines).
    const paragraph = body.lastIndexOf('\n\n', m.index);
    if (body.lastIndexOf('[', m.index) <= paragraph) continue;
    const dest = inlineDestination(body, m.index + 2);
    if (dest) yield { dest, index: m.index };
  }
}

/** Links in a markdown file, outside code fences and inline code. Returns [{url, line}]. */
export function extractLinks(text) {
  const links = []; let inFront = false;
  const inFence = fenceTracker();
  const rawLines = text.split(/\r?\n/);
  // Lines of prose (fences, front matter and inline code removed; blank lines kept so paragraphs stay apart).
  const prose = rawLines.map((raw, i) => {
    if (i === 0 && raw.trim() === '---') { inFront = true; return ''; }
    if (inFront) { if (raw.trim() === '---') inFront = false; return ''; }
    if (inFence(raw)) return '';
    const line = raw.replace(/`[^`]*`/g, '');
    return /\S/.test(line) ? line : '';
  });
  inFront = false;
  rawLines.forEach((raw, i) => {
    if (i === 0 && raw.trim() === '---') { inFront = true; return; }
    if (inFront) { if (raw.trim() === '---') inFront = false; else for (const m of raw.matchAll(/https?:\/\/[^\s"'<>)\]}]+/g)) links.push({ url: m[0].replace(/[.,;:!?]+$/, ''), line: i + 1, external: true }); }
  });
  // Inline links, read over the whole text so a link whose text or destination runs over a line break is still seen.
  const body = prose.join('\n');
  const lineStarts = []; { let at = 0; for (const l of prose) { lineStarts.push(at); at += l.length + 1; } }
  const lineOf = (index) => { let lo = 0; let hi = lineStarts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (lineStarts[mid] <= index) lo = mid; else hi = mid - 1; } return lo + 1; };
  const parsedBy = new Map();
  for (const { dest, index } of inlineLinks(body)) {
    const ln = lineOf(index);
    links.push({ url: dest, line: ln });
    if (!parsedBy.has(ln)) parsedBy.set(ln, []);
    parsedBy.get(ln).push(dest);
  }
  prose.forEach((line, i) => {
    if (!line) return;
    const ln = i + 1;
    const parsed = parsedBy.get(ln) ?? [];
    // A footnote definition, [^1]: text, is not a link definition. A destination in angle brackets may hold spaces.
    for (const m of line.matchAll(/^\s*\[(?!\^)[^\]]+\]:\s*(?:<([^>]*)>|(\S+))/g)) links.push({ url: m[1] ?? m[2], line: ln });
    for (const m of line.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/gi)) links.push({ url: m[1], line: ln });
    for (const m of line.matchAll(/<(https?:\/\/[^>\s]+)>/g)) links.push({ url: m[1], line: ln });
    URL_RE.lastIndex = 0;
    for (const m of line.matchAll(URL_RE)) {
      const url = m[0].replace(/[.,;:!?]+$/, '');
      // A bare address cut short from inside a link already read in full (a( b) closing bracket) is not a link of its own.
      if (parsed.some((d) => d !== url && d.startsWith(url))) continue;
      links.push({ url, line: ln, bare: true });
    }
  });
  // De-duplicate the same url on the same line (a [text](url) also matches the bare pattern).
  const seen = new Set();
  return links.filter((l) => { const k = `${l.line}\0${l.url}`; if (seen.has(k)) return false; seen.add(k); return true; });
}

// ---- which addresses an external check may reach ------------------------------------------------------------------
// The link check runs on a CI machine, so it must never be turned into a way to reach internal services. A host is
// refused when it is a private name, a private or special IPv4 or IPv6 address, or an address mapped from one.

function parseV6(addr) {
  let a = addr.toLowerCase().split('%')[0];
  let tail = [];
  const m = /^(.*:)(\d+\.\d+\.\d+\.\d+)$/.exec(a);
  if (m) { const p = m[2].split('.').map(Number); if (p.some((n) => n > 255)) return null; a = m[1] + ((p[0] << 8) | p[1]).toString(16) + ':' + ((p[2] << 8) | p[3]).toString(16); }
  const halves = a.split('::');
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(':') : [];
  tail = halves.length === 2 && halves[1] ? halves[1].split(':') : [];
  const fill = halves.length === 2 ? 8 - head.length - tail.length : 0;
  if (fill < 0 || (halves.length === 1 && head.length !== 8)) return null;
  const groups = [...head, ...Array(fill).fill('0'), ...tail].map((g) => parseInt(g, 16));
  return groups.length === 8 && groups.every((g) => Number.isInteger(g) && g >= 0 && g <= 0xffff) ? groups : null;
}

export function isPrivateAddress(addr) {
  const v = isIP(addr);
  if (v === 4) {
    const [a, b, c] = addr.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || a >= 224
      || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
      || (a === 192 && b === 168) || (a === 192 && b === 0 && c <= 2) || (a === 198 && (b === 18 || b === 19))
      || (a === 198 && b === 51 && c === 100) || (a === 203 && b === 0 && c === 113);
  }
  if (v === 6) {
    const g = parseV6(addr);
    if (!g) return true; // cannot read it, so do not trust it
    const embedded = (hi, lo) => isPrivateAddress(`${hi >> 8}.${hi & 255}.${lo >> 8}.${lo & 255}`);
    if (g.slice(0, 5).every((x) => x === 0) && g[5] === 0xffff) return embedded(g[6], g[7]); // ::ffff:a.b.c.d
    if (g.slice(0, 6).every((x) => x === 0)) return g[6] === 0 && g[7] <= 1 ? true : embedded(g[6], g[7]); // :: and ::1, then ::a.b.c.d
    if (g[0] === 0x64 && g[1] === 0xff9b && g.slice(2, 6).every((x) => x === 0)) return embedded(g[6], g[7]); // 64:ff9b::/96
    if (g[0] === 0x2002) return embedded(g[1], g[2]); // 6to4
    return (g[0] & 0xfe00) === 0xfc00 || (g[0] & 0xffc0) === 0xfe80 || (g[0] & 0xffc0) === 0xfec0 || (g[0] & 0xff00) === 0xff00 || (g[0] === 0x2001 && g[1] === 0x0db8);
  }
  return false;
}

export function isPrivateHost(host) {
  const h = String(host).replace(/^\[|\]$/g, '').replace(/\.$/, '');
  if (isIP(h)) return isPrivateAddress(h);
  return /^(localhost|.*\.localhost|.*\.local|.*\.internal|.*\.lan|.*\.test|.*\.invalid|.*\.example|example\.(com|org|net))$/i.test(h) || !h.includes('.');
}

/**
 * The real network call. It looks the name up itself, refuses any private answer, and then connects to that very
 * address (so a second lookup cannot return something different). It never follows a redirect: the caller
 * checks every hop before asking for the next one.
 */
export async function pinnedFetch(url, init = {}) {
  const u = new URL(url);
  if (u.protocol !== 'https:') throw new Error('not an https address');
  const host = u.hostname.replace(/^\[|\]$/g, '');
  let target;
  if (isIP(host)) target = { address: host, family: isIP(host) };
  else {
    const all = await dns.lookup(host, { all: true });
    if (!all.length || all.some((x) => isPrivateAddress(x.address))) throw new Error('the name points to a private address');
    target = all[0];
  }
  if (isPrivateAddress(target.address)) throw new Error('private address');
  return new Promise((resolveP, reject) => {
    const req = https.request({
      hostname: host, port: u.port || 443, path: `${u.pathname}${u.search}`, method: init.method ?? 'GET', headers: init.headers, signal: init.signal,
      servername: isIP(host) ? undefined : host,
      lookup: (_name, opts, cb) => (opts && opts.all ? cb(null, [{ address: target.address, family: target.family }]) : cb(null, target.address, target.family)),
    }, (res) => {
      res.resume();
      resolveP({ status: res.statusCode, headers: { get: (k) => { const v = res.headers[String(k).toLowerCase()]; return Array.isArray(v) ? v[0] : (v ?? null); } } });
      req.destroy();
    });
    req.on('error', reject);
    req.end();
  });
}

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
      if (/^([a-z][a-z0-9+.-]*:|\/\/)/i.test(url)) continue;
      if (/^#\d+$/.test(url)) continue; // an issue number
      const [pathPart, anchor] = url.split('#');
      const clean = safeDecode(decodeURIComponent, pathPart.split('?')[0]);
      const target = clean === '' ? abs : clean.startsWith('/') ? join(root, clean) : resolve(dirname(abs), clean);
      if (!isInside(root, target)) { problems.push({ level: 'error', file: rel, line, message: `link leaves the repository: ${url}` }); continue; }
      if (!existsSync(target)) { problems.push({ level: 'error', file: rel, line, message: `broken link: ${url} (no such file)` }); continue; }
      // The name may be inside the repository while a symbolic link on the way leads out of it. Judge where it really lands.
      if (!isInside(realpathSync(root), realpathSync(target))) { problems.push({ level: 'error', file: rel, line, message: `link leaves the repository through a symbolic link: ${url}` }); continue; }
      if (anchor && /\.md$/i.test(target) && statSync(target).isFile() && !anchors(target).has(safeDecode(decodeURIComponent, anchor).toLowerCase())) {
        problems.push({ level: 'error', file: rel, line, message: `broken link: ${url} (no heading "${anchor}" in ${posix.basename(target)})` });
      }
    }
  }
  return problems;
}

export async function checkExternal(root, files, { fetchImpl = pinnedFetch, allowPrivate = false, timeoutMs = 10000, max = 200, concurrency = 5 } = {}) {
  const headers = { 'user-agent': 'universe-ux-link-check' };
  // Follow redirects one hop at a time, so every hop is checked before it is requested.
  async function ask(url, method, signal) {
    let cur = url;
    for (let hop = 0; hop <= 5; hop++) {
      const res = await fetchImpl(cur, { method, redirect: 'manual', signal, headers });
      if (![301, 302, 303, 307, 308].includes(res.status)) return res;
      const loc = res.headers?.get?.('location');
      if (!loc) return res;
      const next = new URL(loc, cur);
      if (next.protocol !== 'https:') throw new Error('the link redirects to an address that is not https');
      if (!allowPrivate && isPrivateHost(next.hostname)) throw new Error('the link redirects to a private address');
      cur = next.toString();
    }
    throw new Error('too many redirects');
  }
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
        let res = await ask(url, 'HEAD', ctl.signal);
        if (res.status === 405 || res.status === 403 || res.status === 400) res = await ask(url, 'GET', ctl.signal);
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
  // Only files the walk accepts (no symbolic links, nothing under generated/ or dist/) are read, whatever --only names.
  const externalFiles = only ? files.filter((f) => only.some((o) => resolve(root, o) === f)) : files;
  const problems = checkInternal(root, files);
  if (args.includes('--external')) problems.push(...await checkExternal(root, externalFiles));
  for (const p of problems) {
    if (process.env.GITHUB_ACTIONS) console.log(`::${p.level}${p.file ? ` file=${annotationValue(p.file)}${p.line ? ',line=' + p.line : ''}` : ''}::${annotationData(p.message)}`);
    else console.log(`${p.level === 'error' ? 'ERROR  ' : 'warning'} ${p.file}${p.line ? ':' + p.line : ''}: ${p.message}`);
  }
  const errors = problems.filter((p) => p.level === 'error').length;
  console.log(`${files.length} markdown file(s) checked: ${errors} broken, ${problems.length - errors} warning(s).`);
  process.exit(errors ? 1 : 0);
}
