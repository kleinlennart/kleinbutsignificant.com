#!/usr/bin/env python3
"""Find the manual for the exact version of a LaTeX package, as text that can be searched.

manual.py tabularray siunitx   list the manual files of these packages
manual.py --pin 2026-12-22     pin this folder to the TeX Live snapshot of that day
manual.py --check              compare the installed packages with the pin

The version comes from `.texlive-snapshot` in this folder or one above it, else from the installed
TeX Live. If the manual is not installed, tlmgr downloads it once into a cache for all projects. The
packages of the TeX installation itself are never changed.

Works on macOS, Linux, and Windows. Needs Python 3.9 or newer, TeX Live or TinyTeX, and `pdftotext`
(poppler) for manuals that are only a PDF.
"""

import argparse
import datetime as dt
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

PIN = ".texlive-snapshot"
ARCHIVE = "https://www.texlive.info/tlnet-archive/{:%Y/%m/%d}/tlnet"
DAYS_BACK = [1, 3, 7, 14, 30, 60, 90, 180, 365, 730]
READABLE = {".tex", ".ltx", ".md", ".txt"}
README = {"README", "CHANGES", "CHANGELOG"}


class OtherYear(Exception):
    """The repository is from another TeX Live year than the installation, which tlmgr refuses."""


def cache():
    if sys.platform == "win32" and os.environ.get("LOCALAPPDATA"):
        return Path(os.environ["LOCALAPPDATA"]) / "latex-manuals"
    return Path(os.environ.get("XDG_CACHE_HOME") or Path.home() / ".cache") / "latex-manuals"


def run(tool, *args):
    """Exit code, output, and messages of a TeX tool. which() finds tlmgr.bat on Windows."""
    command = [shutil.which(tool), *map(str, args)]
    done = subprocess.run(command, check=False, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return done.returncode, done.stdout, done.stderr


def remote(repository):
    """Options to ask another repository. In user mode, tlmgr accepts one that is older than the installation."""
    tree = cache() / "query"
    if not (tree / "tlpkg").is_dir():
        run("tlmgr", "--usermode", "--usertree", tree, "init-usertree")
    return ["--usermode", "--usertree", tree, "--repository", repository]


def info(*packages, repository=None):
    """{package: (revision, version)} of the installation, or of a repository."""
    # JSON, because --data takes a list with commas, and tlmgr.bat on Windows splits its arguments there.
    where = remote(repository) if repository else []
    only = [] if repository else ["--only-installed"]
    _, out, err = run("tlmgr", *where, "info", *only, "--json", *packages)
    if "do not include the version of the local" in out + err:
        raise OtherYear(repository)
    try:
        found = json.loads(out[out.index("[") :])
    except ValueError:  # no JSON at all
        sys.exit(f"Cannot read {repository or 'the installed packages'}\n{(err or out).strip()[-500:]}")
    revision = "rrev" if repository else "lrev"
    return {
        p["name"]: (int(p[revision]), (p.get("cataloguedata") or {}).get("version") or "")
        for p in found
        if p.get(revision)
    }


def snapshot(day):
    try:
        return ARCHIVE.format(dt.date.fromisoformat(day))
    except ValueError:
        sys.exit(f"Expected a day such as 2026-12-22, not {day!r}")


def find_pin():
    for folder in [Path.cwd(), *Path.cwd().parents]:
        file = folder / PIN
        if file.is_file():
            lines = [line.strip() for line in file.read_text(encoding="utf-8").splitlines()]
            return next((line for line in lines if line and not line.startswith("#")), None)
    return None


def resolve(name, repository):
    """TeX Live name of a package: `tikz` is in `pgf`, `lmodern` in `lm`."""
    places = [["search", "--file"]]
    if repository:
        places.append([*remote(repository), "search", "--global", "--file"])
    for place in places:
        for suffix in (".sty", ".cls"):
            _, out, _ = run("tlmgr", *place, f"/{name}{suffix}")
            owners = re.findall(r"^(\S+):$", out, re.MULTILINE)
            if owners and re.search(rf"/{re.escape(name + suffix)}$", out, re.MULTILINE):
                return name if name in owners else owners[0]
    return name if name in info(name, repository=repository) else None


def pinned(package, day):
    """Revision and version of a package on that day. This never changes, so it is remembered."""
    file = cache() / f"{day}.json"
    known = json.loads(file.read_text(encoding="utf-8")) if file.is_file() else {}
    if package not in known:
        there = info(package, repository=snapshot(day))
        if package not in there:
            sys.exit(f"{package} is not in the TeX Live of {day}")
        known[package] = there[package]
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(json.dumps(known, indent=2), encoding="utf-8")
    return known[package]


def download(package, revision, tree, day):
    """Let tlmgr install the package with its manual into a folder of its own."""
    today = dt.date.today()
    places = [snapshot(day)] if day else ["ctan", *(ARCHIVE.format(today - dt.timedelta(n)) for n in DAYS_BACK)]
    for place in places:
        # The live server has only the newest version: go back until the installed one is there.
        if not day:
            try:
                there, _ = info(package, repository=place).get(package, (0, ""))
            except OtherYear:
                continue
            if there != revision:
                continue
        shutil.rmtree(tree, ignore_errors=True)
        tree.parent.mkdir(parents=True, exist_ok=True)
        user = ["--usermode", "--usertree", tree]
        run("tlmgr", *user, "init-usertree")
        code, out, err = run("tlmgr", *user, "--repository", place, "install", "--no-depends", "--with-doc", package)
        if (tree / "doc").is_dir():
            return True
        shutil.rmtree(tree, ignore_errors=True)
        print(f"tlmgr could not download {package} (exit {code}):\n{(out + err).strip()[-1500:]}")
        return False
    return False


def manuals(folder):
    return [f for f in folder.rglob("*") if f.suffix in READABLE | {".pdf"} or f.name in README] if folder else []


def as_text(files, folder):
    """Files to search. A PDF without its source next to it is converted, into the cache."""
    sources = {f.stem for f in files if f.suffix in READABLE}
    texts, unreadable = [], []
    for file in files:
        if file.suffix != ".pdf":
            texts.append(file)
        elif file.stem not in sources:
            text = folder / f"{file.stem}.txt"
            if not text.is_file() and shutil.which("pdftotext"):
                folder.mkdir(parents=True, exist_ok=True)
                run("pdftotext", "-layout", "-enc", "UTF-8", file, text)
            (texts if text.is_file() else unreadable).append(text if text.is_file() else file)
    return texts, unreadable


def show(name, day):
    package = resolve(name, snapshot(day) if day else None)
    if not package:
        print(
            f"{name}: not in {f'TeX Live of {day}' if day else 'the installed TeX Live'}. See https://ctan.org/pkg/{name}"
        )
        return False
    here, version = info(package).get(package, (0, ""))
    revision = here
    if day:
        revision, version = pinned(package, day)

    dist = Path(run("kpsewhich", "-var-value", "TEXMFDIST")[1].strip())
    folder = next(iter(dist.glob(f"doc/*/{package}")), None) if here == revision else None
    files = manuals(folder)
    store = cache() / f"{package}-r{revision}"
    # An update can leave only a README behind, so look for more than that.
    if not any(f.suffix in {".tex", ".ltx", ".pdf"} for f in files):
        folder = store / "tree" / "doc"
        if not folder.is_dir() and not download(package, revision, store / "tree", day):
            print(f"{package} r{revision}: no manual found for this version")
            return False
        files = manuals(folder)

    texts, unreadable = as_text(sorted(files), store / "text")
    lines = {f: f.read_bytes().count(b"\n") for f in texts}
    main = {name, package, f"{package}-doc", f"{package}-manual"}
    texts.sort(key=lambda f: (f.stem not in main or f.name in README, -lines[f]))  # the manual itself first
    label = package if package == name else f"{name} (part of {package})"
    print(f"{label} {version}".rstrip() + f", r{revision}, {f'pinned to {day}' if day else 'as installed'}")
    for file in texts[:8]:
        print(f"  {lines[file]:>5} lines  {file}")
    if len(texts) > 8:
        print(f"  and {len(texts) - 8} more in {folder}")
    for file in unreadable:
        print(f"  PDF, install poppler to search it: {file}")
    if here != revision:
        print(f"  ! Installed is {f'r{here}' if here else 'no version'}: a test here does not use the pinned one.")
    return True


def check(day):
    theirs, ours = info(repository=snapshot(day)), info()
    different = [name for name in ours if name in theirs and ours[name][0] != theirs[name][0]]
    print(f"{len(ours) - len(different)} of {len(ours)} installed packages match the snapshot of {day}")
    for name in different[:15]:
        print(f"  {name}: r{ours[name][0]} here, r{theirs[name][0]} pinned")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("packages", nargs="*", help="as in \\usepackage{…}")
    parser.add_argument("--pin", metavar="DAY", help=f"write {PIN} into this folder")
    parser.add_argument("--check", action="store_true", help="compare the installed packages with the pin")
    args = parser.parse_args()
    if not (args.packages or args.pin or args.check):
        parser.error("name a package")
    if not (shutil.which("tlmgr") and shutil.which("kpsewhich")):
        sys.exit("No tlmgr on the PATH. This needs TeX Live or TinyTeX; MiKTeX does not have it.")

    if args.pin:
        check(args.pin)  # stops if there is no such snapshot
        Path(PIN).write_text(f"# TeX Live snapshot of this project\n{args.pin}\n", encoding="utf-8")
        print(f"Wrote {PIN}")
    day = find_pin()
    if args.check:
        if not day:
            sys.exit(f"No {PIN} here or above")
        check(day)
    found = [show(name, day) for name in args.packages]
    if not all(found):
        sys.exit(1)


if __name__ == "__main__":
    try:
        main()
    except OtherYear as error:
        sys.exit(f"The pinned day is from another TeX Live year than this installation:\n  {error}")
