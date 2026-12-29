#!/usr/bin/env node
// Check posts against the writing rules in docs/STYLE.md.
//
//   pnpm lint:prose                  # every post in content/writing/
//   pnpm lint:prose <slug> | <file>  # one post
//
// Errors (exit 1; the rule can't be wrong):
//   subtitle-full-stop  `subtitle` ends with a full stop
//   function-link       an R function in the text, like `read_csv()`, without a link
//   tag-unknown         a tag that isn't in src/tags.json (new tag? add it there)
//   package-hex         {pkg} without a hex sticker that nobody looked for yet (pnpm hexes)
//   code-width          an R or Python line longer than 60 characters (lines with a URL are fine)
// Warnings (worth a look, can be wrong):
//   package-braces      a package from src/r-packages.json that isn't written as {readr}
//   planning-notes      a comment over several lines, which ends up in the page's source (not checked in drafts)
//   tool-braces         a tool with a logo (uv, Docker, …) that isn't written as {uv} (not checked in the archive)
//   tool-link           a tool without a logo (LuaLaTeX, TinyTeX, …) that is never linked (not checked in the archive)
//   package-unknown     {pkg} that isn't in src/r-packages.json, so it gets no link
//   oxford-comma        "a, b and c"
//   share-image         no `shareImage` (not checked in drafts and the archive)
//   share-description   neither `description` nor `subtitle`, so link previews show the site's text (same)
// In drafts, everything is a warning. To allow one case, put this on the line above it:
//   <!-- lint-ignore function-link -->
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { TOOLS } from '../src/plugins/rehype-r-packages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const POSTS = path.join(ROOT, 'content', 'writing');
const PACKAGES = Object.keys(
  JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'r-packages.json'), 'utf8')),
);
const TAGS = JSON.parse(fs.readFileSync(path.join(ROOT, 'src', 'tags.json'), 'utf8'));
// Also ordinary words: only checked in code font, where they can only mean the package.
const WORDS = new Set(
  'did glue haven here labelled margins mice ordinal parameters performance survey'.split(' '),
);
const WIDTH = 60;
// Tools without a logo: a normal link at the first mention.
const PLAIN_TOOLS = ['LuaLaTeX', 'pdfLaTeX', 'TinyTeX', 'TeX Live', 'CTAN'];
const ERRORS = new Set([
  'subtitle-full-stop',
  'function-link',
  'package-hex',
  'code-width',
  'tag-unknown',
]);
const HEXES = path.join(ROOT, 'src', 'assets', 'hex');
const NO_HEX = JSON.parse(fs.readFileSync(path.join(HEXES, 'none.json'), 'utf8'));
const lacksHex = (name) =>
  !NO_HEX.includes(name) && !fs.existsSync(path.join(HEXES, `${name.toLowerCase()}.webp`));

/** The file a post is written in: the .qmd/.Rmd if there is one, not its rendered .md. */
function source(slug) {
  return ['.qmd', '.Rmd', '.mdx', '.md']
    .map((ext) => path.join(POSTS, slug, slug + ext))
    .find((file) => fs.existsSync(file));
}

// Parts a rule must not read are replaced by spaces, so positions stay right.
const blank = (text) => text.replace(/[^\n]/g, ' ');
const escape = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The listed tag someone probably meant: other capitals, a plural, or a longer form of it. */
function closestTag(tag) {
  const plain = (t) => t.toLowerCase().replace(/[^a-z0-9]/g, '');
  return TAGS.filter(
    (t) => plain(t) === plain(tag) || (t.length > 1 && similar(plain(t), plain(tag))),
  )
    .sort((a, b) => b.length - a.length)
    .at(0);
}
const similar = (a, b) => a.startsWith(b) || b.startsWith(a);

/** @returns {{ index: number, rule: string, message: string }[]} */
function lint(raw) {
  const found = [];
  const add = (index, rule, message) => found.push({ index, rule, message });
  const text = raw.replace(/<!--[\s\S]*?-->/g, blank);

  const frontmatter = text.match(/^---\n[\s\S]*?\n---/)?.[0] ?? '';
  const subtitle = frontmatter.match(/^subtitle:.*?\.(['"]?)[ \t]*(#.*)?$/m);
  if (subtitle) add(subtitle.index, 'subtitle-full-stop', 'No full stop at the end of a subtitle');

  if (!/^(draft|archive): *true\b/m.test(frontmatter)) {
    if (!/^shareImage:/m.test(frontmatter))
      add(0, 'share-image', 'No share image: see "Share images" in docs/STYLE.md');
    if (!/^(description|subtitle):/m.test(frontmatter))
      add(0, 'share-description', 'No description for link previews and search results');
  }

  if (!/^draft: *true\b/m.test(frontmatter))
    for (const { 0: note, index } of raw.matchAll(/<!--[\s\S]*?-->/g))
      if (note.includes('\n'))
        add(index, 'planning-notes', 'Readers can see this in the page source: remove it');

  // `tags: [a, b]` or one `- a` per line
  const tags = frontmatter.match(/^tags:[ \t]*(\[[^\]]*\]|(?:#.*)?(?:\n[ \t]*- .*)+)/m);
  for (const match of tags?.[1].replace(/ #.*$/gm, blank).matchAll(/[^\s,[\]'"-][^,[\]'"\n]*/g) ??
    []) {
    const tag = match[0].trim();
    if (TAGS.includes(tag)) continue;
    const meant = closestTag(tag);
    const hint = meant ? `did you mean "${meant}"?` : 'new tag? Add it to src/tags.json';
    const start = tags.index + tags[0].length - tags[1].length;
    add(start + match.index, 'tag-unknown', `"${tag}": ${hint}`);
  }

  let hasR = false;
  const fence = /^(`{3,}|~{3,})[ \t]*\{?(\w*)[^\n]*\n([\s\S]*?)^\1/gm;
  for (const block of text.matchAll(fence)) {
    const [whole, , language, code] = block;
    if (language === 'r') hasR = true;
    if (!['r', 'python'].includes(language)) continue;
    if (/^#\| *(include|echo): *false/m.test(code)) continue;
    let index = block.index + whole.indexOf('\n') + 1;
    for (const line of code.split('\n')) {
      if (line.length > WIDTH && !/^#\||https?:\/\//.test(line))
        add(index + WIDTH, 'code-width', `${line.length} characters, the limit is ${WIDTH}`);
      index += line.length + 1;
    }
  }

  const prose = text
    .replace(/^---\n[\s\S]*?\n---/, blank)
    .replace(fence, blank)
    .replace(/^( {4}|\t)(?![-*+\d]).*$/gm, blank); // indented code, not nested lists

  if (hasR) {
    for (const match of prose.matchAll(/`((?:[\w.]+::)?[\w.]+)\([^`\n]*\)`/g)) {
      const line = prose.slice(prose.lastIndexOf('\n', match.index) + 1, match.index);
      if (/^#+ /.test(line)) continue; // headings stay plain
      const linked = line.lastIndexOf('[') > line.lastIndexOf(']');
      if (!linked)
        add(
          match.index,
          'function-link',
          `Link ${match[1]}() to its help page: Rscript -e 'downlit::autolink_url("${match[1].includes('::') ? '' : 'pkg::'}${match[1]}()")'`,
        );
    }
  }

  for (const match of prose.matchAll(/`([\w.]+)`/g))
    if (hasR && PACKAGES.includes(match[1]))
      add(match.index, 'package-braces', `Write the package as {${match[1]}}, not in code font`);

  const words = prose
    .replace(/`[^`\n]*`/g, (code) => 'x'.repeat(code.length))
    .replace(/\]\([^)\n]*\)/g, blank)
    .replace(/<[^>\n]*>/g, blank)
    .replace(/https?:\S+/g, blank);

  for (const name of PACKAGES.filter((p) => !WORDS.has(p)))
    for (const match of words.matchAll(
      new RegExp(`(?<![\\w{:./@-])${escape(name)}(?![\\w}:/-])`, 'g'),
    ))
      add(match.index, 'package-braces', `Write the package as {${name}}`);
  if (hasR)
    for (const match of words.matchAll(/(?<![\w$\\{])\{([A-Za-z][\w.]+)\}/g))
      if (!PACKAGES.includes(match[1]) && !Object.hasOwn(TOOLS, match[1]))
        add(
          match.index,
          'package-unknown',
          `{${match[1]}} has no link: add it to src/r-packages.json`,
        );

  if (!/^archive: *true\b/m.test(frontmatter))
    for (const name of Object.keys(TOOLS).filter((tool) => TOOLS[tool].href))
      for (const { index } of words.matchAll(
        new RegExp(`(?<![\\w{:./@-])${escape(name)}(?![\\w}:/-])`, 'g'),
      ))
        add(index, 'tool-braces', `Write {${name}}, which adds its logo and link`);
  if (!/^archive: *true\b/m.test(frontmatter))
    for (const name of PLAIN_TOOLS) {
      const index = words.search(new RegExp(`(?<!\\w)${name}(?!\\w)`));
      if (index !== -1 && !prose.includes(`[${name}`))
        add(index, 'tool-link', `Link ${name} at the first mention`);
    }
  const seen = new Set();
  for (const { 1: name, index } of words.matchAll(/(?<![\w$\\{])\{([A-Za-z][\w.]+)\}/g)) {
    if (seen.has(name) || !PACKAGES.includes(name) || !lacksHex(name)) continue;
    seen.add(name);
    add(index, 'package-hex', `{${name}} has no hex sticker yet: pnpm hexes ${name}`);
  }

  // "a, b and c". Skipped: a second part that starts a clause ("good, but x and y"), and sentences
  // that open with a clause of their own ("After that, x and y").
  const item = "[\\w{}*\\]'’%.-]+";
  const list = new RegExp(`(${item}), (${item}(?: ${item}){0,2}) (?:and|or) (?=[\\w{\\[*])`, 'g');
  const clause =
    /^(after|although|and|are|as|because|before|but|by|for|from|has|have|if|in|including|is|it|made|not|on|or|plus|since|so|sometimes|that|then|these|they|this|to|use|uses|was|we|when|where|which|while|who|with|you|your)$/i;
  for (const match of words.matchAll(list)) {
    if (match[1].endsWith('.') || clause.test(match[2].split(' ')[0])) continue;
    const before = words.slice(0, match.index + match[1].length);
    const opening = before.slice(Math.max(before.lastIndexOf('\n'), before.lastIndexOf('. ')) + 1);
    if (!opening.includes(',') && clause.test(opening.trim().split(' ')[0])) continue;
    add(
      match.index,
      'oxford-comma',
      `Oxford comma? "${raw.slice(match.index, match.index + match[0].length).trim()} …"`,
    );
  }
  return found;
}

const args = process.argv.slice(2).filter((a) => a !== '--');
const files = args.length
  ? args.map((a) => (/\.(qmd|rmd|mdx?)$/i.test(a) ? path.resolve(a) : source(a)))
  : fs.readdirSync(POSTS).map(source).filter(Boolean);
const missing = files.findIndex((file) => !file || !fs.existsSync(file));
if (missing !== -1) {
  console.error(`No post found for "${args[missing]}".`);
  process.exit(1);
}

let errors = 0;
let warnings = 0;
for (const file of files) {
  const raw = fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n');
  const lines = raw.split('\n');
  const draft = /^---\n[\s\S]*?^draft: *true\b[\s\S]*?\n---/m.test(raw);
  for (const { index, rule, message } of lint(raw).sort((a, b) => a.index - b.index)) {
    const before = raw.slice(0, index).split('\n');
    const ignored = lines[before.length - 2]?.match(/<!-- *lint-ignore +([\w -]+?) *-->/)?.[1];
    if (ignored?.split(/\s+/).includes(rule)) continue;
    const severity = ERRORS.has(rule) && !draft ? 'error' : 'warning';
    if (severity === 'error') errors++;
    else warnings++;
    const where = `${path.relative(ROOT, file)}:${before.length}:${before.at(-1).length + 1}`;
    console.log(`${where}: ${severity} ${rule}: ${message}`);
  }
}
console.log(`${files.length} post(s): ${errors} error(s), ${warnings} warning(s)`);
process.exit(errors ? 1 : 0);
