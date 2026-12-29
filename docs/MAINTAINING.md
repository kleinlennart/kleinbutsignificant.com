# Maintaining

Commands for keeping this site up to date and finding out what broke. Everyday commands for developing and writing are in the [README](../README.md).

## Routine

Every few weeks:

```sh
pnpm maintain    # upgrade npm, Python, R and LaTeX packages, print reports, then check, build and test
```

It needs the Node version from [.nvmrc](../.nvmrc). The reports never stop the run, so read them: `▲` marks the ones that found something. Past runs are logged in [docs/MAINTENANCE.md](MAINTENANCE.md). In Claude Code, the `repo-maintenance` skill does the whole routine, including toolchain versions, site checks and the log entry.

Upgrades go through a pull request. Change versions with the tools (`pnpm`, `uv`, `rig proj`, `gh actions-lock`), never by editing a lockfile.

LaTeX is pinned to one day of the TeX Live archive, in [.texlive-snapshot](../.texlive-snapshot). TinyTeX is installed only on my machine. `pnpm maintain` updates it from the [daily TeX Live archive](https://www.texlive.info/) as it was 7 days ago, compiles the tables of the regression tables post, moves the pin to that day, and records the package versions in [texlive.json](../src/texlive.json). `/stack/` shows both, and the `latex-manuals` skill reads the manuals of that day. After adding a LaTeX package to a post, run `node scripts/texlive.mjs`.

- **New TeX Live year** (each spring): `tlmgr` refuses to update. Run `tinytex::reinstall_tinytex()` in R.
- **Same LaTeX again later:** `tinytex::install_tinytex(version = "<YYYY.MM>", repository = "https://www.texlive.info/tlnet-archive/<YYYY/MM/DD>/tlnet")`, with the day in `.texlive-snapshot` and a TinyTeX release from before it.

## Dependencies

```sh
pnpm why <pkg>                            # what pulls in an npm package
uv tree --invert --package <pkg>          # the same for Python
rig proj tree --why <pkg>                 # the same for R

pnpm outdated --include-github-actions    # newer npm packages and workflow actions
uv tree --outdated --depth 1              # newer Python packages
rig proj status                           # do the R manifest, lockfile and library agree?
pnpm dedupe                               # merge duplicate npm packages (--check only reports)
```

## Tests

`pnpm verify` runs every check except the browser tests, `pnpm verify --full` runs those too. To run only the browser tests, run `pnpm build` first: they check `dist/`.

```sh
pnpm test                                 # all browser tests, desktop and phone
pnpm test --ui                            # step through each test in a window
pnpm test --last-failed                   # only the ones that just failed
pnpm exec playwright codegen localhost:4321    # click through the site, get the test code
```

`--ui` and `codegen` need the full browser once: `pnpm exec playwright install chromium`.

## Something is wrong

```sh
pnpm build --timings                      # where build time goes, slowest pages
uv run quarto check                       # Quarto, R, Python and Jupyter
vercel doctor                             # CLI, login, project link, vercel.json
vercel health                             # is Vercel itself down?
vercel inspect <url> --logs               # build log of a deployment
vercel bisect                             # find the deployment that broke something
vercel rollback <url>                     # put an older deployment back live
```

## Occasionally

```sh
quarto convert <file>                     # .ipynb to .qmd and back
uv cache prune                            # remove unused entries from uv's cache
uv tool upgrade --all                     # update Python tools installed globally
```
