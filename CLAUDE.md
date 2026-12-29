# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Personal site kleinbutsignificant.com, v2: a hand-built **Astro 7** static site (landing page, project portfolio, writing, CV, art). Hosted on **Vercel**. v1 (Hugo + PaperMod + blogdown) is preserved as tag `v1` and branch `archive/v1`; v2 is on `master`.

The owner makes the design decisions. Don't change visual design, crops, colours or copy beyond what was asked; propose changes instead. When the owner settles a design or tool choice, log it with the reason and the alternatives in `docs/DECISIONS.md`, and read it before proposing to change one. TODOs live in `docs/TODO.md`; ideas and design feedback in `private/` (not in git).

## Commands

```sh
pnpm dev           # http://localhost:4321; drafts are visible in dev only; saving a .qmd/.Rmd renders it
pnpm dev:public    # same port, drafts hidden like production (DRAFTS=hide); only one dev server runs at a time
pnpm build         # static build into dist/ (drafts excluded)
pnpm check         # astro check (TypeScript + content schemas)
pnpm test          # browser checks on dist/ (Playwright, tests/); run `pnpm build` first
pnpm verify        # all checks except the browser tests, in parallel; --full adds them (see Checks)
pnpm lint          # oxlint (also lints .astro frontmatter and scripts)
pnpm lint:prose    # posts against docs/STYLE.md: links, code width, tags, {packages}, Oxford commas (or one: pnpm lint:prose <slug>)
pnpm format        # Prettier on code; content/, notes/ and *.md are skipped (.prettierignore)
uv run air format .    # R scripts (air.toml; Air is locked in uv.lock)
pnpm format:qmd    # code chunks in .qmd/.Rmd: {r} via Air, {python} via Ruff; prose untouched (--check to list)
uv run ruff format .   # Python scripts ([tool.ruff] in pyproject.toml)
pnpm new           # new post from templates/ (md | r | python | mdx), draft, opens in VS Code
pnpm render <slug> # render one computational post (= uv run quarto render content/writing/<slug>/<slug>.qmd)
pnpm watch <slug>  # re-render it on every save (quarto preview --no-serve); only needed without a dev server, which does this itself
pnpm cover <slug>  # render a made project cover: scripts/covers/<slug>.html → content/projects/images/<slug>.png (style: docs/STYLE.md)
pnpm cover posts/<slug>  # share image of a post: scripts/covers/posts/<slug>.html → content/writing/<slug>/share.png (frontmatter: shareImage)
pnpm shot <slug> <url>  # screenshot a live site as a project cover: 2880×1800 JPG → content/projects/images/<slug>.jpg
pnpm logos         # download logos for /stack/ that Simple Icons lacks → src/assets/stack/ (sources in scripts/stack-logos.mjs)
pnpm hexes         # download missing hex stickers of the packages in src/r-packages.json → src/assets/hex/ (lint:prose asks for it)
pnpm maintain      # scripts/maintain.sh: versions + dependency upgrades (pnpm, uv, rig, TinyTeX) + check/lint/build/test; the repo-maintenance skill drives it. Needs the Node from .nvmrc
```

### Checks

Match the checks to the edit, and run them once per round of changes, not after every small one. CI runs all of them on each push anyway.

| Edit | Run |
| --- | --- |
| wording in a post | `pnpm lint:prose <slug>` (0.1 s) |
| docs, notes, TODOs | nothing |
| style, plugin, component, or script, while working on it | `pnpm lint` and `pnpm format:check`, and look at the page |
| before a commit | `pnpm verify` (6 s): everything except the browser tests |
| before pushing code, dependencies, or a new or re-dated post | `pnpm verify --full` (11 s): with the browser tests |

- Pictures of the page only when its look changed: one round at the end, in light, dark, and phone width.
- For R code also the post's `scripts/test-*.R`.
- Go by exit codes, not the last line: Playwright ends with "26 passed" even when 2 failed.
- `lint:prose` is stricter once a post is no longer a draft, and the browser tests open only the newest post, so publishing or re-dating a post can turn up new failures.

## Dev server (agents: read this before starting one)

- **Find the running server first.** `pnpm astro dev status` (or read `.astro/dev.json`: url, port, pid). The owner usually has one running on http://localhost:4321; use it.
- **Which mode:** `grep drafts .astro/dev.log` → `drafts visible (pnpm dev)` or `drafts hidden (pnpm dev:public)`. The log also holds request lines and errors, including for servers started in a normal terminal.
- **None running and you need one:** `pnpm dev --background` (or `pnpm dev:public --background`). It then shows in `astro dev status`, `pnpm astro dev logs` works, and the owner can see it. Stop it with `pnpm astro dev stop` when done.
- **Quarto posts:** the dev server renders a post's `.qmd`/`.Rmd` on every save, so with it running, just edit the file; don't also run `pnpm render` or `pnpm watch`. Look for `rendered <slug>` or `did not render` in `.astro/dev.log`. Edits made while no server ran need one more save.
- **Is it ready?** `curl -s localhost:4321/_astro/status` returns `{"ok":true}` (dev server only).
- **Never** start a second server (`--ignore-lock`, other ports) and never `pkill` broadly; stop only a server you started, except for the restart below. Port 4321 is fixed (`strictPort`).
- **Restart it** after changing `src/plugins/` or `src/r-packages.json` (`pnpm astro dev stop`, then `pnpm dev --background`, or `pnpm dev:public --background` if drafts were hidden). Do it right away, without asking, also when the owner started it: otherwise they look at an old version of the page. Say that it was restarted.
- For a production check without touching the dev server: `pnpm build` and inspect `dist/`.

## Content (`content/` is also an Obsidian vault)

- `writing/<slug>/<slug>.md`: one folder per post. The folder name is the URL slug (`/writing/<slug>/`) and the note's file name, so Obsidian `[[wikilinks]]` resolve. Computational posts keep `<slug>.qmd` (or `.Rmd`) next to the rendered `<slug>.md` and `<slug>.markdown_strict_files/` (figures). Optional flags, all default `false`: `draft: true` (dev only), `archive: true` (listed under Writing → Archive), `showToc: true` (table of contents), and `numberSections: true` (numbers instead of lines beside the `##` headings). For computational posts, set frontmatter in the `.qmd`/`.Rmd` too, or the next render overwrites it. To go from an idea to an outlined draft (brainstorm rounds, then `pnpm new`), use the `repo-new-post` skill.
- `/stack/` (linked from the footer; noindex, not in the sitemap) lists the tech stack from [src/stack.ts](src/stack.ts); package lists and versions come from the manifests, lockfiles and config at build time (LaTeX: the day in `.texlive-snapshot`, and `src/texlive.json`, written by `node scripts/texlive.mjs`), and the build fails if a listed package is gone.
  - **Keep it from drifting:** nothing flags a new tool that isn't listed. When a change adds, removes or replaces a tool, package, service or editor extension, or changes what one is used for, check `src/stack.ts` and suggest the matching edit in the same change. Leave out transitive packages. The owner decides what is listed and how it is worded.
- Citations: `[@key]` in a post, from [content/references.json](content/references.json), which Zotero exports by itself from the collection **Blog** (key `NKAQTT9W`). To cite something new, add it to that collection (`zotero-cli add doi <doi> -c NKAQTT9W`; for datasets, which CrossRef lacks, `add csl-json`), never edit the JSON.
- `projects/*.md` (files starting with `_` are templates and are not published; add or edit entries with the `repo-add-project` skill), `art/*.md` + `art/images/`, `pages/*.md` (single pages; `pages/home.md` feeds the landing page, including the `portrait` headshot), and `attachments/` (Obsidian's paste target).
- Schemas are in [src/content.config.ts](src/content.config.ts) and use Zod from `astro/zod`. Unknown frontmatter keys are stripped rather than rejected.
- Every post, plus the pages in `MARKDOWN_PAGES` ([src/lib/markdown.ts](src/lib/markdown.ts)), also gets a Markdown copy at `<url>.md`, listed in `/llms.txt`. It is shortened (no function links, HTML, or table padding); the "Share" menu on posts copies it or its link.
- `.qmd`/`.Rmd` are never loaded by Astro. Only `.md`/`.mdx` are.

## Details that load on demand

These load by themselves when a matching file is read. Read them directly when the task needs them earlier:
- [.claude/rules/markdown-pipeline.md](.claude/rules/markdown-pipeline.md): remark/rehype plugins, wikilinks, sidenotes, callouts, citations, files served from post folders.
- [.claude/rules/writing.md](.claude/rules/writing.md): writing and editing posts; points to `docs/STYLE.md`, which has the rules.
- [.claude/rules/quarto.md](.claude/rules/quarto.md): rendering `.qmd`/`.Rmd` posts, R packages (`rig`), the R MCP server, Python (`uv`). **Always load the `quarto-authoring` skill before writing or editing a `.qmd`.** Always commit a post's rendered output and `_freeze/`: Vercel has no R or Python.

## Design system

Tokens are in [src/styles/tokens.css](src/styles/tokens.css). The palette is currently black and white: `--color-accent` aliases `--color-fg`, ready for a colour later. Type is Source Sans 3 (UI) and Source Serif 4 (body), self-hosted via `@fontsource-variable`. Light and dark follow the system until the reader uses the switch in the header ([ThemeToggle.astro](src/components/ThemeToggle.astro)): write colours as `light-dark(…, …)`, or select on `[data-theme='dark']`, not `prefers-color-scheme`. [src/pages/writing/style-guide](content/writing/style-guide/style-guide.md) is a draft post showing every styled element; use it to check visual changes.

Icons, signs, and logos: the table in [docs/STYLE.md](docs/STYLE.md#icons-signs-and-logos) lists every one in use and its source. Read it before adding an icon, and update it when one changes. UI icons are Phosphor, in [src/lib/icons.ts](src/lib/icons.ts).

## Dependencies and CI

- Change versions with `pnpm`, `uv`, `rig proj` and `gh actions-lock`, never by editing manifests or lockfiles. All of them skip releases younger than 7 days, except `gh actions-lock`, which has no such setting: check the release date. LaTeX (TinyTeX, only on the owner's machine) updates from a 7-day-old snapshot: `node scripts/texlive.mjs --update`, never plain `tlmgr update`.
- Commits and pull request titles follow [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/): `<type>(<optional scope>): <description>`, e.g. `feat(writing): add ggplot2 slides`, `build(deps): upgrade astro to 7.5.2`.
- Keep commit and pull request text terse: what changed, and the reason only where the diff doesn't show it.
- Upgrades go through a pull request; writing and small edits can go straight to `master`. [.github/workflows/ci.yml](.github/workflows/ci.yml) runs on both: check, lint, format check, build, site audit, browser tests, and the `uv` lockfile. A high or critical npm advisory fails it. After changing a `uses:`, run `gh actions-lock`.

## Looking up docs

Don't answer version-specific questions about these tools from memory. Check the installed version, then use the first source that covers it:

1. What's installed: `--help`, the types in `node_modules/`, and the `r-btw` MCP server for R help pages and package NEWS.
2. Astro: the `astro-docs` MCP server. Vercel: `vercel docs search <query>`.
3. `llms.txt` (an index of the latest docs, which can be ahead of the installed version): [Quarto](https://quarto.org/llms.txt), [uv](https://docs.astral.sh/uv/llms.txt), [Ruff](https://docs.astral.sh/ruff/llms.txt), [oxlint](https://oxc.rs/llms.txt), [Prettier](https://prettier.io/llms.txt), [ggplot2](https://ggplot2.tidyverse.org/llms.txt), [GitHub](https://docs.github.com/llms.txt), [Claude Code](https://code.claude.com/docs/llms.txt).
4. Everything else: the tool's official docs pages, and `gh release view -R <owner>/<repo>` for what changed.

## Redirects and deploy

- v1 URLs redirect in [vercel.json](vercel.json), one rule per address that existed. They work only on Vercel, not in `pnpm dev` or `dist/`.
- The domain is on Vercel, which serves `master`.
- For Vercel, use the CLI: `vercel docs search <query>`, `vercel inspect <url> --logs` (build log), `vercel rollback`. More in [docs/research/vercel-tooling.md](docs/research/vercel-tooling.md).
