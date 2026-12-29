#!/usr/bin/env node
// Download the hex stickers of the packages in src/r-packages.json → src/assets/hex/<name>.webp (256 px high).
//   pnpm hexes            packages that have no hex and were not looked up before
//   pnpm hexes renv btw   look for these again
//   pnpm hexes --all      look again for every package without a hex
// Packages without an official hex are kept in src/assets/hex/none.json, so `pnpm lint:prose`
// (rule package-hex) knows that nothing is missing. A logo in another shape doesn't count.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(ROOT, 'src/assets/hex');
const NONE = path.join(OUT, 'none.json');
const HEIGHT = 256;
// sharp comes with Astro; pnpm only lets Astro itself import it.
const require = createRequire(import.meta.url);
const sharp = createRequire(require.resolve('astro/package.json'))('sharp');

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const packages = readJson(path.join(ROOT, 'src/r-packages.json'));
const none = new Set(fs.existsSync(NONE) ? readJson(NONE) : []);
const target = (name) => path.join(OUT, `${name.toLowerCase()}.webp`);

// Hexes that are somewhere else.
const ELSEWHERE = {
  rig: 'https://raw.githubusercontent.com/r-lib/rig/HEAD/logo/posit/png/rig-hex-6.png',
};

/** Where a hex can be: Posit's collection, the package's website, and its source on CRAN. */
function places(name) {
  const github = 'https://raw.githubusercontent.com';
  const site = packages[name].replace(/\/?$/, '/');
  const own = site.startsWith('https://cran.r-project.org/') ? [] : [`${site}logo`];
  return [
    ...(ELSEWHERE[name] ? [ELSEWHERE[name]] : []),
    `${github}/rstudio/hex-stickers/HEAD/PNG/${name}.png`,
    ...[...own, `${github}/cran/${name}/HEAD/man/figures/logo`].flatMap((logo) => [
      `${logo}.png`,
      `${logo}.svg`,
    ]),
  ];
}

/** The image at a URL, trimmed, if there is one and it is a hexagon. */
async function hexagon(url) {
  const response = await fetch(url, { signal: AbortSignal.timeout(30_000) });
  if (response.status === 404) return;
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  if (!response.headers.get('content-type')?.match(/^(image|text\/plain|application\/octet)/))
    return; // a "not found" page that answers 200
  const data = Buffer.from(await response.arrayBuffer());
  const png = await sharp(data, url.endsWith('.svg') ? { density: 300 } : {})
    .png()
    .toBuffer(); // trim and resize need separate passes
  const { data: image, info } = await sharp(png).trim().toBuffer({ resolveWithObject: true });
  return Math.abs(info.height / info.width - 2 / Math.sqrt(3)) < 0.03 ? image : undefined;
}

async function find(name) {
  for (const url of places(name)) {
    const image = await hexagon(url);
    if (!image) continue;
    await sharp(image)
      .resize({ height: HEIGHT, withoutEnlargement: true })
      .webp({ quality: 90 })
      .toFile(target(name));
    none.delete(name);
    console.log(`${name}: ${path.relative(ROOT, target(name))} from ${url}`);
    return;
  }
  none.add(name);
  console.log(`${name}: no official hex`);
}

const args = process.argv.slice(2).filter((a) => a !== '--');
const named = args.filter((a) => !a.startsWith('--'));
const unknown = named.filter((name) => !Object.hasOwn(packages, name));
if (unknown.length) {
  console.error(`Not in src/r-packages.json: ${unknown.join(', ')}`);
  process.exit(1);
}
const names = named.length
  ? named
  : Object.keys(packages).filter(
      (name) => !fs.existsSync(target(name)) && (args.includes('--all') || !none.has(name)),
    );
const results = await Promise.allSettled(names.map(find));
// A failed download is not a "no": the package stays off the list and is tried again next time.
results.forEach((result, i) => {
  if (result.status === 'rejected') console.error(`${names[i]}: ${result.reason.message}`);
});
fs.writeFileSync(NONE, `${JSON.stringify([...none].sort(), null, 2)}\n`);
if (!names.length) console.log('Every package has its hex, or none exists.');
process.exit(results.some((result) => result.status === 'rejected') ? 1 : 0);
