// Everything on /stack/, in page order. To drop a tool, delete its line.
// `note` only where the name doesn't say enough; `uses` are indented below their tool; `more` is
// a collapsed list. Package lists come from the manifests, so they need no upkeep here.
import { SITE } from './consts';
import { extension, extensions, locked, npm, packages, pinned, python, r } from './lib/versions';

export interface Tool {
  name: string;
  href: string;
  version?: string;
  note?: string;
  uses?: Tool[];
  more?: { label: string; tools: Tool[] };
}

const own = (path: string) => `${SITE.repo}/blob/master/${path}`;
const packageList = (tools: Tool[], total: number) => ({
  label: `${tools.length} packages, ${total} in the lockfile`,
  tools,
});

export const STACK_SECTIONS: { title: string; tools: Tool[] }[] = [
  {
    title: 'Write',
    tools: [
      { name: 'Obsidian', href: 'https://obsidian.md' },
      {
        name: 'VS Code',
        href: 'https://code.visualstudio.com',
        uses: [
          { name: 'GitHub Dark', href: extension('github.github-vscode-theme'), note: 'theme' },
          {
            name: 'Material Icon Theme',
            href: extension('pkief.material-icon-theme'),
            note: 'file icons',
          },
          { name: 'GitLens', href: extension('eamodio.gitlens'), note: 'Git history, blame' },
        ],
        more: { label: `${extensions().length} extensions for this repo`, tools: extensions() },
      },
      {
        name: 'Zotero',
        href: 'https://www.zotero.org',
        uses: [
          {
            name: 'Better BibTeX',
            href: 'https://retorque.re/zotero-better-bibtex/',
            note: 'exports references.json',
          },
          { name: 'APSA', href: own('csl/apsa.csl'), note: 'citation style' },
        ],
      },
    ],
  },
  {
    title: 'Compute',
    tools: [
      {
        name: 'Quarto',
        href: 'https://quarto.org',
        version: pinned.quarto(),
        uses: [
          { name: 'reveal.js', href: 'https://revealjs.com', note: 'slides' },
          { name: 'Mermaid', href: 'https://mermaid.js.org', note: 'diagrams' },
        ],
      },
      {
        name: 'R',
        href: 'https://www.r-project.org',
        version: pinned.r(),
        uses: [
          { name: 'rig', href: 'https://github.com/r-lib/rig', note: 'R versions, packages' },
          {
            name: 'Air',
            href: 'https://posit-dev.github.io/air/',
            version: python('air-formatter'),
            note: 'formats R',
          },
        ],
        more: packageList(packages.r(), locked.r()),
      },
      {
        name: 'Python',
        href: 'https://www.python.org',
        version: pinned.python(),
        uses: [
          {
            name: 'uv',
            href: 'https://docs.astral.sh/uv/',
            version: pinned.uv(),
            note: 'Python versions, packages',
          },
          {
            name: 'Ruff',
            href: 'https://docs.astral.sh/ruff/',
            version: python('ruff'),
            note: 'formats Python',
          },
        ],
        more: packageList(packages.python(), locked.python()),
      },
    ],
  },
  {
    title: 'Build',
    tools: [
      {
        name: 'Astro',
        href: 'https://astro.build',
        version: npm('astro'),
        uses: [
          { name: 'Vite', href: 'https://vite.dev', version: npm('vite') },
          {
            name: 'sharp',
            href: 'https://sharp.pixelplumbing.com',
            version: npm('sharp'),
            note: 'images',
          },
          {
            name: 'Zod',
            href: 'https://zod.dev',
            version: npm('zod'),
            note: 'frontmatter schemas',
          },
        ],
        more: {
          label: '5 own plugins',
          tools: [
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
              note: 'open in a new tab',
            },
            {
              name: 'content-assets',
              href: own('src/integrations/content-assets.mjs'),
              note: 'files in post folders',
            },
          ],
        },
      },
      {
        name: 'Node',
        href: 'https://nodejs.org',
        version: pinned.node(),
        uses: [
          { name: 'pnpm', href: 'https://pnpm.io', version: pinned.pnpm() },
          {
            name: 'TypeScript',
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
        href: 'https://fontsource.org/fonts/source-sans-3',
        version: npm('@fontsource-variable/source-sans-3'),
        note: 'interface; via Fontsource',
      },
      {
        name: 'Source Serif 4',
        href: 'https://fontsource.org/fonts/source-serif-4',
        version: npm('@fontsource-variable/source-serif-4'),
        note: 'posts; via Fontsource',
      },
      {
        name: 'Shiki',
        href: 'https://shiki.style',
        version: npm('shiki'),
        note: 'code; min-light, min-dark',
      },
      { name: 'Simple Icons', href: 'https://simpleicons.org' },
      { name: 'Octicons', href: 'https://primer.style/octicons/' },
      { name: 'Chrome', href: 'https://www.google.com/chrome/', note: 'renders project covers' },
    ],
  },
  {
    title: 'Check',
    tools: [
      {
        name: 'astro check',
        href: 'https://docs.astro.build/en/reference/cli-reference/#astro-check',
        version: npm('@astrojs/check'),
        note: 'type-checks Astro, TS; content schemas',
      },
      {
        name: 'Oxlint',
        href: 'https://oxc.rs/docs/guide/usage/linter',
        version: npm('oxlint'),
        note: 'lints JS, TS, Astro',
      },
      {
        name: 'Prettier',
        href: 'https://prettier.io',
        version: npm('prettier'),
        note: 'formats Astro, JS, TS, CSS, HTML, JSON, YAML',
      },
      {
        name: 'Playwright',
        href: 'https://playwright.dev',
        version: npm('@playwright/test'),
        note: 'browser tests',
      },
      { name: 'Lighthouse', href: 'https://developer.chrome.com/docs/lighthouse/' },
      {
        name: 'GitHub Actions',
        href: own('.github/workflows/ci.yml'),
        uses: [
          {
            name: 'gh actions-lock',
            href: 'https://github.com/github/gh-actions-lock',
            note: 'pins action commits',
          },
        ],
      },
      { name: 'CodeQL', href: 'https://codeql.github.com' },
    ],
  },
  {
    title: 'Host',
    tools: [
      { name: 'GitHub', href: SITE.repo },
      { name: 'Vercel', href: 'https://vercel.com' },
    ],
  },
  {
    title: 'For machines',
    tools: [
      { name: 'RSS', href: '/rss.xml' },
      { name: 'Sitemap', href: '/sitemap-index.xml' },
      { name: 'llms.txt', href: '/llms.txt', note: 'links Markdown copies of posts, CV, research' },
      { name: 'JSON-LD', href: 'https://json-ld.org', note: 'who I am, for search engines' },
    ],
  },
  {
    title: 'Maintain',
    tools: [
      { name: 'pnpm maintain', href: own('scripts/maintain.sh'), note: 'own; upgrades, checks' },
      { name: 'Dependabot', href: own('.github/dependabot.yml') },
      {
        name: 'Claude Code',
        href: 'https://claude.com/product/claude-code',
        uses: [
          {
            name: 'btw',
            href: 'https://posit-dev.github.io/btw/',
            version: r('btw'),
            note: 'R docs over MCP',
          },
        ],
      },
      { name: 'Dev container', href: own('.devcontainer/devcontainer.json') },
    ],
  },
];
