---
title: Your Agent Hasn't Read the Right LaTeX Manual
date: '2026-12-29'
subtitle: Yet
description: >-
  AI coding agents guess LaTeX package options from memory. How to give them the
  manual for the exact version you use, with TeX Live or TinyTeX.
shareImage: ./share.png
tags:
  - LaTeX
  - tools
  - guide
engine: markdown
---





Coding agents write decent [LaTeX](https://www.latex-project.org), but they often guess package options from memory. With large packages such as <span class="pkg">biblatex</span> or <span class="pkg">TikZ</span>, the guess can be outdated or simply wrong.

Take <span class="pkg">tabularray</span>, a package for tables. It used to have an option `verb` for tables with code in them. Version <span class="num">2025A</span> [removed it](https://github.com/lvjr/tabularray/blob/main/CHANGELOG.md), so a table written from an older example stops with an error:

``` text
! Package tabularray Error: Unknown inner key name 'verb'.
```

The manual of the installed version has a section on this, and recommends `\fakeverb` from the <span class="pkg">codehigh</span> package instead. An agent that looks there first can avoid the error.

For that, it needs the manual on your computer. Many packages ship the LaTeX source of their manual next to the PDF, so the agent can search it like any other text file. It also matches the version you have installed, which a web search can't promise.

## TinyTeX comes without manuals

There is one catch. Small distributions such as [TinyTeX](https://yihui.org/tinytex/) skip the manuals to save space, and TinyTeX's default download server doesn't offer them either. You can get them from the main [CTAN](https://ctan.org) repository with `tlmgr`,[^1] one package at a time:

``` bash
ctan=https://mirror.ctan.org/systems/texlive/tlnet
tlmgr --repository $ctan \
  install --reinstall --with-doc booktabs
```

The `--repository` option applies to this one command, so your default server stays the same. The command installs the version currently on CTAN, so a package that is out of date gets updated along the way.

## Updates remove them again

TinyTeX is set to leave out manuals, and updates follow that setting. When `tlmgr update` installs a new version of <span class="pkg">booktabs</span>, the manual is gone.

You can change the setting with `tlmgr option docfiles 1`. The manuals then stay, but `tlmgr` also looks for its own documentation on TinyTeX's server, doesn't find it, and can't update itself:[^2]

| setting                | default | `docfiles 1` |
|:-----------------------|:--------|:-------------|
| manual after an update | gone    | still there  |
| `tlmgr` updates itself | works   | fails        |

So it is easier to keep the manuals outside TinyTeX.

## Pin the version

The right manual is the one for the version that compiles your paper. That may not be the newest version, and your coauthors may have another one. Tools such as {uv}, {renv}, and {rig} pin the versions in the project, and keep the files in one cache on each computer.

This works for LaTeX too. [TeX Live](https://tug.org/texlive/) has a [daily archive](https://www.texlive.info/) with all packages and their manuals, so one date describes a whole setup. Put it in a small file next to your paper:

**.texlive-snapshot**

``` text
2026-12-22
```

To update your packages to that day:

``` bash
archive=https://www.texlive.info/tlnet-archive
tlmgr --repository $archive/2026/12/22/tlnet \
  update --self --all
```

This only goes forward: `tlmgr` doesn't accept a day before your last update, or one from another TeX Live year. On {Overleaf}, you choose the [TeX Live version](https://docs.overleaf.com/troubleshooting-and-support/tex-live) in the project settings instead.

## Let the agent look it up

[kleinlennart/latex-manuals](https://github.com/kleinlennart/latex-manuals) is an agent skill that does the rest.[^3] It reads the date from `.texlive-snapshot`, or takes the installed version if there is no such file, and finds the manual:

``` text
siunitx 3.6.8, r81391, as installed
   4997 lines  …/siunitx-r81391/text/siunitx.txt
```

If the manual is missing, the skill downloads it into a cache that all your projects share: `~/.cache/latex-manuals`, or `%LOCALAPPDATA%\latex-manuals` on Windows. Updates don't touch this cache, and the skill doesn't change your installed packages. The agent then searches the manual, tries the command in a small document, and changes your paper after that.

Install it in the repo of your paper, and commit the new files:[^4]

``` bash
npx skills add kleinlennart/latex-manuals
```

## Or give it a rule

Without the skill, a few lines in your agent instructions help too:

**AGENTS.md**

``` markdown
# LaTeX package documentation

Don't rely on memory for package commands and options. Look them up in the manual of the installed version, then test them in a scratch file.

1. Find the manual: `ls "$(kpsewhich -var-value TEXMFDIST)"/doc/*/<package>/`
2. Search it: grep the `.tex` file if there is one, otherwise run `pdftotext <manual>.pdf -` and grep the output.
3. If it is missing, ask before installing it:
   `tlmgr --repository https://mirror.ctan.org/systems/texlive/tlnet install --reinstall --with-doc <package>`
4. If it can't be installed, `https://ctan.org/json/2.0/pkg/<package>` lists the documentation files. Replace `ctan:/` with `https://mirrors.ctan.org/` to download one.
5. If the manual is unclear, read the code: `kpsewhich <package>.sty`

The package can have a different name in TeX Live (`tikz` is part of `pgf`). Look it up with `tlmgr search --global --file "/<name>.sty"`.
```

The scratch file matters most. A manual tells the agent what a command should do, but only a small test document shows that it works with your template.

[^1]: The [TeX Live Manager](https://tug.org/texlive/tlmgr.html) installs, updates, and removes LaTeX packages from the terminal. TinyTeX is a small version of TeX Live, so it comes with `tlmgr` too.

[^2]: Tested in two fresh copies of TinyTeX <span class="num">2026.12</span> with [this script](https://github.com/kleinlennart/latex-manuals/blob/main/tests/tinytex-manuals.sh).

[^3]: The [compile-tex skill](https://github.com/koppor/claude-tex-skills) by koppor also reads manuals, from a full TeX Live in {Docker}.

[^4]: The skill then belongs to the paper, just as your code does. Your coauthors get the same version, Git shows when it changes, and your agent only loads it [in this project](https://code.claude.com/docs/en/skills). With `-g`, it is installed for all projects, but only on your computer.
