#!/usr/bin/env node
// Lighthouse scores for a few pages of the built site (run `pnpm build` first).
//
//   node .claude/skills/repo-maintenance/scripts/lighthouse.mjs              # /, /projects/, newest post
//   node .claude/skills/repo-maintenance/scripts/lighthouse.mjs /cv/ /art/   # other paths
//
// Serves dist/ with `astro preview` on port 4322 (a production preview, not a dev server; the
// owner's `pnpm dev` keeps 4321) and stops it afterwards. Mobile emulation, Lighthouse defaults.
// Prints one table row per page plus the failing audits; the JSON reports go to the OS temp dir.
// Bump LIGHTHOUSE when a newer release is a few weeks old. CHROME overrides the browser path.
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const LIGHTHOUSE = 'lighthouse@13.6.0';
const PORT = 4322;
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIST = path.join(ROOT, 'dist');
const OUT = fs.mkdtempSync(path.join(os.tmpdir(), 'lighthouse-'));
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/index.html not found: run `pnpm build` first.');
  process.exit(2);
}

// Newest post: the first /writing/<slug>/ link on the writing index.
const newestPost = () => {
  const html = fs.readFileSync(path.join(DIST, 'writing', 'index.html'), 'utf8');
  return html.match(/href="(\/writing\/[^"/#]+\/)"/)?.[1];
};
const paths = process.argv.slice(2).filter((a) => a.startsWith('/'));
if (!paths.length) paths.push('/', '/projects/', ...[newestPost()].filter(Boolean));

const base = `http://127.0.0.1:${PORT}`;
// Astro 7 runs preview servers in the background (with a lock file), like `pnpm dev --background`.
// Start one, and stop it at the end with `astro preview stop`. Leave anyone else's alone.
const astro = (...args) => spawnSync('pnpm', ['-s', 'astro', 'preview', ...args], { cwd: ROOT, encoding: 'utf8' });
if (/preview server running at/i.test(astro('status').stdout)) {
  console.error('A preview server is already running (`pnpm astro preview status`); stop it first or reuse it.');
  process.exit(1);
}
astro('--background', '--port', String(PORT), '--host', '127.0.0.1');
let stopped = false;
const stop = () => {
  if (!stopped) astro('stop');
  stopped = true;
};
process.on('exit', stop);
process.on('SIGINT', () => process.exit(130));

const up = async () => {
  for (let i = 0; i < 60; i++) {
    try {
      if ((await fetch(base + '/')).ok) return true;
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
};
if (!(await up())) {
  console.error(`astro preview did not come up on port ${PORT} (is something else using it?).`);
  process.exit(1);
}

const env = { ...process.env, ...(process.env.CHROME ? { CHROME_PATH: process.env.CHROME } : {}) };
const rows = [];
const failing = [];
for (const [i, p] of paths.entries()) {
  const out = path.join(OUT, `page-${i}.json`);
  const run = spawnSync(
    'npx',
    [
      '-y',
      LIGHTHOUSE,
      base + p,
      '--quiet',
      '--output=json',
      `--output-path=${out}`,
      `--only-categories=${CATEGORIES.join(',')}`,
      '--chrome-flags=--headless=new',
    ],
    { cwd: ROOT, env, encoding: 'utf8' },
  );
  if (run.status !== 0 || !fs.existsSync(out)) {
    rows.push(`| ${p} | failed: ${(run.stderr || '').trim().split('\n').pop()} |`);
    continue;
  }
  const lhr = JSON.parse(fs.readFileSync(out, 'utf8'));
  rows.push(`| ${p} | ${CATEGORIES.map((c) => Math.round((lhr.categories[c]?.score ?? 0) * 100)).join(' | ')} |`);
  for (const c of CATEGORIES) {
    for (const ref of lhr.categories[c]?.auditRefs ?? []) {
      const a = lhr.audits[ref.id];
      if (ref.weight > 0 && a.score !== null && a.score < 0.9) {
        failing.push(`${p} [${c}] ${a.title}${a.displayValue ? ` (${a.displayValue})` : ''}`);
      }
    }
  }
}

console.log(`Lighthouse (${LIGHTHOUSE.split('@')[1]}, mobile, local preview)\n`);
console.log(`| page | ${CATEGORIES.join(' | ')} |`);
console.log(`|---|${CATEGORIES.map(() => '---:').join('|')}|`);
console.log(rows.join('\n'));
console.log(failing.length ? `\nFailing audits:\n${failing.map((f) => `- ${f}`).join('\n')}` : '\nNo failing audits.');
// Print the temp dir as $TMPDIR/…, so pasting this output doesn't put a local path anywhere.
console.log(`\nJSON reports (chat only, not for the log): ${OUT.replace(os.tmpdir(), '$TMPDIR')}`);
stop();
