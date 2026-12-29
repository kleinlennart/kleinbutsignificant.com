---
name: latex-manuals
description: Look up LaTeX package commands and options in the manual of the exact version that compiles the document, instead of guessing them from memory. Use whenever you write, change, or debug LaTeX that relies on a package (tabularray, siunitx, biblatex, TikZ, hyperref, caption, geometry, …), including LaTeX inside Quarto or R Markdown, when an "unknown key" or "undefined control sequence" error appears, or when the user asks how a LaTeX package works or which version they have. Also use to pin a paper to a TeX Live snapshot. Works with TeX Live and TinyTeX, which ships without manuals.
license: MIT
---

# LaTeX manuals

LaTeX packages rename and drop options between versions, and memory mixes those versions up. The manual of the installed version settles it, and usually has an example to copy.

## Look something up

1. **Find the manual.** Run the script in this skill's folder from inside the user's project (on Windows, `python` instead of `python3`):

   ```sh
   python3 <this skill's folder>/scripts/manual.py tabularray siunitx
   ```

   It prints the version and the files to search, the manual itself first. Names are as in `\usepackage{…}`; it knows that `tikz` is part of `pgf`. A missing manual is downloaded into a cache in a few seconds. The user's LaTeX packages are not touched, so there is no need to ask first.

2. **Search, don't read it whole.** Manuals have thousands of lines. Grep for the option or command with some lines around it, then read the section it is in. In a manual that was a PDF, words can be split at line ends or carry ligatures: if a search finds nothing, try a shorter part of the word.

3. **Test it.** A manual says what a command should do, not that it works together with the user's preamble. Compile a small file in a temporary folder with the same document class, engine, and packages, and read the log for warnings. For something visible, look at the page.

4. **Then change the user's document,** and say which manual section it is based on if the choice isn't obvious.

If the manual is unclear or silent, read the code: `kpsewhich <package>.sty` prints where it is.

## The pin: `.texlive-snapshot`

A project can hold a file `.texlive-snapshot` with one day in it, such as `2026-12-22`. TeX Live has an archive for every day with all packages and their manuals, so the day says which versions belong to this project, for every co-author.

- **The file exists:** the script uses it by itself. If it says that another version is installed, tell the user: a test compile then uses the installed version, not the pinned one.
- **There is none:** the script uses the installed versions, which is fine for a lookup. When the user works with co-authors or asks about reproducibility, offer to add one. Let the user choose the day: usually the day of their last LaTeX update. `--pin <day>` writes the file and `--check` shows how many installed packages match it.
- **Don't install or update LaTeX** to match a pin unless the user asks for it. That changes the setup for all their projects. The command would be `tlmgr --repository https://www.texlive.info/tlnet-archive/<YYYY/MM/DD>/tlnet update --self --all`. It doesn't go back to older versions.

## Limits

- The pin has to be from the same TeX Live year as the installation.
- On Overleaf, the project's TeX Live version decides (Menu → Settings), not the local one. If the years differ, say so instead of trusting the local manual.
- On Windows, Git Bash finds `tlmgr` only as `tlmgr.bat`. The script takes care of that itself.
- MiKTeX has no `tlmgr`, so the script stops there. Use `texdoc <package>` or the manual on `https://ctan.org/pkg/<package>`, and mention that the version can differ.
- Don't set `tlmgr option docfiles 1` in TinyTeX to get manuals for everything: its default server has none, and updates then fail.
