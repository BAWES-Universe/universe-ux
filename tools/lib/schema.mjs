// A small JSON Schema checker for the files in schema/. It supports only what those files use, and says so
// loudly if a schema uses something else, so a schema can never silently stop checking.
//
// Keywords: type, enum, const, pattern, minLength, maxLength, minItems, maxItems, uniqueItems, items,
// properties, required, additionalProperties (false | true | "warn" | schema), anyOf, $ref, $defs,
// plus the annotation keywords $schema, $id, title, description.
// `additionalProperties: "warn"` is ours: unknown keys are reported as warnings, never errors.

import { readFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SCHEMA_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', '..', 'schema');
const SUPPORTED = new Set(['$schema', '$id', 'title', 'description', '$defs', 'type', 'enum', 'const', 'pattern', 'minLength', 'maxLength',
  'minItems', 'maxItems', 'uniqueItems', 'items', 'properties', 'required', 'additionalProperties', 'anyOf', '$ref', 'format']);

const cache = new Map();
// `file` is a name in schema/, or an absolute path to a schema file elsewhere (validate --base checks a base file by the
// base's own schema); a $ref inside it resolves next to it.
export function loadSchema(file) {
  const at = isAbsolute(file) ? file : join(SCHEMA_DIR, file);
  if (!cache.has(at)) cache.set(at, JSON.parse(readFileSync(at, 'utf8')));
  return cache.get(at);
}

function resolveRef(ref, currentFile) {
  const [filePart, pointer] = ref.split('#');
  const file = !filePart ? currentFile : isAbsolute(currentFile) ? join(dirname(currentFile), filePart) : filePart;
  let node = loadSchema(file);
  for (const seg of (pointer || '').split('/').filter(Boolean)) {
    node = node?.[seg];
    if (node === undefined) throw new Error(`schema $ref not found: ${ref}`);
  }
  return { node, file };
}

const typeOf = (v) => (v === null ? 'null' : Array.isArray(v) ? 'array' : typeof v === 'number' ? (Number.isInteger(v) ? 'integer' : 'number') : typeof v);

function typeMatches(want, v) {
  const t = typeOf(v);
  return want === t || (want === 'number' && t === 'integer');
}

/** Validate `data` against the schema file. Returns { errors: [{path, message}], warnings: [...] }. */
export function validate(schemaFile, data) {
  const errors = [];
  const warnings = [];
  const root = loadSchema(schemaFile);
  walk(root, schemaFile, data, '', errors, warnings);
  return { errors, warnings };
}

function walk(schema, file, v, path, errors, warnings) {
  for (const k of Object.keys(schema)) if (!SUPPORTED.has(k)) throw new Error(`schema keyword "${k}" in ${file} is not supported by tools/lib/schema.mjs`);
  const here = path || '(top)';
  if (schema.$ref) {
    const { node, file: f } = resolveRef(schema.$ref, file);
    walk(node, f, v, path, errors, warnings);
    // Keywords next to a $ref (like description) are annotations only.
    return;
  }
  if (schema.anyOf) {
    const attempts = schema.anyOf.map((s) => { const e = [], w = []; walk(s, file, v, path, e, w); return { e, w }; });
    const ok = attempts.find((a) => a.e.length === 0);
    if (!ok) errors.push({ path: here, message: `does not match any allowed shape (${attempts[0].e[0]?.message ?? 'wrong type'})` });
    else warnings.push(...ok.w);
    return;
  }
  if (schema.type !== undefined) {
    const types = Array.isArray(schema.type) ? schema.type : [schema.type];
    if (!types.some((t) => typeMatches(t, v))) { errors.push({ path: here, message: `must be ${types.join(' or ')}, got ${typeOf(v)}` }); return; }
  }
  if (schema.const !== undefined && v !== schema.const) errors.push({ path: here, message: `must be ${JSON.stringify(schema.const)}` });
  if (schema.enum && !schema.enum.includes(v)) errors.push({ path: here, message: `must be one of: ${schema.enum.join(', ')} (got ${JSON.stringify(v)})` });
  if (typeof v === 'string') {
    if (schema.minLength !== undefined && v.length < schema.minLength) errors.push({ path: here, message: `must not be empty` });
    if (schema.maxLength !== undefined && v.length > schema.maxLength) errors.push({ path: here, message: `is ${v.length} characters, the limit is ${schema.maxLength}` });
    if (schema.pattern !== undefined && !new RegExp(schema.pattern).test(v)) errors.push({ path: here, message: `has the wrong form: ${JSON.stringify(v.length > 80 ? v.slice(0, 80) + '…' : v)} (expected ${schema.description ?? schema.pattern})` });
    if (schema.format === 'calendar-date' && /^\d{4}-\d{2}-\d{2}$/.test(v)) {
      const [y, m, d] = v.split('-').map(Number);
      const t = new Date(Date.UTC(y, m - 1, d));
      if (t.getUTCFullYear() !== y || t.getUTCMonth() !== m - 1 || t.getUTCDate() !== d) errors.push({ path: here, message: `${v} is not a real day` });
    }
  }
  if (Array.isArray(v)) {
    if (schema.minItems !== undefined && v.length < schema.minItems) errors.push({ path: here, message: `needs at least ${schema.minItems} item(s)` });
    if (schema.maxItems !== undefined && v.length > schema.maxItems) errors.push({ path: here, message: `has more than ${schema.maxItems} items` });
    if (schema.uniqueItems && new Set(v.map((x) => JSON.stringify(x))).size !== v.length) errors.push({ path: here, message: 'must not repeat an item' });
    if (schema.items) v.forEach((item, i) => walk(schema.items, file, item, `${path}[${i}]`, errors, warnings));
  }
  if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
    const props = schema.properties ?? {};
    for (const r of schema.required ?? []) if (!(r in v) || v[r] === null) errors.push({ path: path ? `${path}.${r}` : r, message: 'is required' });
    for (const [k, sub] of Object.entries(props)) if (k in v && v[k] !== null) walk(sub, file, v[k], path ? `${path}.${k}` : k, errors, warnings);
    for (const k of Object.keys(v)) {
      if (k in props) continue;
      const ap = schema.additionalProperties;
      const where = path ? `${path}.${k}` : k;
      if (ap === false) errors.push({ path: where, message: 'is not a known key' });
      else if (ap === 'warn') warnings.push({ path: where, message: 'is not a known key (ignored)' });
      else if (ap && typeof ap === 'object') walk(ap, file, v[k], where, errors, warnings);
    }
  }
}
