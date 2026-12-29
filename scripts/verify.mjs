#!/usr/bin/env node
// Run the checks. Only failures print their output; the exit code is 1 if one failed.
//   pnpm verify          fast: everything except the browser tests
//   pnpm verify --full   the browser tests too, as CI does
// When to use which: CLAUDE.md, "Checks".
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const AUDIT = '.claude/skills/repo-maintenance/scripts/audit-dist.mjs';

// Commands in one step don't depend on each other and run at the same time.
// `check` and `build` both write to .astro/, and the audit and the tests read dist/.
const steps = [
  [
    'pnpm check',
    'pnpm lint',
    'pnpm lint:prose',
    'pnpm format:check',
    'pnpm format:qmd --check',
    'uv run air format --check .',
    'uv run ruff format --check .',
  ],
  ['pnpm build'],
  [`node ${AUDIT}`, ...(process.argv.includes('--full') ? ['pnpm test'] : [])],
];

const seconds = (start) => `${((performance.now() - start) / 1000).toFixed(1)}s`;

function run(command) {
  return new Promise((resolve) => {
    const start = performance.now();
    const [file, ...args] = command.split(' ');
    const child = spawn(file, args, { cwd: ROOT });
    let output = '';
    child.stdout.on('data', (data) => (output += data));
    child.stderr.on('data', (data) => (output += data));
    child.on('error', (error) => (output += error.message));
    child.on('close', (code) => {
      console.log(`${code === 0 ? '✓' : '✗'} ${command} (${seconds(start)})`);
      if (code !== 0) console.log(output);
      resolve(code === 0);
    });
  });
}

const start = performance.now();
let ok = true;
for (const step of steps) {
  ok = (await Promise.all(step.map(run))).every(Boolean);
  if (!ok) break; // a broken page fails the later steps too
}
console.log(`${ok ? 'All passed' : 'Failed'} in ${seconds(start)}`);
process.exit(ok ? 0 : 1);
