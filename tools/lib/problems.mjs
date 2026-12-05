import { loadAll } from './load.mjs';
import { checkModel } from './rules.mjs';

export function loadAndCheck(root) {
  const loaded = loadAll(root);
  const problems = [...loaded.problems, ...checkModel(loaded, root)];
  return { loaded, problems };
}

export function printProblems(problems, out = console) {
  const sorted = [...problems].sort((a, b) => (a.file + a.path < b.file + b.path ? -1 : 1));
  for (const p of sorted) {
    const where = `${p.file}${p.path ? ' → ' + p.path : ''}`;
    // GitHub Actions turns ::error lines into annotations on the file; elsewhere it is still readable.
    if (process.env.GITHUB_ACTIONS) out.log(`::${p.level} file=${p.file},title=${p.level === 'error' ? 'Record problem' : 'Record note'}::${(p.path ? p.path + ' ' : '') + p.message}`);
    else out.log(`${p.level === 'error' ? 'ERROR  ' : 'warning'} ${where}: ${p.message}`);
  }
}
