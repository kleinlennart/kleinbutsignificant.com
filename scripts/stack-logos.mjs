#!/usr/bin/env node
// Download the logos on /stack/ that Simple Icons lacks → src/assets/stack/<name>.webp (96 px high).
//   pnpm logos           only the missing ones
//   pnpm logos --all     refresh all of them
//   pnpm logos rig air   just these
// The files are committed, so neither the build nor the page depends on these sites.
// An R package gets its hex on /stack/ by itself once a file with its name is here.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src/assets/stack');
const HEIGHT = 96; // shown at 26 px or less: enough for 3× screens
// sharp comes with Astro; pnpm only lets Astro itself import it.
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('astro/package.json'))('sharp');

const raw = (repo, file) => `https://raw.githubusercontent.com/${repo}/HEAD/${file}`;
const hex = (name) => raw('rstudio/hex-stickers', `PNG/${name}.png`); // CC0
const iconify = (icon) => `https://api.iconify.design/${icon}.svg`;

const LOGOS = {
  // R: hex stickers
  rig: raw('r-lib/rig', 'logo/posit/png/rig-hex-6.png'),
  air: raw('posit-dev/air', 'docs/images/favicon.svg'),
  btw: hex('btw'),
  knitr: hex('knitr'),
  lintr: hex('lintr'),
  ragg: hex('ragg'),
  reticulate: hex('reticulate'),
  rmarkdown: hex('rmarkdown'),
  systemfonts: hex('systemfonts'),
  tidyverse: hex('tidyverse'),
  easystats: raw('easystats/easystats', 'man/figures/logo.png'),
  parameters: raw('easystats/parameters', 'man/figures/logo.png'),
  paletteer: raw('EmilHvitfeldt/paletteer', 'man/figures/logo.png'),
  // {R}, {uv}, {Docker}, … in posts: flat (Simple Icons, CC0), Python in its two colours
  r: `${iconify('simple-icons/r')}?color=%23276dc3`,
  python: iconify('logos/python'),
  uv: `${iconify('simple-icons/uv')}?color=%23de5fe9`,
  docker: `${iconify('simple-icons/docker')}?color=%236172ff`,
  quarto: `${iconify('simple-icons/quarto')}?color=%2339729e`,
  html: `${iconify('simple-icons/html5')}?color=%23e34f26`,
  pdf: `${iconify('ph/file-pdf-fill')}?color=%23d93025`, // Phosphor (MIT); PDF has no logo of its own
  overleaf: `${iconify('simple-icons/overleaf')}?color=%2347a141`,
  // Icon sets: gilbarbara/logos (CC0), vscode-icons (MIT)
  vscode: iconify('logos/visual-studio-code'),
  playwright: iconify('logos/playwright'),
  devcontainer: iconify('vscode-icons/file-type-devcontainer'),
  sitemap: iconify('vscode-icons/file-type-sitemap'),
  // The tools' own sites
  shiki: raw('shikijs/shiki', 'docs/public/logo.svg'),
  axe: { url: 'https://www.deque.com/wp-content/uploads/2025/10/favicon.svg', tile: true },
  'better-bibtex': raw('retorquere/zotero-better-bibtex', 'content/skin/better-bibtex.svg'),
  llmstxt: 'https://llmstxt.org/favicon.ico',
  posit: { url: 'https://github.com/posit-dev.png', tile: true },
  gitlens: { extension: 'eamodio.gitlens' },
  'material-icon-theme': { extension: 'pkief.material-icon-theme' },
};

async function get(url, options) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response;
}

/** Icon of a VS Code extension, from the Marketplace. */
async function extensionIcon(id) {
  const response = await get(
    'https://marketplace.visualstudio.com/_apis/public/gallery/extensionquery',
    {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        accept: 'application/json;api-version=3.0-preview.1',
      },
      body: JSON.stringify({ filters: [{ criteria: [{ filterType: 7, value: id }] }], flags: 914 }),
    },
  );
  const { files } = (await response.json()).results[0].extensions[0].versions[0];
  return files.find((f) => f.assetType === 'Microsoft.VisualStudio.Services.Icons.Default').source;
}

/** Largest image in an .ico, which sharp can't read: a PNG, or a bottom-up 32-bit bitmap. */
function fromIco(ico) {
  const entries = Array.from({ length: ico.readUInt16LE(4) }, (_, i) => {
    const at = 6 + i * 16;
    return {
      size: ico[at] || 256,
      length: ico.readUInt32LE(at + 8),
      start: ico.readUInt32LE(at + 12),
    };
  });
  const { size, length, start } = entries.toSorted((a, b) => b.size - a.size)[0];
  const image = ico.subarray(start, start + length);
  if (image.readUInt32BE(0) === 0x89504e47) return sharp(image);
  if (image.readUInt16LE(14) !== 32) throw new Error('only 32-bit .ico bitmaps are supported');
  const header = image.readUInt32LE(0);
  const rgba = Buffer.alloc(size * size * 4);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const from = header + ((size - 1 - y) * size + x) * 4;
      const [b, g, r, a] = image.subarray(from, from + 4);
      rgba.set([r, g, b, a], (y * size + x) * 4);
    }
  return sharp(rgba, { raw: { width: size, height: size, channels: 4 } });
}

async function save(name) {
  const source = LOGOS[name];
  const url =
    typeof source === 'string' ? source : (source.url ?? (await extensionIcon(source.extension)));
  const data = Buffer.from(await (await get(url)).arrayBuffer());
  const image = url.endsWith('.ico')
    ? fromIco(data)
    : sharp(data, /\.svg(\?|$)/.test(url) ? { density: 600 } : {});
  const png = await image.png().toBuffer(); // trim and resize need separate passes
  // A square tile gets the rounded corners of the Simple Icons tiles; trimming would eat its colour.
  const corners = `<svg viewBox="0 0 22 22" width="${HEIGHT}" height="${HEIGHT}"><rect width="22" height="22" rx="5"/></svg>`;
  const trimmed = source.tile
    ? await sharp(await sharp(png).resize(HEIGHT, HEIGHT).toBuffer())
        .composite([{ input: Buffer.from(corners), blend: 'dest-in' }])
        .toBuffer()
    : await sharp(png).trim().toBuffer();
  const file = path.join(OUT, `${name}.webp`);
  await sharp(trimmed)
    .resize({ height: HEIGHT, withoutEnlargement: true })
    .webp({ quality: 90 })
    .toFile(file);
  console.log(`${path.relative(ROOT, file)} ${(fs.statSync(file).size / 1024).toFixed(1)} KB`);
}

const args = process.argv.slice(2).filter((a) => a !== '--');
const named = args.filter((a) => !a.startsWith('--'));
const unknown = named.filter((name) => !LOGOS[name]);
if (unknown.length) {
  console.error(`Not in LOGOS (scripts/stack-logos.mjs): ${unknown.join(', ')}`);
  process.exit(1);
}
fs.mkdirSync(OUT, { recursive: true });
const names = named.length
  ? named
  : Object.keys(LOGOS).filter(
      (name) => args.includes('--all') || !fs.existsSync(path.join(OUT, `${name}.webp`)),
    );
const results = await Promise.allSettled(names.map(save));
results.forEach((result, i) => {
  if (result.status === 'rejected') console.error(`${names[i]}: ${result.reason.message}`);
});
process.exit(results.some((result) => result.status === 'rejected') ? 1 : 0);
