// Fake credentials for tests are built from pieces at run time, so this repository never contains one.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';

// Join pieces at run time, so a test string that looks like a leak never sits in this repository as one.
export const j = (...parts) => parts.join('');

export const fake = {
  anthropic: () => ['sk', 'ant', 'api03', 'Zk3pQ8vLm2XwR7nB4tYh9sD1fGaJ'].join('-'),
  github: () => ['gh', 'p_'].join('') + 'aB3dE5gH7jK9mN1pQ3rS5tU7vW9xY1zA3bC5',
  aws: () => 'AKIA' + 'IOSFODNN7EXAMPL' + 'E',
  stripe: () => ['sk', 'live', 'Ab12Cd34Ef56Gh78Ij90'].join('_'),
  google: () => 'AIza' + 'SyA1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q',
  slack: () => ['xo', 'xb'].join('') + '-123456789012-abcdefghijkl',
  tavily: () => ['tvly', 'dev-Ab12Cd34Ef56Gh78Ij90Kl12'].join('-'),
  jwt: () => ['eyJhbGciOiJIUzI1NiJ9', 'eyJzdWIiOiIxMjM0NTY3ODkwIn0', 'dBjftJeZ4CVPmB92K27uhbUJU1p1r'].join('.'),
  privateKey: () => ['-----BEGIN', 'RSA PRIVATE KEY-----'].join(' '),
  generic: () => 'API_KEY = "' + 'Zk3pQ8vLm2XwR7nB4tYh' + '"',
  dbUrl: () => ['postgres', '://admin:hunter2pass@db.example.com:5432/app'].join(''),
};

export function makeRepo() {
  const dir = mkdtempSync(join(tmpdir(), 'ux-scan-'));
  const git = (...a) => execFileSync('git', ['-c', 'user.name=Test', '-c', 'user.email=test@example.com', '-c', 'commit.gpgsign=false', ...a], { cwd: dir, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  git('init', '-q', '-b', 'main');
  return {
    dir, git,
    write(rel, data) { mkdirSync(dirname(join(dir, rel)), { recursive: true }); writeFileSync(join(dir, rel), data); },
    remove(rel) { rmSync(join(dir, rel), { force: true }); },
    commit(msg = 'change') { git('add', '-A'); git('commit', '-q', '-m', msg, '--allow-empty'); return git('rev-parse', 'HEAD'); },
    done() { rmSync(dir, { recursive: true, force: true }); },
  };
}
