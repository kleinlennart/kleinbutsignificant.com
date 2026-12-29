#!/usr/bin/env node
// Record the LaTeX packages that posts use, with their versions → src/texlive.json, for /stack/. Vercel
// has no LaTeX to ask.
//   node scripts/texlive.mjs            after adding a LaTeX package to a post
//   node scripts/texlive.mjs --update   first update TinyTeX (`pnpm maintain` does this)
// Updates come from the daily TeX Live archive as it was 7 days ago, like the minimum release age of
// the other package managers. That day is the pin in .texlive-snapshot, which the latex-manuals skill reads
// too: the archive still has the same packages later.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src/texlive.json');
const PIN = path.join(ROOT, '.texlive-snapshot');
const run = (command, ...args) => execFileSync(command, args, { encoding: 'utf8' }).trim();

if (process.argv.includes('--update')) {
  const day = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const repository = `https://www.texlive.info/tlnet-archive/${day.replaceAll('-', '/')}/tlnet`;
  // Throws if it fails, so the pin keeps the day of the last update that worked.
  execFileSync('tlmgr', ['--repository', repository, 'update', '--self', '--all'], {
    stdio: 'inherit',
  });
  fs.writeFileSync(PIN, fs.readFileSync(PIN, 'utf8').replace(/^\d{4}-\d\d-\d\d$/m, day));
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

fs.writeFileSync(OUT, `${JSON.stringify({ packages }, null, 2)}\n`);
console.log(`src/texlive.json: ${Object.keys(packages).join(', ')}`);
