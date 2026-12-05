import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { writeDemo } from './fixtures/demo.mjs';

export function tempRoot(opts) {
  const dir = mkdtempSync(join(tmpdir(), 'ux-test-'));
  writeDemo(dir, opts);
  return { dir, done: () => rmSync(dir, { recursive: true, force: true }) };
}
export function put(dir, rel, text) {
  mkdirSync(dirname(join(dir, rel)), { recursive: true });
  writeFileSync(join(dir, rel), text);
}
