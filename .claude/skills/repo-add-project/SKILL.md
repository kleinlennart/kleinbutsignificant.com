---
name: repo-add-project
description: Add, refresh, or edit entries in this site's project portfolio (content/projects/*.md, the /projects/ page) - drafts frontmatter from a GitHub repo or live URL, captures the 2880×1800 cover screenshot, files reports with a title-page cover, and places the entry in its group. Use whenever the user wants a project, tool, site, package, repo, or report on their portfolio or projects page ("add X to my projects", "put my latest repos on the site", "add this report", "refresh the screenshot of Y", "mark Z as past", "move X up"), even if they only paste a GitHub link or URL. Only for this repo (kleinbutsignificant.com).
---

# Portfolio projects

The owner adds projects often and wants it quick and consistent. The agent does the research and the legwork, the owner approves the wording once, and nothing gets committed. The owner decides on design and copy, so the agent proposes and the owner confirms.

## How a project entry works

- One file per project, `content/projects/<slug>.md`, **frontmatter only** (no body text; no entry has one). `_template.md` shows every field; the schema is `projects` in `src/content.config.ts`.
- `group` is one of `PROJECT_GROUPS` in `src/consts.ts`: `United Nations`, `"CRAF'd"`, `Social Change Lab`, `Misc`, `Fun`. For personal repos, `Misc` means tools, packages, plugins, and reference sites, and `Fun` means games and toys. Look at the existing entries in a group if unsure.
- `type` (cards only) picks the subsection within the group: `website` (default), `skill` (agent skills), `package` (R/Python packages and app plugins), `data` (datasets, corpora, llms.txt). Labels and order are `PROJECT_TYPES` / `PROJECT_TYPE_LABELS` in `src/consts.ts`. A group shows subheadings only once its entries span two or more subsections. If a project fits none of them, ask the owner instead of forcing it; a new type is one line in `consts.ts`.
- `kind: website` (default) shows as a screenshot card that opens `url`. `kind: report` shows on a shelf by `published` date with a title-page cover.
- Within a group, cards sort by `order` (ascending), then title. Newest goes on top.
- Covers live in `content/projects/images/`, referenced as `cover: ./images/<file>`. The rules are in `docs/STYLE.md`.
- Website cards can opt into `clip: ./videos/<slug>.mp4` (a muted video in `content/projects/videos/`, played once over the cover on hover; encode 16:10, H.264, no audio, `-movflags +faststart`, keep it around 1–2 MB; a square social video gets blurred edge-smear side bars, see `un-mandate-registry`) and `post: <url>` (a launch/announcement post, shown as "Launch post ↗" below the card). Source videos go in the gitignored `data/`.

## Field conventions (website)

```yaml
---
title: Cuisine Court              # the project's own name, styled as the project styles it; R packages in braces and quotes: "{zoter}"
group: Fun                        # + `type: skill | package | data` for non-websites
summary: Rank cuisines head to head and get called out when your taste goes in circles.
years: "2026"                     # quoted string; creation year, or "2024–2026" (en dash) if worked on across years
url: https://kleinlennart.github.io/cuisine-court/   # live site; if there is none, the repo URL
repo: https://github.com/kleinlennart/cuisine-court  # only if public
order: 0
cover: ./images/cuisine-court.jpg
---
```

- Set `type` for anything that isn't a website (put it right after `group`). Leave out `org` and `role` for personal projects, as the existing personal entries do. Leave out `status` (it defaults to `active`) and `kind` for websites.
- **Summary:** one plain sentence saying what the thing is or does, ending with a full stop. No "I", no marketing words (powerful, seamless, cutting-edge), and use the Oxford comma. Good examples from the repo:
  - "An R package for the Zotero API v3."
  - "A Zotero 10 plugin that snaps PDF selections to whole words and highlights them with one key."
  - "Browse UN Web TV meetings with automatically generated transcripts of all speeches."
- **Slug:** the repo name, lowercase-kebab. For UN, CRAF'd, and SCL work, prefix like the neighbouring entries (`un-…`, `crafd-…`, `scl-…`).

## Adding a website project

1. **Research.** For a GitHub repo:
   ```sh
   gh repo view kleinlennart/<repo> --json name,description,homepageUrl,createdAt,pushedAt,isPrivate,url
   gh api repos/kleinlennart/<repo>/readme -H "Accept: application/vnd.github.raw"
   ```
   Also open the live site if there is one. For a bare URL, read the page; look for a linked repo.
2. **Cover.** Capture the live site:
   ```sh
   pnpm shot <slug> <url>      # → content/projects/images/<slug>.jpg, 2880×1800, light mode
   WAIT=10000 pnpm shot <slug> <url>   # slow sites, maps, charts that animate in
   ```
   Then **look at the image** (Read it). Recapture or flag it to the owner if it shows a cookie banner, a loading spinner, an empty state, or a 404. If the landing page isn't the best view (a text-heavy overview, a sparse intro), try a subpage that shows the product. For Storybook, capture one story without the chrome: `…/iframe.html?id=<story-id>&viewMode=story` (ids are in `…/index.json`). A site behind a login (it redirects to `/login`) gets a made cover, and the approval should mention that visitors clicking the card will hit the login page. If there's no site worth showing (a CLI tool, an R package without a pkgdown site, a plugin whose URL is a GitHub releases page), don't screenshot GitHub. Propose a made cover instead: `scripts/covers/<slug>.html`, rendered with `pnpm cover <slug>` to a PNG, following `docs/STYLE.md`. Copy the closest existing cover in `scripts/covers/`: they all use a white tile with an ink icon, the name, and a motif built from abstract `.line` bars that hints at what the project does. `zotero-quick-highlight` (a highlighted line), `grill-me-better` (answer options), `peer-pre-review` (a flagged line plus a margin note), `anki-connect-agent` (a flashcard), `cput` (an R hex sticker plus the pasted R code), `un-charter-corpus` (six language chips), `crafd-financial-dashboard` (abstract stat tiles and bars, no real figures). Give each cover one colour accent so it doesn't look grey: the project's own colours where it has them (Zotero's red, Anki's answer-button colours, and the brand tokens `--cover-un-blue` and `--cover-crafd-yellow` for UN and CRAF'd work; add a token for a new brand, using the owner's exact hex if they give one), otherwise one of the accent tokens (`--cover-red`, `--cover-orange`, `--cover-green`, `--cover-blue`) that fits the idea (orange for the grill, red for a reviewer's pen). R packages get a hex sticker instead of the rounded tile, `{name}` with muted braces in the title, and `--cover-r-blue` (copy `cput`). Agent skills get a muted "skill" suffix in the title (`<h1 class="title">name <span>skill</span></h1>`). Render it, look at a downscaled copy (`sips -Z 1000`), and fix anything that reads wrong before showing it. Made covers are a design decision, so show the result and expect feedback.
3. **Approve** (see below). Write the screenshot before asking, so the owner can open it.
4. **Write** `content/projects/<slug>.md`. Cards are ordered by recency and importance. A new, current project goes on top (`order: 0`), and every other entry of the same group with an explicit `order` gets 1 added (leave entries without one alone; reports don't use it). An older or minor project (e.g. a 2023 package added in 2026) slots in by date within its subsection, often at the end, and nothing needs bumping. The same goes for supporting infrastructure behind the flagship products, such as a design system or a component library: it goes last, even when it's new. Put the proposed position in the approval question.
5. **Finish** (see below).

## Finding new projects ("add my latest repos")

Most new projects are the owner's recent GitHub repos. List the candidates instead of asking the owner to remember them. First read the "repos not on /projects/ yet" list in `private/IDEAS.md`: it holds candidates from earlier rounds, including ones the owner deliberately parked.

```sh
grep -hoE '^(url|repo): \S+' content/projects/[!_]*.md | sort -u   # already on the site
gh repo list kleinlennart --limit 30 --source --no-archived --visibility public \
  --json name,description,homepageUrl,pushedAt,createdAt \
  --jq '.[] | [.name, .createdAt[:10], .homepageUrl, .description] | @tsv'
```

For "everything I've worked on", also check organisations and contributions. Private org repos often have a public site, which is what the card links to:

```sh
gh api graphql -f query='query { viewer { organizations(first: 50) { nodes { login } }
  repositoriesContributedTo(first: 100, includeUserRepositories: false, contributionTypes: [COMMIT, PULL_REQUEST, REPOSITORY]) {
    nodes { nameWithOwner description homepageUrl isPrivate isArchived pushedAt } } } }'
gh repo list <org> --limit 50 --json name,visibility,isArchived,homepageUrl,description   # orgs not covered above
```

Present the findings as a table (repo, what it is, where it would go) with links before asking. Skip internal tools behind private repos and internal sites unless the owner wants them. Ask where leftovers go; the default is updating the IDEAS.md list.

A repo counts as listed if its name matches a `repo:` (case-insensitive) or its homepage matches a `url:` (ignore scheme and trailing slash). Repos get renamed, so `un-editorial-manual-llm` is listed via its old name `…-llms-txt` and its homepage. When a name is only close, treat it as listed and mention it. Drop repos already listed, this site's own repo (`kleinbutsignificant.com`), and obvious non-projects (coursework, templates, dotfiles, papers). Present the rest in one AskUserQuestion with `multiSelect: true` (name plus description, the creation date, and the live URL if any). A question holds at most 4 options, so put the newest repos in the first question and older ones in a second; older repos that were never added may have been left out on purpose, so say that. Then run the website flow for each chosen repo. In a batch, order the new entries newest first (by creation date) and shift the group's existing entries down by the batch size. Leave out private repos and forks unless the owner names one.

## Adding a report

Reports are publications the owner wrote or contributed to.

- Get the PDF (from the owner, or linked from the report page) into `data/<org>/` (gitignored, so it's there for re-renders). Render page 1 as the cover, a 150 dpi PNG (Astro serves sized WebP; SVG renders of PDF pages run to megabytes):
  ```sh
  pdftocairo -png -r 150 -singlefile -f 1 -l 1 data/<org>/<slug>.pdf content/projects/images/report-<org>-<slug>
  ```
- Optional `peek`: 3–4 inner pages the shelf riffles through on hover (design and dataviz pages, not the foreword or contents). Render a contact sheet of all pages, propose picks to the owner, then render each pick as a 75 dpi JPEG (`pdftoppm -r 75 -jpeg -jpegopt quality=90 -singlefile`; it only shows at shelf size, and pages with photos are heavy as PNG) named `report-<org>-<slug>-p<NN>` (NN = PDF page, zero-padded) and list them under `peek:` in the frontmatter.
  For Social Change Lab reports, `uv run python scripts/scl-reports.py --covers --only <slug>` does the search and the cover in one step.
- Frontmatter: `kind: report`, `published: "YYYY-MM-DD"` (with a short comment on where the date comes from, e.g. `# cover: August 2024`), `url` pointing to the report page, `pdf` with the report file's own URL when there is one (the shelf cover then opens the PDF and `url` shows as a "Press release ↗" link below), and `cover`. No `order` or `years`. The `summary` follows the group's pattern: SCL uses `"Social Change Lab · Authors"`, UN uses `"Report of the Secretary-General · …"`, CRAF'd uses the report's own tagline. Quote titles that contain a colon.

## Editing existing entries

Find the entry by name (grep `title:`), make the one change, and finish. Common edits:
- **Refresh the screenshot:** overwrite the file the entry already points to, which isn't always `<slug>.jpg` (e.g. `un-websites` uses `un-cnames.jpg`): `pnpm shot content/projects/images/<file>.jpg <url>`. Look at it before finishing.
- **Retire:** `status: past`.
- **Reorder:** move it to the requested position and shift the entries in between so the orders in the group stay unique.
- **Reword:** show the new summary or title in the approval dialog first, since it's copy.

## Approval

The owner judges covers by looking at them, not by reading a path. So before the dialog, post a short chat message with a clickable link for each project: the cover image as a markdown link (`[germany-on-ai.jpg](content/projects/images/germany-on-ai.jpg)`, which opens in the editor) and the live site or repo URL. The dialog can cover the chat, so repeat the cover path in each question text.

Then one AskUserQuestion. For a batch, ask one question per project in the same call (up to 4 per call). Each question:
- Put the full drafted frontmatter in the option `preview`, along with the cover's file path.
- Options: "Looks good" and "Change something" (the owner types corrections into the notes).
- In the question text, say what the draft is based on (README, live site) and anything guessed (group, years).

Apply the corrections and write the files. Ask again only if a correction leaves something ambiguous.

## Finish

1. `pnpm check` (and `pnpm exec prettier --write` on any new cover HTML). The check validates the frontmatter against the schema (group names, URLs, the cover path).
2. Look at the card on `/projects/`. Follow CLAUDE.md's dev-server rules: use the running server (`pnpm astro dev status`). If none is running, start one with `pnpm dev --background` and **leave it running** so the owner can look. Say so, and mention `pnpm astro dev stop`. `#anchor` URLs screenshot blank in headless Chrome, so take one tall shot of the whole page into the scratchpad, find the group in a downscaled copy, and crop it:
   ```sh
   SCALE=1 HEIGHT=12000 WAIT=8000 pnpm shot <scratchpad>/projects.png http://localhost:4321/projects/
   sips -Z 1200 <scratchpad>/projects.png --out <scratchpad>/projects-small.png   # Read this, estimate the group's y (×10)
   python3 -I -c "from PIL import Image; Image.open('<scratchpad>/projects.png').crop((200, Y, 1240, Y + 1100)).save('<scratchpad>/group.png')"
   ```
   Cards further down can come out blank (lazy-loaded images); that's the capture, not the site. To confirm the order without pixels, find the titles in the HTML after `id="<group-id>"` (`united-nations`, `crafd`, `social-change-lab`, `misc`, `fun`).
3. Don't commit. Report what was added or changed (files, order bumps), with links the owner can open: the section (`http://localhost:4321/projects/#<group-id>`), each new entry's detail page (`http://localhost:4321/projects/<slug>/`), and the cover files as markdown links.
