#!/usr/bin/env node
// Record the installed TeX Live year and the LaTeX packages that posts use → src/texlive.json, for
// /stack/. TeX Live has no lockfile and Vercel has no LaTeX.
//   node scripts/texlive.mjs            after adding a LaTeX package to a post
//   node scripts/texlive.mjs --update   first update TinyTeX (`pnpm maintain` does this)
// Updates come from the daily TeX Live archive as it was 7 days ago, like the minimum release age of
// the other package managers. `snapshot` is that day: the archive still has the same packages later.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src/texlive.json');
const run = (command, ...args) => execFileSync(command, args, { encoding: 'utf8' }).trim();

let { snapshot } = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {};
if (process.argv.includes('--update')) {
  const day = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const repository = `https://www.texlive.info/tlnet-archive/${day.replaceAll('-', '/')}/tlnet`;
  // Throws if it fails, so the file keeps the day of the last update that worked.
  execFileSync('tlmgr', ['--repository', repository, 'update', '--self', '--all'], {
    stdio: 'inherit',
  });
  snapshot = day;
}

// What the LaTeX blocks of posts load: \usepackage[…]{a,b} and tabularray's \UseTblrLibrary{…}
const names = new Set();
for (const file of fs.globSync('content/writing/*/*.{qmd,Rmd}', { cwd: ROOT })) {
  const text = fs.readFileSync(path.join(ROOT, file), 'utf8');
  for (const [, code] of text.matchAll(/^```\{\.latex[^\n]*\n([^]*?)^```/gm))
    for (const [, list] of code.matchAll(
      /^[^%\n]*\\(?:usepackage|UseTblrLibrary)(?:\[[^\]]*\])?\{([^}]+)\}/gm,
    ))
      for (const name of list.split(',')) names.add(name.trim());
}

const packages = {};
for (const name of [...names].sort()) {
  // The folder of the .sty file is the package in TeX Live and on CTAN: lmodern.sty is in lm.
  const ctan = path.basename(path.dirname(run('kpsewhich', `${name}.sty`)));
  if (ctan === 'base') continue; // comes with LaTeX itself, such as fontenc
  const version = run('tlmgr', 'info', '--only-installed', '--data', 'cat-version', ctan);
  packages[name] = version ? { ctan, version } : { ctan }; // some have none, such as caption
}

const year = run('tlmgr', '--version').match(/TeX Live .* version (\d{4})/)?.[1];
if (!year) throw new Error('No TeX Live year in `tlmgr --version`');
fs.writeFileSync(OUT, `${JSON.stringify({ year, snapshot, packages }, null, 2)}\n`);
console.log(`src/texlive.json: TeX Live ${year}, ${Object.keys(packages).join(', ')}`);
