#!/usr/bin/env node
// A tiny local file server for dist/, for looking at the viewer. Listens on 127.0.0.1 only. Not for deploying.
// It sends the same policy as the host will (tools/lib/policy.mjs), on every response including 404s, except HSTS (plain HTTP).
//   node tools/serve.mjs [--dir dist] [--port 4173]
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { resolve, join, extname, sep } from 'node:path';
import { COMMON_HEADERS, CONTENT_TYPES } from './lib/policy.mjs';

const args = process.argv.slice(2);
const flag = (n, d) => { const i = args.indexOf(n); return i === -1 ? d : args[i + 1]; };
const dir = resolve(flag('--dir', 'dist'));
const port = Number(flag('--port', 4173));
const policy = Object.fromEntries(COMMON_HEADERS.map(([k, v]) => [k.toLowerCase(), v]));

const send = (res, status, type, body) => { res.writeHead(status, { 'content-type': type, ...policy }); res.end(body); };
async function notFound(res) {
  // Like the host: an unknown address is a real 404 that shows 404.html (never the home page).
  try { send(res, 404, CONTENT_TYPES['.html'], await readFile(join(dir, '404.html'))); }
  catch { send(res, 404, 'text/plain; charset=utf-8', 'not found'); }
}

http.createServer(async (req, res) => {
  try {
    let p = decodeURIComponent(req.url.split('?')[0].split('#')[0]);
    if (p.endsWith('/')) p += 'index.html';
    const file = resolve(join(dir, p));
    if (file !== dir && !file.startsWith(dir + sep)) { send(res, 403, 'text/plain; charset=utf-8', 'no'); return; }
    if (!(await stat(file)).isFile()) throw new Error('not a file');
    send(res, 200, CONTENT_TYPES[extname(file).toLowerCase()] ?? 'application/octet-stream', await readFile(file));
  } catch { await notFound(res); }
}).listen(port, '127.0.0.1', () => console.log(`Serving ${dir} at http://127.0.0.1:${port}/`));
