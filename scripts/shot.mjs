// Screenshot a live site as a project cover with headless Chrome.
//   pnpm shot <slug> <url>           → content/projects/images/<slug>.jpg
//   pnpm shot <path/to/out.jpg> <url> any output path (e.g. to refresh an existing cover)
// 1440×900 viewport at 2× = 2880×1800 (16:10, see docs/STYLE.md), light mode.
// Set CHROME to override the browser path, WAIT (ms) to give slow sites longer (default 5000).
// HEIGHT and SCALE change the viewport height (CSS px) and device scale, e.g. for a whole-page check:
//   SCALE=1 HEIGHT=12000 pnpm shot page.png http://localhost:4321/projects/
// (#anchor URLs come out blank in headless Chrome; take a tall shot and crop instead.)
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [target, url] = process.argv.slice(2);
if (!target || !url || !/^https?:\/\//.test(url)) {
  console.error('Usage: pnpm shot <slug> | <out.jpg> <https://…>');
  process.exit(1);
}

const out = /\.(jpe?g|png)$/i.test(target)
  ? path.resolve(target)
  : path.join(root, 'content/projects/images', `${target}.jpg`);

const chrome =
  process.env.CHROME ??
  [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
  ].find(existsSync);
if (!chrome) {
  console.error('Chrome not found; set CHROME=/path/to/chrome');
  process.exit(1);
}

execFileSync(
  chrome,
  [
    '--headless',
    '--disable-gpu',
    '--hide-scrollbars',
    `--force-device-scale-factor=${process.env.SCALE ?? 2}`,
    `--window-size=1440,${process.env.HEIGHT ?? 900}`,
    `--virtual-time-budget=${process.env.WAIT ?? 5000}`,
    `--screenshot=${out}`,
    url,
  ],
  { stdio: ['ignore', 'ignore', 'ignore'] },
);
if (!existsSync(out)) {
  console.error(`No screenshot written for ${url}`);
  process.exit(1);
}
console.log(path.relative(root, out) || out);
