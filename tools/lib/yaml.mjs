// A small, strict YAML subset reader for record front matter. No dependencies on purpose.
//
// Supported: block maps, block lists (including lists of maps), one-line flow lists [a, b] and
// flow maps {a: b}, quoted and plain strings, true/false/null, numbers, `|` and `>` text blocks,
// and # comments. Dates stay strings (2026-12-05 is the text "2026-12-05").
// Not supported, and refused with a clear error rather than guessed at: tabs, anchors and aliases (&, *),
// tags (!!), multiple documents, merge keys (<<), multi-line flow collections, complex keys.

export class YamlError extends Error {
  constructor(message, line) {
    super(line ? `line ${line}: ${message}` : message);
    this.line = line;
  }
}

// A quote opens a quoted scalar only where a value can start: at the start of the line, after `key:` or `-`
// (with a space), or after `[`, `{` or `,`. An apostrophe inside a plain value, such as `see 'help`, is just text.
function quoteCanStart(raw, i) {
  const before = raw.slice(0, i).replace(/\s+$/, '');
  if (before === '') return true;
  const last = before[before.length - 1];
  if ('[{,'.includes(last)) return true;
  if (last === ':' && /["']/.test(before[before.length - 2] ?? '')) return true; // compact JSON-style pair: "key":"value"
  return (last === ':' || last === '-') && /\s/.test(raw[i - 1] ?? '');
}

/** A line without its comment, by the loader's rule: a `#` at the start or after a space, outside quotes. */
export function stripComment(raw) {
  let inS = false, inD = false;
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (inD) { if (ch === '\\') i++; else if (ch === '"') inD = false; continue; }
    if (inS) { if (ch === "'") { if (raw[i + 1] === "'") i++; else inS = false; } continue; }
    if ((ch === '"' || ch === "'") && quoteCanStart(raw, i)) { if (ch === '"') inD = true; else inS = true; continue; }
    if (ch === '#' && (i === 0 || /\s/.test(raw[i - 1]))) return raw.slice(0, i).replace(/\s+$/, '');
  }
  return raw.replace(/\s+$/, '');
}

function unquoteDouble(s, ln) {
  let out = '';
  for (let i = 1; i < s.length - 1; i++) {
    const ch = s[i];
    if (ch !== '\\') { out += ch; continue; }
    const n = s[++i];
    const map = { n: '\n', t: '\t', '"': '"', '\\': '\\', '/': '/', r: '\r', 0: '\0' };
    if (n === 'u') {
      const hex = s.slice(i + 1, i + 5);
      if (!/^[0-9a-fA-F]{4}$/.test(hex)) throw new YamlError('\\u must be followed by exactly four hex digits', ln);
      out += String.fromCharCode(parseInt(hex, 16)); i += 4;
    }
    else if (n in map) out += map[n];
    else throw new YamlError(`unknown escape \\${n}`, ln);
  }
  return out;
}

function parseScalar(text, ln) {
  const s = text.trim();
  if (s === '') return null;
  if (s[0] === '"') {
    if (s.length < 2 || s[s.length - 1] !== '"') throw new YamlError('unterminated double-quoted string', ln);
    return unquoteDouble(s, ln);
  }
  if (s[0] === "'") {
    if (s.length < 2 || s[s.length - 1] !== "'") throw new YamlError('unterminated single-quoted string', ln);
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (s[0] === '&' || s[0] === '*') throw new YamlError('anchors and aliases are not supported', ln);
  if (s[0] === '!') throw new YamlError('tags are not supported', ln);
  if (s === 'true') return true;
  if (s === 'false') return false;
  if (s === 'null' || s === '~') return null;
  if (/^-?(0|[1-9]\d*)$/.test(s)) return Number(s);
  if (/^-?(0|[1-9]\d*)\.\d+$/.test(s)) return Number(s);
  return s;
}

// One-line flow collections.
function parseFlow(text, ln) {
  let i = 0;
  const s = text;
  const ws = () => { while (i < s.length && /\s/.test(s[i])) i++; };
  function value() {
    ws();
    if (s[i] === '[') return seq();
    if (s[i] === '{') return map();
    return scalarToken();
  }
  function scalarToken() {
    ws();
    const start = i;
    if (s[i] === '"' || s[i] === "'") {
      const q = s[i++];
      while (i < s.length) {
        if (q === '"' && s[i] === '\\') { i += 2; continue; }
        if (s[i] === q) { if (q === "'" && s[i + 1] === "'") { i += 2; continue; } break; }
        i++;
      }
      if (i >= s.length) throw new YamlError('unterminated string in flow collection', ln);
      i++;
      return parseScalar(s.slice(start, i), ln);
    }
    while (i < s.length && !',]}'.includes(s[i]) && !(s[i] === ':' && (s[i + 1] === ' ' || i + 1 === s.length))) i++;
    return parseScalar(s.slice(start, i), ln);
  }
  function seq() {
    i++; const out = [];
    ws();
    if (s[i] === ']') { i++; return out; }
    for (;;) {
      out.push(value()); ws();
      if (s[i] === ',') { i++; ws(); if (s[i] === ']') { i++; return out; } continue; }
      if (s[i] === ']') { i++; return out; }
      throw new YamlError('expected , or ] in flow list', ln);
    }
  }
  function map() {
    i++; const out = {};
    ws();
    if (s[i] === '}') { i++; return out; }
    for (;;) {
      ws();
      const key = scalarToken();
      if (typeof key !== 'string') throw new YamlError('flow map keys must be text', ln);
      ws();
      if (s[i] !== ':') throw new YamlError('expected : in flow map', ln);
      i++;
      if (key === '<<') throw new YamlError('merge keys are not supported', ln);
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') throw new YamlError(`key "${key}" is not allowed`, ln);
      if (Object.prototype.hasOwnProperty.call(out, key)) throw new YamlError(`duplicate key "${key}"`, ln);
      out[key] = value(); ws();
      if (s[i] === ',') { i++; ws(); if (s[i] === '}') { i++; return out; } continue; }
      if (s[i] === '}') { i++; return out; }
      throw new YamlError('expected , or } in flow map', ln);
    }
  }
  const v = value(); ws();
  if (i < s.length) throw new YamlError('unexpected text after flow collection', ln);
  return v;
}

function parseInline(text, ln) {
  const t = text.trim();
  if (t[0] === '[' || t[0] === '{') return parseFlow(t, ln);
  return parseScalar(t, ln);
}

function findKeyColon(s) {
  // Returns the index of the ':' that ends a map key, or -1.
  let i = 0;
  if (s[0] === '"' || s[0] === "'") {
    const q = s[0]; i = 1;
    while (i < s.length) {
      if (q === '"' && s[i] === '\\') { i += 2; continue; }
      if (s[i] === q) { if (q === "'" && s[i + 1] === "'") { i += 2; continue; } break; }
      i++;
    }
    i++;
    return s[i] === ':' && (i + 1 === s.length || s[i + 1] === ' ') ? i : -1;
  }
  if (s[0] === '[' || s[0] === '{') return -1;
  for (; i < s.length; i++) if (s[i] === ':' && (i + 1 === s.length || s[i + 1] === ' ')) return i;
  return -1;
}

export function parseYaml(source) {
  if (/^\ufeff/.test(source)) source = source.slice(1);
  const raw = source.split(/\r?\n/);
  const lines = [];
  for (let n = 0; n < raw.length; n++) {
    const ln = n + 1;
    const full = raw[n];
    if (/^\s*\t/.test(full) || /^ *\t/.test(full)) throw new YamlError('tabs are not allowed for indentation', ln);
    if (/^(---|\.\.\.)\s*$/.test(full) && lines.length) throw new YamlError('multiple documents are not supported', ln);
    const text = stripComment(full);
    if (text.trim() === '') { lines.push({ ln, blank: true, indent: -1, text: '', full }); continue; }
    const indent = text.length - text.trimStart().length;
    lines.push({ ln, indent, text: text.trim(), full });
  }
  const content = lines.filter((l) => !l.blank);
  if (!content.length) return {};
  let pos = 0; // index into `lines`

  function skipBlank() { while (pos < lines.length && lines[pos].blank) pos++; }

  function blockScalar(parentIndent, style, ln) {
    // `|` keeps line breaks, `>` folds them. The block ends at the first non-blank line indented <= parentIndent.
    const body = [];
    let blockIndent = null;
    while (pos < lines.length) {
      let l = lines[pos];
      // A line that only looks like a comment (such as `# Heading`) is text inside a block scalar.
      // One that is less indented than the text above it (or not indented past the key) is a real comment and ends the block.
      if (l.blank && l.full.trim() !== '') {
        const ci = l.full.length - l.full.trimStart().length;
        if (ci <= parentIndent || (blockIndent !== null && ci < blockIndent)) break;
        l = { ...l, blank: false };
      }
      if (l.blank) { body.push(''); pos++; continue; }
      const raw = l.full;
      const ind = raw.length - raw.trimStart().length;
      if (ind <= parentIndent) break;
      if (blockIndent === null) blockIndent = ind;
      body.push(raw.slice(Math.min(blockIndent, ind)));
      pos++;
    }
    while (body.length && body[body.length - 1] === '') body.pop();
    if (style === '|') return body.join('\n') + '\n';
    const paras = []; let cur = [];
    for (const b of body) { if (b === '') { paras.push(cur.join(' ')); cur = []; } else cur.push(b.trim()); }
    paras.push(cur.join(' '));
    return paras.join('\n') + '\n';
  }

  function valueAfterKey(rest, keyIndent, ln) {
    const r = rest.trim();
    if (r === '|' || r === '>' || r === '|-' || r === '>-') {
      const v = blockScalar(keyIndent, r[0], ln);
      return r.endsWith('-') ? v.replace(/\n$/, '') : v;
    }
    if (r !== '') return parseInline(r, ln);
    skipBlank();
    if (pos >= lines.length) return null;
    const next = lines[pos];
    if (next.indent > keyIndent) return block(next.indent);
    if (next.indent === keyIndent && next.text.startsWith('- ') || next.indent === keyIndent && next.text === '-') return block(keyIndent);
    return null;
  }

  function block(indent) {
    skipBlank();
    const first = lines[pos];
    if (first.text === '-' || first.text.startsWith('- ')) return list(indent);
    return mapping(indent);
  }

  function list(indent) {
    const out = [];
    for (;;) {
      skipBlank();
      if (pos >= lines.length) break;
      const l = lines[pos];
      if (l.indent < indent) break;
      if (l.indent > indent) throw new YamlError('unexpected indentation in list', l.ln);
      if (!(l.text === '-' || l.text.startsWith('- '))) break;
      const rest = l.text === '-' ? '' : l.text.slice(2);
      if (rest.trim() === '') {
        pos++; skipBlank();
        const next = lines[pos];
        if (next && next.indent > indent) out.push(block(next.indent)); else out.push(null);
        continue;
      }
      const colon = findKeyColon(rest);
      if (colon !== -1) {
        // An inline map starts here: "- key: value". Treat the text after "- " as a line indented by 2 more.
        const inner = indent + 2 + (l.text.slice(2).length - l.text.slice(2).trimStart().length);
        lines[pos] = { ...l, indent: inner, text: rest.trim() };
        out.push(mapping(inner));
      } else {
        pos++;
        out.push(parseInline(rest, l.ln));
      }
    }
    return out;
  }

  function mapping(indent) {
    const out = {};
    for (;;) {
      skipBlank();
      if (pos >= lines.length) break;
      const l = lines[pos];
      if (l.indent < indent) break;
      if (l.indent > indent) throw new YamlError('unexpected indentation', l.ln);
      if (l.text === '-' || l.text.startsWith('- ')) break;
      if (l.text === '---' || l.text === '...') throw new YamlError('multiple documents are not supported', l.ln);
      const colon = findKeyColon(l.text);
      if (colon === -1) throw new YamlError(`expected "key: value", got "${l.text.slice(0, 60)}"`, l.ln);
      let key = l.text.slice(0, colon).trim();
      if (key[0] === '"' || key[0] === "'") key = parseScalar(key, l.ln);
      if (key === '<<') throw new YamlError('merge keys are not supported', l.ln);
      if (typeof key !== 'string') key = String(key);
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') throw new YamlError(`key "${key}" is not allowed`, l.ln);
      if (Object.prototype.hasOwnProperty.call(out, key)) throw new YamlError(`duplicate key "${key}"`, l.ln);
      const rest = l.text.slice(colon + 1);
      pos++;
      out[key] = valueAfterKey(rest, indent, l.ln);
    }
    return out;
  }

  skipBlank();
  const v = block(lines[pos].indent);
  skipBlank();
  if (pos < lines.length) throw new YamlError('unexpected content after the document', lines[pos].ln);
  return v;
}

/** Split a markdown file into { data, body, bodyStartLine }. Front matter is required between --- lines. */
export function parseFrontMatter(text) {
  const t = text.replace(/^\ufeff/, '');
  const m = /^---[ \t]*\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(t);
  if (!m) throw new YamlError('the file must start with a --- front matter block');
  const data = parseYaml(m[1]);
  if (data === null || typeof data !== 'object' || Array.isArray(data)) throw new YamlError('front matter must be a map of keys');
  const body = t.slice(m[0].length);
  return { data, body };
}
