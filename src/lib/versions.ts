// Names and versions for /stack/, read at build time from the manifests (which packages) and the
// lockfiles (which version). Vercel has no R, Python or Quarto, so nothing here runs a tool to ask.
import fs from 'node:fs';
import type { Tool } from '../stack';
import texlive from '../texlive.json';

const read = (file: string) => fs.readFileSync(file, 'utf8');
const escape = (name: string) => name.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

function find(file: string, pattern: RegExp, what: string) {
  const match = read(file).match(pattern)?.[1];
  if (!match) throw new Error(`/stack/: ${what} not found in ${file} (see src/stack.ts)`);
  return match;
}

/** npm package: the version this repo depends on directly, else the one another package brings in. */
export function npm(name: string) {
  const direct = new RegExp(
    `^ {6}'?${escape(name)}'?:\\n {8}specifier: .*\\n {8}version: ([^\\s(]+)`,
    'm',
  );
  const any = new RegExp(`^ {2}'?${escape(name)}@([^\\s:('/]+)'?:$`, 'm');
  return read('pnpm-lock.yaml').match(direct)?.[1] ?? find('pnpm-lock.yaml', any, name);
}

export const python = (name: string) =>
  find('uv.lock', new RegExp(`^name = "${escape(name)}"\\nversion = "([^"]+)"`, 'm'), name);

export const r = (name: string) =>
  find('rproj.lock', new RegExp(`^package = "${escape(name)}"\\nversion = "([^"]+)"`, 'm'), name);

/** Languages and tools with their own pin; "≥" marks a minimum. */
export const pinned = {
  node: () => read('.nvmrc').trim(),
  pnpm: () => find('package.json', /"packageManager": "pnpm@([^"+]+)/, 'pnpm'),
  python: () => read('.python-version').trim(),
  r: () => find('rproj.lock', /^r_version = "([^"]+)"/m, 'R'),
  uv: () => `≥ ${find('pyproject.toml', /^required-version = ">=([^"]+)"/m, 'uv')}`,
  /** The day of the TeX Live archive that LaTeX is installed from. */
  texlive: () => find('.texlive-snapshot', /^(\d{4}-\d\d-\d\d)$/m, 'TeX Live snapshot'),
  quarto: () => `≥ ${find('_quarto.yml', /^quarto-required: ">=([^"]+)"/m, 'Quarto')}`,
};

const list = (
  names: string[],
  href: (name: string) => string,
  version?: (name: string) => string,
): Tool[] =>
  names
    .toSorted((a, b) => a.localeCompare(b))
    .map((name) => ({ name, href: href(name), version: version?.(name) }));

/** Packages the site itself depends on, without the dev tools: those have their own rows. */
export const packages = {
  /** LaTeX packages that posts load. */
  latex: (): Tool[] =>
    Object.entries<{ ctan: string; version?: string }>(texlive.packages).map(
      ([name, { ctan, version }]) => ({ name, href: `https://ctan.org/pkg/${ctan}`, version }),
    ),
  npm: () =>
    list(
      Object.keys(JSON.parse(read('package.json')).dependencies),
      (name) => `https://www.npmjs.com/package/${name}`,
      npm,
    ),
  python: () =>
    list(
      [
        ...find('pyproject.toml', /^dependencies = \[([^\]]+)\]/m, 'dependencies').matchAll(
          /"([\w.-]+)/g,
        ),
      ].map((m) => m[1]),
      (name) => `https://pypi.org/project/${name}/`,
      python,
    ),
  r: () =>
    list(
      [
        ...find('rproj.toml', /^\[dependencies\]\n([^[]+)/m, 'dependencies').matchAll(
          /^([\w.]+) *=/gm,
        ),
      ]
        .map((m) => m[1])
        .filter((name) => name !== 'R'),
      (name) => `https://cran.r-project.org/package=${name}`,
      r,
    ),
};

/** How many packages each lockfile holds, dependencies of dependencies included. */
const unique = (file: string, pattern: RegExp) =>
  new Set([...read(file).matchAll(pattern)].map((m) => m[1])).size;
export const locked = {
  npm: () => unique('pnpm-lock.yaml', /^ {2}'?(?!@pnpm\/)((?:@[^/\s]+\/)?[^@\s']+)@\S+:$/gm),
  python: () => unique('uv.lock', /^name = "([^"]+)"\nversion = .*\nsource = \{ registry/gm),
  r: () => unique('rproj.lock', /^package = "([^"]+)"/gm),
};

/** Marketplace page of a VS Code extension. */
export const extension = (id: string) =>
  `https://marketplace.visualstudio.com/items?itemName=${id}`;

/** VS Code extensions this repo recommends. */
export const extensions = () =>
  list(JSON.parse(read('.vscode/extensions.json')).recommendations, extension);
