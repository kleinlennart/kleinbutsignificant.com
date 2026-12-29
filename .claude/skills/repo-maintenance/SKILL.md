---
name: repo-maintenance
description: Routine upkeep of this site's repo (kleinbutsignificant.com) - upgrades dependencies (pnpm, uv, rig) and toolchain pins (Node, pnpm, Python, R, Quarto, devcontainer), triages Dependabot security alerts, updates the vendored skills in skills-lock.json, fixes whatever the upgrades break, audits the built site (SEO tags, internal links, sitemap, alt text, Lighthouse), skims the release notes of what moved for features worth adopting, catches docs and files drifting from the repo, and logs the run in docs/MAINTENANCE.md. Use whenever the user asks for maintenance, upkeep, a checkup or cleanup ("update everything", "bump deps", "upgrade Astro/Quarto", "update the skills", "is anything outdated", "check SEO / Lighthouse", "anything new in Astro worth using", "tidy the repo", "what needs to be done"), runs or mentions `pnpm maintain` / scripts/maintain.sh, or brings up a Dependabot alert or PR, even when only one of these areas is meant. Only for this repo.
---

# Repo maintenance

The owner runs this every few weeks or months. It should be done properly, but in proportion: a bounded pass over each area, not a research project. The agent does the legwork and fixes what breaks. The owner reviews the diff, and the upgrades reach `master` through a pull request.

## Ground rules

- **Publish only after a yes.** Leave every change in the working tree until the report is done, then ask once whether to open a pull request (see [Handover](#handover)). Never push to `master`, never merge, and don't close or merge Dependabot PRs.
- **Change versions with commands, not by editing files:** `pnpm update` / `pnpm add`, `pnpm self-update <version>`, `uv lock --upgrade` / `uv add`, `rig proj lock --upgrade` / `rig proj add`, `gh actions-lock`. Never hand-edit a lockfile or a dependency version in a manifest. Pins without a command (`.nvmrc`, the devcontainer) are edited by hand.
- **New releases wait 7 days.** `pnpm-workspace.yaml`, `pyproject.toml`, `rproj.toml` and `.github/dependabot.yml` set this. pnpm, uv and rig then skip younger releases by themselves, so "Latest" in `pnpm outdated` can be newer than what gets installed. That's expected. For tools without the setting (GitHub Actions, Node, Quarto), check the release date. The only exceptions are security fixes, see [Alerts](#alerts).
- **Stay proportional.** Each area has a budget below. When something needs real investigation (a rewrite for a major version, a design-level Lighthouse issue), stop at a one-line finding with a suggested next step, and list it under "Open" in the report. Don't chase it.
- **Repo files the agent may change freely:** lockfiles, version pins, broken code, factual errors in docs. **The owner decides** design, copy (titles, descriptions, alt text wording), deleting or moving files, major-version upgrades, and anything installed machine-wide (R via `rig add`, Quarto, Node, Homebrew). Ask with `AskUserQuestion`, grouping the questions of one area into one call.
- **The repo is public**, and so is everything the run writes to `docs/MAINTENANCE.md`. Follow the allowlist in [Log](#log).
- **Leave the owner's dev server alone** (`pnpm astro dev status`). After dependency upgrades, tell the owner it may need a restart. Don't restart it. The Lighthouse script runs its own preview on port 4322 and stops it again. If a run is interrupted, check `pnpm astro preview status` and run `pnpm astro preview stop` if one was left behind.
- Keep large command output out of context: redirect it to a temp file outside the repo and read the tail or grep it.

## Status mode

A question ("what needs to be done?", "is anything outdated?") gets an answer, not a run. Change nothing, and don't write the log.

1. `git status --short`, the newest entry in `docs/MAINTENANCE.md` with its "Open" items, and running vs. pinned Node.
2. `pnpm outdated`, `uv lock --upgrade --dry-run`, the pins table in area 2, and the read-only alert, CI and settings commands from area 1.
3. Answer with a short prioritised list (do now, look at, can wait), say what wasn't checked, and offer the full run.

## Areas and order

"Do maintenance" (or similar) runs all areas in this order. When the owner names one area ("just update the skills", "check SEO"), run only that one, plus check/build if it changed files, then the log.

| # | Area | Covers |
|---|---|---|
| 0 | Baseline | clean tree, running Node, last log entry |
| 1 | Dependencies | `pnpm maintain`, majors, alerts, CI and GitHub settings |
| 2 | Toolchain pins | Node, pnpm, Python, R, Quarto, devcontainer, GitHub Actions |
| 3 | Vendored skills | `skills-lock.json` |
| 4 | Built-site audit | `audit-dist.mjs`, `lighthouse.mjs` |
| 5 | What's new | release notes of what moved |
| 6 | Docs drift and tidiness | CLAUDE.md, README, docs/, stray files |
| 7 | Log, report, handover | `docs/MAINTENANCE.md`, chat summary, pull request |

Two checks are **opt-in**. Never run them unasked; offer each one only when it applies:

- **Visual before/after:** offer it before upgrades that can change styling (Astro, `@fontsource-variable/*`, the remark/rehype plugins, Shiki). It needs the "before" pictures, so ask before `pnpm maintain`. See [Visual check](#visual-check-opt-in).
- **Live site:** offer it once the pull request is merged. See [Live check](#live-check-opt-in).

### 0. Baseline

- `git status --short`. If the tree isn't clean, write down which files were already changed, so the final report separates the owner's edits from the run's. Don't stash and don't restore anything.
- **Running Node = pinned Node.** Compare `node --version` with `.nvmrc` (major version). If they differ, pnpm only warns (`Unsupported engine`) and `pnpm maintain` stops with an error. If the pinned major is installed (`ls ~/.nvm/versions/node`), start every Node/pnpm command of the run with `source ~/.nvm/nvm.sh && nvm use >/dev/null &&` (shell state doesn't carry over between calls), and tell the owner to run `nvm alias default <major>`; don't change their default. If it isn't installed, ask before `nvm install`.
- Read the newest entry in `docs/MAINTENANCE.md` for the last run's date, versions, Lighthouse scores and "Open" items. **Recheck every open item during the run:** close it, or carry it over to the new entry with the date it was first seen. Later steps compare against it. If there is no entry yet, this is the baseline run: report findings as counts plus a few examples, not in full detail, and the next run has something to compare against.

### 1. Dependencies

1. Run `pnpm maintain` (= `scripts/maintain.sh`) with output to a temp file. It prints tool versions, runs `pnpm outdated` then `pnpm update` (within package.json ranges), `uv lock --upgrade && uv sync`, `rig proj lock --upgrade && rig proj sync`, a block of reports that never stop the run (`pnpm doctor`, `pnpm peers check`, `pnpm dedupe --check`, `pnpm audit`, `uv pip check`, `uv audit`, `rig proj status`, `rig audit`, `rig proj scan --check`, `gh actions-lock --verify`, `vercel doctor`, `scripts/texlive.mjs --update` and the regression tables test for LaTeX; `grep -A20 '^──' <log>` shows them, `▲` marks the ones that found something), `quarto check` (read its output too: missing tools and deprecations don't fail it), and finally `pnpm check`, `pnpm lint`, `pnpm build`, `pnpm test`. The log runs to about a thousand lines, mostly image-optimisation and rig `[INFO]` lines, so don't read it whole: `grep -vE '^\[INFO\]|▶' <log>` gets rid of the noise, and `grep -niE 'error|warn|Updated ' <log>` finds what matters. `pnpm update` also raises the `^` floors in package.json to the new versions. That's expected, so mention it but don't undo it. A `VIRTUAL_ENV … does not match` warning from uv comes from the agent's shell and is harmless.
2. **What moved:** the `pnpm outdated` table (Current → Latest), the `Updated … v1 -> v2` lines from uv, and `git diff rproj.lock` for R. Keep the direct dependencies, with old → new versions, for the log.
3. **Majors outside the ranges:** `pnpm outdated` shows only Current and Latest, so a major is a row where the major number of Latest is higher than the `^` range in package.json allows. Don't take them automatically. Ask the owner, once for the whole set, which ones to do now. For each one the owner picks, read the migration guide first, then upgrade (`pnpm add <pkg>@latest`), fix, and re-run check/lint/build. uv and rig take majors by themselves (`>=`/`*` constraints), so check their moves for majors too and read those changelogs.
4. **When check, lint, build or a browser test fails**, or prints *new* warnings (oxlint exits 0 on warnings, so the script won't stop for them): find the package that caused it from the error and its changelog. Fix the code if the fix is small and clear, and check that it behaves the same (e.g. a regex still matches the same samples). Otherwise pin that package back to the last working version and list it under "Open".
5. **Dependabot** (security-only, see `.github/dependabot.yml`):
   ```sh
   gh api 'repos/{owner}/{repo}/dependabot/alerts?state=open' \
     -q '.[] | [.security_advisory.severity, .dependency.package.ecosystem, .dependency.package.name, .security_vulnerability.first_patched_version.identifier] | @tsv'
   gh pr list --author 'app/dependabot' --state open
   ```
   Check whether the upgraded lockfile already has the patched version. If it does, the alert and PR close by themselves once the change is on `master`. If it doesn't, follow [Alerts](#alerts). Alert details go in chat only, never into the log.
6. If R or Python packages changed, re-render nothing. Frozen posts keep their output. If the owner wants to check one: `pnpm render <slug>`.

7. **CI and GitHub settings** (read-only):
   ```sh
   gh run list --branch master --limit 5    # a failed "Dependabot Updates" run usually means a range blocks the fix: see Alerts
   gh api 'repos/{owner}/{repo}' -q .security_and_analysis               # Dependabot updates, secret scanning, push protection: enabled
   gh api 'repos/{owner}/{repo}/actions/permissions/workflow'            # default_workflow_permissions: read
   gh api 'repos/{owner}/{repo}/rules/branches/master' -q '.[].type'     # non_fast_forward, deletion
   ```
   Fix a failing run. If a setting is off, propose the `gh api` call that fixes it, and run it after the owner's yes (token: `PUT …/actions/permissions/workflow`; branch rules: `POST …/rulesets`).

#### Alerts

For an alert the normal upgrade doesn't clear, because the fix is younger than 7 days or a parent package's range blocks it:

- **High or critical:** propose a fix, and apply it only after the owner's yes. Try it on a copy of `package.json`, `pnpm-lock.yaml` and `pnpm-workspace.yaml` in a temp folder first.
  - *npm:* `pnpm audit --fix override --audit-level high`, then `pnpm install --no-frozen-lockfile`. This writes the override to `pnpm-workspace.yaml` (pnpm ignores overrides in package.json). It may also add the package to `minimumReleaseAgeExclude`. An override can force a major the parent wasn't built for, so check that what uses the package still works, then run check/lint/build.
  - *Python, fix too young:* `exclude-newer-package = { <name> = false }` under `[tool.uv]`, then `uv lock --upgrade-package <name>`.
- **Medium or low:** wait for the normal route and list it as a count under "Open".
- **No fix published:** report it, nothing else.
- **Remove exceptions when they're no longer needed.** In every run, go through `overrides` and `minimumReleaseAgeExclude` in `pnpm-workspace.yaml` and `exclude-newer-package` in `pyproject.toml`. Take each one out on a temp copy and lock again; if the patched version still gets installed, remove it for real. Name the exceptions that stay under "Open".

### 2. Toolchain pins

The same versions are written in several places. Keep each row consistent and tell the owner what's behind:

| Tool | Pinned in | Latest |
|---|---|---|
| Node | `.nvmrc`, `engines` in package.json, devcontainer node feature | the current LTS major: `curl -s https://nodejs.org/dist/index.json \| jq -r '[.[] \| select(.lts)][0].version'` |
| pnpm | `packageManager` in package.json, devcontainer `pnpmVersion` | `npm view pnpm version` |
| Python | `.python-version`, `requires-python` in pyproject.toml | `uv python list --only-downloads \| head -3`; move only to a new stable minor (not an rc) once jupyter, matplotlib and pandas support it |
| R | `R = ">= …"` in rproj.toml, devcontainer image tag `r-ver:…`, and the exact patch as `r_version` in rproj.lock | `rig available \| grep release \| tail -1`, `rig ls` for what's installed. After the owner installs a new R (`rig add` needs `sudo`, so the owner runs it), run `rig proj lock` then `rig proj sync`. Otherwise sync tries to install the R version the old lock names, with `sudo` |
| Quarto | minimum in `_quarto.yml` (`quarto-required`); the installed one renders | `gh release view -R quarto-dev/quarto-cli --json tagName -q .tagName` vs `quarto --version` |
| GitHub Actions | `uses:` in `.github/workflows/`, locked to commits in `actions.lock` | `gh release list -R <owner>/<repo> --limit 3`; take the newest that is at least 7 days old, change the tag, then run `gh actions-lock` and `gh actions-lock --verify` |
| TinyTeX | snapshot day in `.texlive-snapshot`; owner's machine only | `pnpm maintain` updates it from the TeX Live archive of 7 days ago. For a new TeX Live year, propose `tinytex::reinstall_tinytex()` (machine-wide: owner's yes) |
| uv, rig | uv: minimum in pyproject.toml (`required-version`); rig: not pinned | `uv self version`, `rig --version` vs their GitHub releases. Air is in `uv.lock`, so `uv lock --upgrade` moves it |

Bump repo pins (pnpm patch/minor with `pnpm self-update <version>`, devcontainer tags kept in step) directly. A new `packageManager` version makes pnpm fetch that version into its user cache the next time it runs. That's fine and doesn't count as a machine-wide install. A new Node LTS major, a new R minor, or a new Quarto version needs a machine-wide install, so propose it and let the owner say yes.

### 3. Vendored skills

The third-party skills in `.claude/skills/` are copies tracked in `skills-lock.json`. Skills not in the lock (e.g. `repo-add-project`, `repo-maintenance`) are this repo's own and are never touched.

1. `git status --short .claude/skills skills-lock.json` must be clean first. A local edit to a vendored skill would be overwritten, so if anything shows, ask before going on.
2. `npx -y skills update -p -y` (it may list other agents it detected on the machine in "Updating for: …"; only `.claude/skills` matters)
3. `git diff --stat .claude/skills skills-lock.json`. For each skill that changed, skim the diff of its `SKILL.md` (description and headings are enough) and write one line on what changed for the report. Flag a skill whose `description` changed a lot, since that changes when it triggers.

### 4. Built-site audit

Both scripts need a fresh `pnpm build` (step 1 just ran one; otherwise build first).

```sh
node .claude/skills/repo-maintenance/scripts/audit-dist.mjs        # offline, ~1 s; --all lists every occurrence
node .claude/skills/repo-maintenance/scripts/lighthouse.mjs        # /, /projects/, newest post; ~40 s
```

- `audit-dist.mjs` checks head tags (lang, title, description, canonical, Open Graph), one `<h1>`, `<img>` alt, internal links, sitemap vs. pages, robots.txt, rss.xml and redirect targets. **Errors** that come from code (a layout missing a tag, a link broken by a renamed slug) get fixed. Findings that come down to copy (a short description, a long title, missing alt text) go to the owner as proposed wording, and so do fixes that add new files to the site (e.g. `public/robots.txt`) or change what every page shows (a default og:image). Compare with the last log entry and report only what's new in detail; repeat known warnings as counts.
- `lighthouse.mjs` prints category scores and failing audits per page (mobile, local preview). Compare with the last log. Look into a drop of 5+ points or a newly failing audit with one look at the JSON report (`audits[<id>].details`). If the cause isn't obvious from that, list it under "Open". Some audits stay failing until the owner makes a design call (e.g. colour contrast in the black-and-white palette); report those, don't restyle.

#### Visual check (opt-in)

Take the same screenshots of the old and the new build and compare them:

1. Before upgrading: `pnpm build`, `pnpm astro preview --background --port 4322 --host 127.0.0.1`, then for `/`, `/projects/`, `/writing/`, `/cv/`, `/art/` and the newest published post: `SCALE=1 HEIGHT=4000 pnpm shot <temp folder>/before-<name>.png http://127.0.0.1:4322<path>`. Then `pnpm astro preview stop`.
2. After the upgrades and the build: the same again as `after-<name>.png`.
3. `cmp` each pair. Look at both pictures of every pair that differs, and report what changed. Whether a visual change is acceptable is the owner's call.

#### Live check (opt-in)

After the merge, once Vercel has deployed (`gh api 'repos/{owner}/{repo}/commits/master/status' -q .state`):

- `/`, `/projects/`, `/writing/`, the newest post, `/rss.xml` and `/sitemap-index.xml` return 200 on https://www.kleinbutsignificant.com.
- One old `/post/<slug>/` URL leads to `/writing/<slug>/`. It's a static page with status 200 and a `<meta http-equiv="refresh">`, so read the HTML instead of looking for a 3xx.
- `<meta name="generator">` shows the Astro version from the lockfile.

### 5. What's new

The goal is a handful of ideas the owner might act on: a new Astro feature that could replace a custom plugin in `src/plugins/`, a Quarto option that fixes a known issue in `docs/TODO.md`, a deprecation to get ahead of. It is not a changelog summary.

- **Only what moved in this run, and only minor or major moves.** Skip patch-only bumps.
- **Budget: about 8 fetches in total.** One per tool that moved: the release notes or blog post covering the version jump. Prefer the project's own summary over raw changelogs:
  - Astro and `@astrojs/*`: the Astro blog post for that minor (astro.build/blog), or `gh release view <pkg>@<version> -R withastro/astro`
  - Quarto: `gh release view v<version> -R quarto-dev/quarto-cli`, or quarto.org's changelog page for that minor
  - R packages (ggplot2, dplyr, knitr, rmarkdown): the `r-btw` MCP tool `btw_tool_docs_package_news` (reads NEWS from the upgraded library; no fetch), or the tidyverse blog post
  - rig, air, other Posit tools: their post on opensource.posit.co/blog (rig's `proj` mode is experimental, so check for manifest or lockfile format changes)
  - pnpm, uv, rehype/remark plugins, matplotlib, pandas: GitHub releases
- Pick **0–5 ideas** that fit this site. Each is one line with a link: what it is and where in the repo it would apply. Say "nothing notable" when that's the case.

### 6. Docs drift and tidiness

Quick, mechanical checks of what CLAUDE.md, README.md and `docs/` claim about the repo:

- Every `pnpm <script>` mentioned exists in package.json; every linked or backticked repo path exists; stated versions (e.g. "Astro 7") and tools (rig, uv) match what's installed.
- Branches, hosting and deploy are still as described. `git branch -a` alone can't tell where the domain points, so also check:
  ```sh
  git merge-base --is-ancestor origin/<branch> origin/master && echo merged
  curl -sI https://www.kleinbutsignificant.com | grep -iE '^server|^x-vercel|^x-nf'   # Vercel or Netlify
  curl -s https://www.kleinbutsignificant.com | grep -o '<meta name="generator"[^>]*>'  # Astro (v2) or Hugo (v1)
  ```
- `.vscode/tasks.json` and `.devcontainer/` follow the rules in CLAUDE.md (e.g. no broad `pkill`, same versions as the pins).
- Fix factual errors directly with minimal edits, in the docs' existing style. When a line mixes fact and plan (e.g. remaining cutover steps), correct only what was verified, keep or flag the parts that couldn't be verified, and leave the plan itself to the owner. Rewording or restructuring is a proposal.

Then the tidiness pass. The owner wants the repo kept tidy.

- `git ls-files` at the root and in `scripts/`: leftovers from removed tools or the v1 site, files that belong in `scripts/` or `docs/`, tracked junk (`.DS_Store`), configs for tools no longer used.
- `git status --short --ignored` for big or odd untracked folders that aren't build output.
- Propose each move or deletion in one `AskUserQuestion` call (multi-select). Carry out only what the owner picks, and update every reference to a moved file (`grep -rn` outside `node_modules`).

### 7. Log and report

#### Log

Add an entry to `docs/MAINTENANCE.md` right below the intro paragraph, so the newest comes first. Keep it short. It's for the next run's comparison and for the owner's history. Keep every line, writing "none" or "no changes" where nothing happened (e.g. `R: no changes`, `Ideas: none`), so entries can be compared line by line:

```markdown
## 2026-11-27

- **Upgraded:** astro 7.4.11 → 7.5.0, @astrojs/mdx 8.1.3 → 8.2.0; Python: pandas 3.1.1 → 3.2.0; R: ggplot2 4.0.4 → 4.1.0 (+12 more); skills: humanizer, obsidian-cli
- **Toolchain:** Node 24, pnpm 11.25.0, Python 3.14, R 4.6.1, Quarto 1.11.9
- **Fixed:** sidenotes plugin for the new remark API; CLAUDE.md said rv
- **Security:** 2 Dependabot alerts resolved by the upgrade
- **Audit:** 0 errors; warnings: no og:image (43 pages), description length (7), no robots.txt
- **Lighthouse (mobile; perf/a11y/best/SEO):** / 100/95/100/100 · /projects/ 89/95/100/100 · newest post 100/94/100/100
- **Ideas:** [`rig audit`](https://github.com/r-lib/rig/releases/tag/v0.12.0) could check the R packages
- **Open:** projects TBT 450 ms (embedded maps?); colour contrast (design call, since 2026-11-27); 1 override (since 2026-11-27)
```

**Allowlist** (the log is public): dates, package and tool names with versions, counts, scores, paths of *published* pages and repo files, and short descriptions of fixes and findings. **Never** write alert details (advisory ids, vulnerable versions, severity), absolute paths, user, machine or host names, tokens or environment values, private repo names, or titles and slugs of draft posts. When unsure, leave it in the chat report.

Ideas from step 5 go on the "Ideas" line, each with its link.

#### Chat report

End with a short report in this shape, and keep each section to a few lines:

```
Maintenance <date>: <one line: e.g. "13 upgrades, 1 fix, nothing broken">

Upgraded        direct deps old → new; skills
Fixed           what broke and how
Security        open alerts and whether this run resolved them (details allowed here)
Audit           new errors/warnings; Lighthouse vs last run
Ideas           0–5 lines with links
Needs the owner majors to decide, installs to approve, copy to write, files to remove
Open            things left for another time
Changed files   `git status --short` (marking the owner's pre-existing edits)
```

Mention that the owner's dev server may need a restart if dependencies changed.

#### Handover

Ask once, with `AskUserQuestion`, whether to open the pull request. After a yes:

1. Create a branch `maintenance/<date>`, and commit only the run's files. Leave the owner's own edits from the baseline uncommitted; if a file has both, ask.
2. Use Conventional Commits for the commits and the title, e.g. `build(deps): upgrade dependencies`. The PR text is public, so the log's allowlist applies to it. Keep it to a title and a few bullets.
3. Push, open the PR and wait for CI (`gh pr checks --watch`). Fix what fails.
4. Stop there: the owner merges. Then offer the live check.
