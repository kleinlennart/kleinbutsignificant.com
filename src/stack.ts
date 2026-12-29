// Everything on /stack/, in page order. To drop a tool, delete its line.
// `note` only where the name doesn't say enough; `uses` are indented below their tool; `more` is
// a collapsed list. Package lists come from the manifests, so they need no upkeep here.
import {
  siAstro,
  siClaudecode,
  siDependabot,
  siGithub,
  siGithubactions,
  siGooglechrome,
  siJson,
  siLatex,
  siLighthouse,
  siMermaid,
  siNodedotjs,
  siObsidian,
  siOxc,
  siPhosphoricons,
  siPnpm,
  siPrettier,
  siPython,
  siQuarto,
  siR,
  siRevealdotjs,
  siRss,
  siRuff,
  siSharp,
  siSimpleicons,
  siTypescript,
  siUv,
  siVercel,
  siVite,
  siZod,
  siZotero,
} from 'simple-icons';
import type { ImageMetadata } from 'astro';
import { SITE } from './consts';
import { extension, extensions, locked, npm, packages, pinned, python, r } from './lib/versions';

/** A Simple Icons logo, a downloaded one (`pnpm logos`), a plain hex around a logo, or a letter. */
export type ToolIcon =
  | { path: string; hex: string }
  | { image: ImageMetadata }
  | { hexagon: string }
  | { text: string; color?: string; serif?: boolean };

export interface Tool {
  name: string;
  icon?: ToolIcon;
  href: string;
  version?: string;
  note?: string;
  uses?: Tool[];
  more?: { label: string; tools: Tool[] };
}

const files = import.meta.glob<ImageMetadata>('./assets/stack/*.webp', {
  eager: true,
  import: 'default',
});
const findLogo = (name: string) => {
  const image = files[`./assets/stack/${name}.webp`];
  return image && { image };
};
function logo(name: string): ToolIcon {
  const found = findLogo(name);
  if (!found) throw new Error(`/stack/: no logo for ${name}: add it to scripts/stack-logos.mjs`);
  return found;
}
/** R packages with their hex sticker, or a plain hex with the R logo for those without one. */
const withHex = (tools: Tool[]) =>
  tools.map((tool) => ({ ...tool, icon: findLogo(tool.name) ?? { hexagon: siR.path } }));

const own = (path: string) => `${SITE.repo}/blob/master/${path}`;
const packageList = (tools: Tool[], total: number) => ({
  label: `${tools.length} packages, ${total} in the lockfile`,
  tools,
});

/** Everything in src/plugins/ and src/integrations/. */
const ownPlugins: Tool[] = [
  {
    name: 'remark-obsidian',
    href: own('src/plugins/remark-obsidian.mjs'),
    note: 'wikilinks, embeds',
  },
  {
    name: 'rehype-sidenotes',
    href: own('src/plugins/rehype-sidenotes.mjs'),
    note: 'footnotes in the margin',
  },
  {
    name: 'rehype-cite-links',
    href: own('src/plugins/rehype-cite-links.mjs'),
    note: 'clickable DOIs',
  },
  {
    name: 'rehype-external-links',
    href: own('src/plugins/rehype-external-links.mjs'),
    note: 'signs after links, new tab',
  },
  {
    name: 'rehype-r-packages',
    href: own('src/plugins/rehype-r-packages.mjs'),
    note: 'R packages with link and hex',
  },
  {
    name: 'rehype-latex-packages',
    href: own('src/plugins/rehype-latex-packages.mjs'),
    note: 'LaTeX packages with link to CTAN',
  },
  {
    name: 'rehype-quarto-figures',
    href: own('src/plugins/rehype-quarto-figures.mjs'),
    note: 'alt texts, dark charts',
  },
  {
    name: 'rehype-decimal-align',
    href: own('src/plugins/rehype-decimal-align.mjs'),
    note: 'numbers in tables',
  },
  {
    name: 'rehype-code-file',
    href: own('src/plugins/rehype-code-file.mjs'),
    note: 'file names on code',
  },
  {
    name: 'rehype-code-output',
    href: own('src/plugins/rehype-code-output.mjs'),
    note: 'output set apart from code',
  },
  {
    name: 'rehype-code-links',
    href: own('src/plugins/rehype-code-links.mjs'),
    note: 'links to a line of code',
  },
  {
    name: 'content-assets',
    href: own('src/integrations/content-assets.mjs'),
    note: 'files in post folders',
  },
  {
    name: 'quarto-render',
    href: own('src/integrations/quarto-render.mjs'),
    note: 'renders posts on save',
  },
];

export const STACK_SECTIONS: { title: string; tools: Tool[] }[] = [
  {
    title: 'Write',
    tools: [
      { name: 'Obsidian', icon: siObsidian, href: 'https://obsidian.md' },
      {
        name: 'VS Code',
        icon: logo('vscode'),
        href: 'https://code.visualstudio.com',
        uses: [
          {
            name: 'GitHub Dark',
            icon: siGithub,
            href: extension('github.github-vscode-theme'),
            note: 'theme',
          },
          {
            name: 'Material Icon Theme',
            icon: logo('material-icon-theme'),
            href: extension('pkief.material-icon-theme'),
            note: 'file icons',
          },
          {
            name: 'GitLens',
            icon: logo('gitlens'),
            href: extension('eamodio.gitlens'),
            note: 'Git history, blame',
          },
        ],
        more: { label: `${extensions().length} extensions for this repo`, tools: extensions() },
      },
      {
        name: 'Zotero',
        icon: siZotero,
        href: 'https://www.zotero.org',
        uses: [
          {
            name: 'Better BibTeX',
            icon: logo('better-bibtex'),
            href: 'https://retorque.re/zotero-better-bibtex/',
            note: 'exports references.json',
          },
          {
            name: 'APSA',
            icon: { text: 'A', color: '#1F4E8C' },
            href: own('csl/apsa.csl'),
            note: 'citation style',
          },
          {
            name: 'zotero-cli',
            icon: siZotero,
            href: 'https://github.com/54yyyu/zotero-mcp',
            note: 'finds, adds sources from the shell',
          },
        ],
      },
    ],
  },
  {
    title: 'Compute',
    tools: [
      {
        name: 'Quarto',
        icon: siQuarto,
        href: 'https://quarto.org',
        version: pinned.quarto(),
        uses: [
          { name: 'reveal.js', icon: siRevealdotjs, href: 'https://revealjs.com', note: 'slides' },
          { name: 'Mermaid', icon: siMermaid, href: 'https://mermaid.js.org', note: 'diagrams' },
        ],
      },
      {
        name: 'R',
        icon: siR,
        href: 'https://www.r-project.org',
        version: pinned.r(),
        uses: [
          {
            name: 'rig',
            icon: logo('rig'),
            href: 'https://github.com/r-lib/rig',
            note: 'R versions, packages',
          },
          {
            name: 'Air',
            icon: logo('air'),
            href: 'https://posit-dev.github.io/air/',
            version: python('air-formatter'),
            note: 'formats R',
          },
          {
            name: 'lintr',
            icon: logo('lintr'),
            href: 'https://lintr.r-lib.org',
            version: r('lintr'),
            note: 'lints R',
          },
        ],
        more: packageList(withHex(packages.r()), locked.r()),
      },
      {
        name: 'Python',
        icon: siPython,
        href: 'https://www.python.org',
        version: pinned.python(),
        uses: [
          {
            name: 'uv',
            icon: siUv,
            href: 'https://docs.astral.sh/uv/',
            version: pinned.uv(),
            note: 'Python versions, packages',
          },
          {
            name: 'Ruff',
            icon: siRuff,
            href: 'https://docs.astral.sh/ruff/',
            version: python('ruff'),
            note: 'formats Python',
          },
        ],
        more: packageList(packages.python(), locked.python()),
      },
      {
        name: 'LaTeX',
        icon: siLatex,
        href: 'https://www.latex-project.org',
        note: 'tables as PDF',
        uses: [
          {
            name: 'TinyTeX',
            icon: siLatex,
            href: 'https://yihui.org/tinytex/',
            version: pinned.texlive(),
            note: 'TeX Live distribution',
          },
        ],
        more: { label: `${packages.latex().length} packages`, tools: packages.latex() },
      },
    ],
  },
  {
    title: 'Build',
    tools: [
      {
        name: 'Astro',
        icon: siAstro,
        href: 'https://astro.build',
        version: npm('astro'),
        uses: [
          { name: 'Vite', icon: siVite, href: 'https://vite.dev', version: npm('vite') },
          {
            name: 'sharp',
            icon: siSharp,
            href: 'https://sharp.pixelplumbing.com',
            version: npm('sharp'),
            note: 'images',
          },
          {
            name: 'Zod',
            icon: siZod,
            href: 'https://zod.dev',
            version: npm('zod'),
            note: 'frontmatter schemas',
          },
        ],
        more: { label: `${ownPlugins.length} own plugins`, tools: ownPlugins },
      },
      {
        name: 'Node',
        icon: siNodedotjs,
        href: 'https://nodejs.org',
        version: pinned.node(),
        uses: [
          { name: 'pnpm', icon: siPnpm, href: 'https://pnpm.io', version: pinned.pnpm() },
          {
            name: 'TypeScript',
            icon: siTypescript,
            href: 'https://www.typescriptlang.org',
            version: npm('typescript'),
          },
        ],
        more: packageList(packages.npm(), locked.npm()),
      },
    ],
  },
  {
    title: 'Design',
    tools: [
      {
        name: 'Source Sans 3',
        icon: { text: 'Aa' },
        href: 'https://fontsource.org/fonts/source-sans-3',
        version: npm('@fontsource-variable/source-sans-3'),
        note: 'interface; via Fontsource',
      },
      {
        name: 'Source Serif 4',
        icon: { text: 'Aa', serif: true },
        href: 'https://fontsource.org/fonts/source-serif-4',
        version: npm('@fontsource-variable/source-serif-4'),
        note: 'posts; via Fontsource',
      },
      {
        name: 'Shiki',
        icon: logo('shiki'),
        href: 'https://shiki.style',
        version: npm('shiki'),
        note: 'code; own theme, light and dark',
      },
      { name: 'Simple Icons', icon: siSimpleicons, href: 'https://simpleicons.org' },
      { name: 'Phosphor', icon: siPhosphoricons, href: 'https://phosphoricons.com' },
      {
        name: 'Chrome',
        icon: siGooglechrome,
        href: 'https://www.google.com/chrome/',
        note: 'renders project covers',
      },
    ],
  },
  {
    title: 'Check',
    tools: [
      {
        name: 'astro check',
        icon: siAstro,
        href: 'https://docs.astro.build/en/reference/cli-reference/#astro-check',
        version: npm('@astrojs/check'),
        note: 'type-checks Astro, TS; content schemas',
      },
      {
        name: 'Oxlint',
        icon: siOxc,
        href: 'https://oxc.rs/docs/guide/usage/linter',
        version: npm('oxlint'),
        note: 'lints JS, TS, Astro',
      },
      {
        name: 'pnpm lint:prose',
        icon: siPnpm,
        href: own('scripts/lint-prose.mjs'),
        note: 'own; posts against the style guide',
      },
      {
        name: 'Prettier',
        icon: siPrettier,
        href: 'https://prettier.io',
        version: npm('prettier'),
        note: 'formats Astro, JS, TS, CSS, HTML, JSON, YAML',
      },
      {
        name: 'Playwright',
        icon: logo('playwright'),
        href: 'https://playwright.dev',
        version: npm('@playwright/test'),
        note: 'browser tests',
      },
      {
        name: 'axe',
        icon: logo('axe'),
        href: 'https://github.com/dequelabs/axe-core',
        version: npm('@axe-core/playwright'),
        note: 'accessibility, inside the browser tests',
      },
      {
        name: 'Lighthouse',
        icon: siLighthouse,
        href: 'https://developer.chrome.com/docs/lighthouse/',
      },
      {
        name: 'GitHub Actions',
        icon: siGithubactions,
        href: own('.github/workflows/ci.yml'),
        uses: [
          {
            name: 'gh actions-lock',
            icon: siGithubactions,
            href: 'https://github.com/github/gh-actions-lock',
            note: 'pins action commits',
          },
        ],
      },
      { name: 'CodeQL', icon: siGithub, href: 'https://codeql.github.com' },
    ],
  },
  {
    title: 'Host',
    tools: [
      { name: 'GitHub', icon: siGithub, href: SITE.repo },
      { name: 'Vercel', icon: siVercel, href: 'https://vercel.com' },
    ],
  },
  {
    title: 'For machines',
    tools: [
      { name: 'RSS', icon: siRss, href: '/rss.xml' },
      { name: 'Sitemap', icon: logo('sitemap'), href: '/sitemap-index.xml' },
      {
        name: 'llms.txt',
        icon: logo('llmstxt'),
        href: '/llms.txt',
        note: 'links Markdown copies of posts, CV, research',
      },
      {
        name: 'JSON-LD',
        icon: siJson,
        href: 'https://json-ld.org',
        note: 'who I am, for search engines',
      },
    ],
  },
  {
    title: 'Maintain',
    tools: [
      {
        name: 'pnpm maintain',
        icon: siPnpm,
        href: own('scripts/maintain.sh'),
        note: 'own; upgrades, checks',
      },
      { name: 'Dependabot', icon: siDependabot, href: own('.github/dependabot.yml') },
      {
        name: 'Claude Code',
        icon: siClaudecode,
        href: 'https://claude.com/product/claude-code',
        uses: [
          {
            name: 'posit-dev/btw',
            icon: logo('btw'),
            href: 'https://posit-dev.github.io/btw/',
            version: r('btw'),
            note: 'MCP server; R docs',
          },
          {
            name: 'withastro/docs-mcp',
            icon: siAstro,
            href: 'https://github.com/withastro/docs-mcp',
            note: 'MCP server; Astro docs',
          },
          {
            name: 'kleinlennart/latex-manuals',
            icon: siLatex,
            href: 'https://github.com/kleinlennart/latex-manuals',
            note: 'skill',
          },
          {
            name: 'posit-dev/skills/quarto-authoring',
            icon: logo('posit'),
            href: 'https://github.com/posit-dev/skills/tree/main/quarto/quarto-authoring',
            note: 'skill',
          },
          {
            name: 'posit-dev/skills/r-tidyverse-style',
            icon: logo('posit'),
            href: 'https://github.com/posit-dev/skills/tree/main/r-lib/r-tidyverse-style',
            note: 'skill',
          },
        ],
      },
      {
        name: 'Dev container',
        icon: logo('devcontainer'),
        href: own('.devcontainer/devcontainer.json'),
      },
    ],
  },
];
