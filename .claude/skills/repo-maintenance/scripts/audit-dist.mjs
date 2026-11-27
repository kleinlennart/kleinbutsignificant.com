#!/usr/bin/env node
// Offline audit of the built site in dist/ (run `pnpm build` first). No network, no dependencies.
//
//   node .claude/skills/repo-maintenance/scripts/audit-dist.mjs           # summary, a few examples per issue
//   node .claude/skills/repo-maintenance/scripts/audit-dist.mjs --all     # every occurrence
//
// Checks every Astro-built HTML page; standalone embedded HTML is skipped (redirect stubs and 404 get only the checks that apply to them):
//   head tags   lang, <title>, meta description, canonical (absolute, on the site, matching the path),
//               og:title / og:description / og:image (absolute; on-site images must exist in dist/)
//   content     exactly one <h1>, <img> without an alt attribute (alt="" is fine: decorative)
//   links       internal href/src (absolute and relative) that resolve to no file in dist/
// and the site as a whole: sitemap vs. pages, robots.txt, rss.xml, redirect targets.
// Exit code 1 if anything is an error, 0 if there are only warnings.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..');
const DIST = path.join(ROOT, 'dist');
const SHOW_ALL = process.argv.includes('--all');
const EXAMPLES = 3;

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/index.html not found: run `pnpm build` first.');
  process.exit(2);
}

const config = fs.readFileSync(path.join(ROOT, 'astro.config.mjs'), 'utf8');
const SITE = new URL(config.match(/site:\s*['"]([^'"]+)['"]/)?.[1] ?? 'https://example.invalid');

// --- helpers ---------------------------------------------------------------
const walk = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((d) => {
    const p = path.join(dir, d.name);
    return d.isDirectory() ? walk(p) : [p];
  });

// Attribute value, '' for a valueless attribute (minified `alt` = alt=""), undefined if absent.
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}(?:\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+)))?(?=[\\s/>])`, 'i'));
  return m ? (m[1] ?? m[2] ?? m[3] ?? '') : undefined;
};
const tags = (html, name) => html.match(new RegExp(`<${name}\\b[^>]*>`, 'gi')) ?? [];
const meta = (html, key) => {
  const t = tags(html, 'meta').find((m) => (attr(m, 'name') ?? attr(m, 'property')) === key);
  return t ? (attr(t, 'content') ?? '') : undefined;
};
const decode = (s) =>
  s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// URL path of a page file: dist/writing/x/index.html -> /writing/x/
const urlPath = (file) => {
  const rel = '/' + path.relative(DIST, file).split(path.sep).join('/');
  return rel.endsWith('/index.html') ? rel.slice(0, -'index.html'.length) : rel;
};

// Does an on-site URL path resolve to a file in dist/?
const resolves = (p) => {
  let clean;
  try {
    clean = decodeURIComponent(p.split(/[?#]/)[0]);
  } catch {
    clean = p.split(/[?#]/)[0];
  }
  if (clean === '' || clean === '/') return true;
  const f = path.join(DIST, clean);
  return (
    (fs.existsSync(f) && fs.statSync(f).isFile()) ||
    fs.existsSync(path.join(f, 'index.html')) ||
    fs.existsSync(f + '.html') ||
    fs.existsSync(f.replace(/[\\/]$/, '') + '.html') // /404/ -> 404.html
  );
};

const issues = new Map(); // key -> { level, items: [] }
const report = (level, key, item) => {
  if (!issues.has(key)) issues.set(key, { level, items: [] });
  issues.get(key).items.push(item);
};

// --- pages -----------------------------------------------------------------
const files = walk(DIST);
const pages = files.filter((f) => f.endsWith('.html'));
const indexable = new Set();
const redirects = [];
let standalone = 0;

for (const file of pages) {
  const html = fs.readFileSync(file, 'utf8');
  const here = urlPath(file);
  // Standalone HTML embedded in a post or project (Quarto/htmlwidget output) is an asset, not a page.
  const isAstroPage = /<meta[^>]+name=["']?generator["']?[^>]+Astro/i.test(html) || /http-equiv=["']?refresh/i.test(html);
  if (!isAstroPage) {
    standalone++;
    continue;
  }
  const isRedirect = /http-equiv=["']?refresh/i.test(html);
  const is404 = here === '/404.html';
  const noindex = /<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html);

  if (isRedirect) {
    const target = html.match(/http-equiv=["']?refresh["']?\s+content=["'][^"']*url=([^"']+)/i)?.[1];
    redirects.push(here);
    if (target && target.startsWith('/') && !resolves(target)) report('error', 'redirect target missing', `${here} -> ${target}`);
    continue;
  }
  if (!noindex && !is404) indexable.add(here);

  // head
  if (attr(html.match(/<html\b[^>]*>/i)?.[0] ?? '', 'lang') === undefined) report('error', 'no <html lang>', here);
  const title = html.match(/<title>([^<]*)<\/title>/i)?.[1]?.trim();
  if (!title) report('error', 'no <title>', here);
  else if (title.length > 70) report('warn', 'title longer than 70 chars', `${here} (${title.length})`);

  if (!is404) {
    const desc = meta(html, 'description');
    if (!desc) report('error', 'no meta description', here);
    else {
      const len = decode(desc).length;
      if (len < 50 || len > 170) report('warn', 'meta description outside 50–170 chars', `${here} (${len})`);
    }

    const canonicalTag = tags(html, 'link').find((l) => attr(l, 'rel') === 'canonical');
    const canonical = canonicalTag && attr(canonicalTag, 'href');
    if (!canonical) report('error', 'no canonical link', here);
    else {
      try {
        const c = new URL(canonical);
        if (c.host !== SITE.host) report('error', 'canonical on another host', `${here} -> ${canonical}`);
        else if (c.pathname.replace(/\/$/, '') !== here.replace(/\/$/, ''))
          report('warn', 'canonical path differs from page path', `${here} -> ${c.pathname}`);
      } catch {
        report('error', 'canonical not an absolute URL', `${here} -> ${canonical}`);
      }
    }

    for (const key of ['og:title', 'og:description']) if (!meta(html, key)) report('warn', `no ${key}`, here);
    const ogImage = meta(html, 'og:image');
    if (!ogImage) report('warn', 'no og:image', here);
    else {
      try {
        const u = new URL(ogImage);
        if (u.host === SITE.host && !resolves(u.pathname)) report('error', 'og:image file missing', `${here} -> ${u.pathname}`);
      } catch {
        report('error', 'og:image not an absolute URL', `${here} -> ${ogImage}`);
      }
    }
  }

  // content
  const h1s = tags(html, 'h1').length;
  if (h1s !== 1) report('warn', 'not exactly one <h1>', `${here} (${h1s})`);
  for (const img of tags(html, 'img')) {
    if (attr(img, 'alt') === undefined) report('error', '<img> without alt', `${here}: ${attr(img, 'src') ?? '?'}`);
  }

  // internal links and assets
  const refs = [...tags(html, 'a'), ...tags(html, 'link')].map((t) => attr(t, 'href'));
  refs.push(...[...tags(html, 'img'), ...tags(html, 'script'), ...tags(html, 'source'), ...tags(html, 'iframe')].map((t) => attr(t, 'src')));
  for (const raw of refs) {
    if (!raw) continue;
    const ref = decode(raw.trim());
    if (/^(#|[a-z][a-z0-9+.-]*:|\/\/)/i.test(ref)) {
      // External or same-page; on-site absolute URLs still get checked.
      if (/^https?:/i.test(ref)) {
        const u = new URL(ref);
        if (u.host === SITE.host && !resolves(u.pathname)) report('error', 'broken internal link', `${here} -> ${ref}`);
      }
      continue;
    }
    const target = ref.startsWith('/') ? ref : new URL(ref, new URL(here, SITE)).pathname;
    if (!resolves(target)) report('error', 'broken internal link', `${here} -> ${ref}`);
  }
}

// --- site-wide -------------------------------------------------------------
const sitemapFiles = files.filter((f) => /sitemap-\d+\.xml$/.test(f));
if (!sitemapFiles.length) report('error', 'no sitemap', 'dist/sitemap-*.xml');
else {
  const inSitemap = new Set(
    sitemapFiles.flatMap((f) => [...fs.readFileSync(f, 'utf8').matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)),
  );
  const norm = (p) => p.replace(/\/$/, '') || '/';
  const sitemapNorm = new Set([...inSitemap].map(norm));
  for (const p of inSitemap) if (!resolves(p)) report('error', 'sitemap URL has no page', p);
  for (const p of inSitemap) if (redirects.map(norm).includes(norm(p))) report('warn', 'sitemap lists a redirect', p);
  for (const p of indexable) if (!sitemapNorm.has(norm(p))) report('warn', 'page missing from sitemap', p);
}

const robots = path.join(DIST, 'robots.txt');
if (!fs.existsSync(robots)) report('warn', 'no robots.txt', 'dist/robots.txt (add public/robots.txt with a Sitemap: line)');
else if (!/^sitemap:/im.test(fs.readFileSync(robots, 'utf8'))) report('warn', 'robots.txt has no Sitemap: line', 'dist/robots.txt');
if (!fs.existsSync(path.join(DIST, 'rss.xml'))) report('warn', 'no rss.xml', 'dist/rss.xml');

// --- output ----------------------------------------------------------------
const content = pages.length - redirects.length - standalone;
console.log(
  `audit-dist: ${content} pages, ${redirects.length} redirect stubs, ${standalone} standalone HTML skipped, site ${SITE.origin}`,
);
const sorted = [...issues].sort(([, a], [, b]) => (a.level === b.level ? b.items.length - a.items.length : a.level === 'error' ? -1 : 1));
if (!sorted.length) console.log('No issues.');
for (const [key, { level, items }] of sorted) {
  console.log(`\n${level === 'error' ? 'ERROR' : 'warn '} ${key}: ${items.length}`);
  for (const item of SHOW_ALL ? items : items.slice(0, EXAMPLES)) console.log(`  ${item}`);
  if (!SHOW_ALL && items.length > EXAMPLES) console.log(`  … ${items.length - EXAMPLES} more (--all)`);
}
process.exit(sorted.some(([, v]) => v.level === 'error') ? 1 : 0);
