# LaTeX manuals for coding agents

How can an agent read the manual of the exact LaTeX package version that compiles a paper? Checked on 2026-12-29 with TinyTeX (TeX Live 2026). For the post `latex-manuals` and the [latex-manuals skill](https://github.com/kleinlennart/latex-manuals).

**Short answer:** ask `tlmgr` for the package with its manual, in user mode and into a folder of its own, from the TeX Live snapshot the paper is pinned to.

## TinyTeX and manuals

Tested in two throwaway copies with [tinytex-manuals.sh](https://github.com/kleinlennart/latex-manuals/blob/main/tests/tinytex-manuals.sh):

| | `docfiles 0` (default) | `docfiles 1` |
| --- | --- | --- |
| manual after `install --with-doc` | there | there |
| manual after `update` | gone | there |
| `tlmgr update --self` from TinyTeX's server | works | fails: `texlive.infra.doc.tar.xz` is missing |

- TinyTeX's default server (`tlnet.yihui.org`) has no manuals: 404 for the two packages tried.
- Of 57 packages with a manual in one installation, 39 ship a `.tex` file with it; booktabs, caption, and siunitx only a PDF. Not every `.tex` file is the manual itself.

## The daily archive

- [texlive.info](https://www.texlive.info/) keeps TeX Live of every day since 2019-09-01, manuals included. Rocker pins [its R 4.6.1 image](https://github.com/rocker-org/rocker-versioned2/blob/master/dockerfiles/verse_4.6.1.Dockerfile) to it.
- It blocks clients it doesn't know, with a page that answers "200 OK". `tlmgr` is what it is made for, so the skill downloads only through `tlmgr`. A client of its own would need the webmaster's permission (address on the block page).
- `tlmgr` refuses a snapshot that is older than the installation, except in user mode. It refuses another TeX Live year in any mode.
- User mode with `--usertree <folder>` leaves the installed packages alone and takes about 4 seconds per package.

## Windows

Tested in CI on Windows, macOS, and Linux.

- `tlmgr.bat` splits arguments at commas, so `--data name,localrev` returns nothing. `--json` works.
- Git Bash finds `tlmgr` only as `tlmgr.bat`.
- Paths are limited to 260 characters. The longest one in the cache has 217, with a 20-letter user name.

## What others do

None of these mentions that updates delete the manuals.

- [koppor/claude-tex-skills](https://github.com/koppor/claude-tex-skills): one section on `texdoc -lM` in the `-doc` flavour of the TeX Live Docker image. The closest.
- [kms1212/qef](https://github.com/kms1212/qef) (Korean): the rule to read the installed version's manual first.
- [TeXstudio MCP server](https://github.com/axiomlogicnexus/TeXstudio-LaTeX-MCP-Server): `texdoc` as a tool.
- `texdoc` itself is not part of TinyTeX.

## Where to keep the manuals

| | For | Against |
| --- | --- | --- |
| in each paper's repo | co-authors have them, offline too | copies in every repo, outdated after an update |
| cache only | nothing in the repo | co-authors may read another version |
| in TinyTeX | nothing new | deleted by updates, one version for all papers |
| **pin in the repo, manuals in a cache** | small, the same manual for everyone | a download the first time |

uv and renv use the last pattern. The pin is one line in `.texlive-snapshot`.

## Open

- Does the skill make agents write better LaTeX? Same tasks with and without it, as in Anthropic's skill-creator.

## Example table for the `verb` error

Compiled on 2026-12-29 with tabularray 2025C; stops with `Unknown inner key name 'verb'`. Without `colspec`, the error is a different one (`Unknown Column type v`).

```latex
\begin{tblr}{colspec = {ll}, verb}
  Command       & Result \\
  \verb|\LaTeX| & \LaTeX \\
\end{tblr}
```

It works without `verb`, with [codehigh](https://ctan.org/pkg/codehigh) loaded and `\fakeverb{\LaTeX}` in the cell.
