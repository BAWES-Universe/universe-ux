// Reads every record in the repository into one model. Reading is strict about shape, never about content.
//
// Layout (agreed with the editor):
//   records/<letter a-l>/_area.md   area seats and what the area must include
//   records/<letter a-l>/<ID>.md    one journey, surface, state or transition per file
//   queue/Q-nn.md                   one queue item per file
//   imports/IMP-nn.md               one import ledger entry per pack
//   status/<section>.md             one status board section (see status/README.md)

import { readdirSync, readFileSync, statSync, lstatSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { parseFrontMatter, YamlError } from './yaml.mjs';
import { validate } from './schema.mjs';
import { AREA_LETTERS } from './constants.mjs';

const ID_RE = /^([A-L])-(J|S|ST|TR)(\d{2,3})$/;
/** The longest record file the loader reads (in characters); a longer file is refused, not published. */
export const MAX_TEXT = 400_000;

function listMd(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).filter((f) => f.endsWith('.md') && f !== 'README.md').sort().map((f) => join(dir, f));
}

/** Why a path is not a regular file to read (a link, or a pipe or device), or null. A folder is left to the reader. */
export function notRegular(abs) {
  let st;
  try { st = lstatSync(abs); } catch { return null; }
  if (st.isSymbolicLink()) return 'a link';
  if (!st.isFile() && !st.isDirectory()) return 'a special file';
  return null;
}

/**
 * Why the board root (`status` under `root`) is not a folder of its own (a link, a file, or a pipe or device), or null
 * when it is one or is absent. Git keeps only a real folder's files as status/<name>.md, so rows reached through a
 * linked folder would be published and compared without ever being in the history the numbering check reads.
 */
export function boardRootProblem(root) {
  let st;
  try { st = lstatSync(join(root, 'status')); } catch { return null; }
  if (st.isSymbolicLink()) return 'a link';
  if (st.isFile()) return 'a file';
  if (!st.isDirectory()) return 'a special file';
  return null;
}

function readOne(root, abs, schemaFile, problems) {
  const rel = relative(root, abs).split('\\').join('/');
  let text;
  try { text = readFileSync(abs, 'utf8'); } catch (e) { problems.push({ level: 'error', file: rel, path: '', message: `cannot read file: ${e.message}` }); return null; }
  if (text.length > MAX_TEXT) { problems.push({ level: 'error', file: rel, path: '', message: 'file is larger than 400 KB; split it' }); return null; }
  let parsed;
  try { parsed = parseFrontMatter(text); } catch (e) {
    if (!(e instanceof YamlError)) throw e;
    problems.push({ level: 'error', file: rel, path: '', message: `front matter: ${e.message}` });
    return null;
  }
  const { errors, warnings } = validate(schemaFile, parsed.data);
  for (const e of errors) problems.push({ level: 'error', file: rel, path: e.path, message: e.message });
  for (const w of warnings) problems.push({ level: 'warning', file: rel, path: w.path, message: w.message });
  return { file: rel, data: parsed.data, body: parsed.body.replace(/^(?:[ \t]*\r?\n)+/, '').replace(/\s+$/, ''), ok: errors.length === 0 };
}

/** Load everything under `root`. Returns { areas, records, queue, imports, board, problems }. */
export function loadAll(root) {
  const problems = [];
  const areas = {};
  const records = [];
  const queue = [];
  const imports = [];
  const board = [];
  const recordsDir = join(root, 'records');

  if (existsSync(recordsDir)) {
    for (const entry of readdirSync(recordsDir).sort()) {
      const full = join(recordsDir, entry);
      if (!statSync(full).isDirectory()) continue;
      const letter = entry.toUpperCase();
      if (entry !== entry.toLowerCase() || !AREA_LETTERS.includes(letter)) {
        problems.push({ level: 'error', file: `records/${entry}`, path: '', message: 'folder names under records/ must be one lowercase area letter, a to l' });
        continue;
      }
      for (const abs of listMd(full)) {
        const name = abs.split(/[\\/]/).pop();
        if (name === '_area.md') {
          const r = readOne(root, abs, 'area.schema.json', problems);
          if (!r) continue;
          if (r.data.id !== letter) problems.push({ level: 'error', file: r.file, path: 'id', message: `is "${r.data.id}" but the folder is ${letter}` });
          areas[letter] = r;
          continue;
        }
        const r = readOne(root, abs, 'record.schema.json', problems);
        if (!r) continue;
        const idFromFile = name.replace(/\.md$/, '');
        const d = r.data;
        if (d.id !== idFromFile) problems.push({ level: 'error', file: r.file, path: 'id', message: `is "${d.id}" but the file is named ${name}` });
        const m = ID_RE.exec(String(d.id));
        if (m) {
          if (m[1] !== letter) problems.push({ level: 'error', file: r.file, path: 'id', message: `starts with ${m[1]} but the file is in records/${entry}/` });
          const kindOfCode = { J: 'journey', S: 'surface', ST: 'state', TR: 'transition' }[m[2]];
          if (kindOfCode !== d.kind) problems.push({ level: 'error', file: r.file, path: 'kind', message: `is "${d.kind}" but the id ${d.id} is a ${kindOfCode} id` });
        }
        if (d.area !== undefined && d.area !== letter) problems.push({ level: 'error', file: r.file, path: 'area', message: `is ${d.area} but the file is in records/${entry}/` });
        records.push(r);
      }
    }
  }
  for (const abs of listMd(join(root, 'queue'))) {
    const r = readOne(root, abs, 'queue.schema.json', problems);
    if (!r) continue;
    if (r.data.id !== abs.split(/[\\/]/).pop().replace(/\.md$/, '')) problems.push({ level: 'error', file: r.file, path: 'id', message: 'must match the file name' });
    queue.push(r);
  }
  for (const abs of listMd(join(root, 'imports'))) {
    const r = readOne(root, abs, 'import.schema.json', problems);
    if (!r) continue;
    if (r.data.id !== abs.split(/[\\/]/).pop().replace(/\.md$/, '')) problems.push({ level: 'error', file: r.file, path: 'id', message: 'must match the file name' });
    imports.push(r);
  }
  const rootKind = boardRootProblem(root);
  if (rootKind) problems.push({ level: 'error', file: 'status/', path: '', message: `is ${rootKind}, not a folder: the board must be a real folder (its files are read only there, as history keeps them)` });
  for (const abs of rootKind ? [] : listMd(join(root, 'status'))) {
    // A board section is a regular file, as history keeps it: a link (or a pipe or device) is never followed, so the
    // site never publishes rows the numbering check cannot read back from history.
    const kind = notRegular(abs);
    if (kind) { problems.push({ level: 'error', file: relative(root, abs).split('\\').join('/'), path: '', message: `is ${kind}, not a regular file: a board section must be a regular file` }); continue; }
    const r = readOne(root, abs, 'status.schema.json', problems);
    if (!r) continue;
    if (r.data.id !== abs.split(/[\\/]/).pop().replace(/\.md$/, '')) problems.push({ level: 'error', file: r.file, path: 'id', message: 'must match the file name' });
    board.push(r);
  }
  for (const letter of AREA_LETTERS) {
    if (!areas[letter]) problems.push({ level: 'error', file: `records/${letter.toLowerCase()}/_area.md`, path: '', message: 'every area A to L needs its _area.md' });
  }
  return { areas, records, queue, imports, board, problems };
}
