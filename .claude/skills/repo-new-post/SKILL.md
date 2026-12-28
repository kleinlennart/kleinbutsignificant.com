---
name: repo-new-post
description: Turn a half-formed idea into a draft blog post on this site - grills the owner in quick AskUserQuestion rounds (claim, reader, format, structure, title), acts as a sparring partner, then scaffolds content/writing/<slug>/ with `pnpm new` and fills it with an outline in the owner's own words. Use whenever the owner wants to start, brainstorm, or flesh out a post or piece of writing ("I have an idea for a post", "let's write about X", "start drafting a post on Y", "blog this", "turn this paper/link/note into a post", "what should I write next", "pick something from my ideas", "pick up my draft on Y"), even if they only toss in a half-sentence, a URL, or a Zotero item. Also for reviving an existing draft's outline. Not for copy-editing finished prose or adding portfolio projects. Only for this repo (kleinbutsignificant.com).
---

# New post: idea → outlined draft

The owner wants to write more, and the hard part is getting started. This skill keeps the threshold low: any seed is enough, a short grill sharpens it, and the session always ends with a real draft folder that shows up in `pnpm dev`. The draft is an **outline in the owner's words**, not prose by the agent. The owner writes the post; the agent helps them think and does the legwork. Nothing gets committed.

## 1. Find the seed

Anything counts as a seed. Take what the owner gave and move on quickly:

- **A typed idea** (a half-sentence, a title, a rant). Use it as is.
- **Nothing.** Offer candidates in one AskUserQuestion: the bullets in `private/IDEAS.md` that sound like posts (skip the site to-dos), and the stalled drafts (`grep -l '^draft: true' content/writing/*/*.{md,qmd,Rmd}`), each with its title. Put the most promising first.
- **A link, paper, or note.** Read it before the first round: a URL via `defuddle` (or WebFetch), a Zotero item via `zotero-cli`, an Obsidian note by name under `content/`. The post is about the owner's *take* on it, so the grill starts there, not with a summary.
- **An existing draft** (named, or picked above). Read it. You will extend its outline and comment block, but never touch the prose that's already there. For computational posts, work in the `.qmd`/`.Rmd`, not the rendered `.md`: the next render would overwrite your changes.

## 2. Grill

Load the `grill-me-better` skill (installed globally, not in this repo) and run the session by its rules: rounds of AskUserQuestion covering the current frontier, the recommended option first, "the agent" / "the user" voice, and every call ending with the open "Anything else?" question. This section only adds what is specific to posts.

**The tree.** Work these branches roughly in this order, since later ones hang off the claim:

1. **Core claim and why now.** The one sentence the post argues or shows, and what triggered it now. Offer 2–3 sharpened phrasings of the seed as options, including at least one bolder version than the owner's.
2. **Reader and format.** Who it's for (which reader the owner pictures), and the shape: a short note, an essay, a tutorial or how-to, a list, or a computational post. **Always ask about the post type**, even when one seems obvious. It's the owner's call, and choosing it silently is the thing they dislike most. Offer `md`, Quarto + R (`r`), Quarto + Python (`python`) and `mdx`, recommend one, and name the trade-off: Quarto posts can run snippets and show their output, but each update needs `pnpm render` and the rendered files committed. Plain `md` has no render step, and its code blocks show no output.
3. **Structure and examples.** The sections, the strongest example or anecdote, the counterargument worth answering, and how it ends.
4. **Packaging.**
   - 2–3 title candidates in the owner's register (plain, a bit dry), plus a short slug if the title is long.
   - A `description` for link previews and search results (50–170 characters), and whether the post gets a `subtitle` under the title. Many don't need one.
   - Tags: pick from `src/tags.json`. Propose a new one only when none fits, and add it there once the owner agrees.
   - Related posts and projects to `[[wikilink]]`: find them by grepping titles in `content/writing` and `content/projects`.
   - Sources to cite: search Zotero with `zotero-cli` for `[@key]` citations.

Look up the facts behind the options (existing tags, related posts, Zotero hits) yourself before asking. Questions are for decisions. The content of the post (which picks, which examples) comes from the owner. Use what you found to offer candidates, but don't fill sections with the obvious or generic choices, or with the owner's own projects, unless they pick them.

**Plain language.** Write question text, options and outline bullets in plain words: no dashes, no staged contrasts, no sales words. The owner notices AI-sounding text, and a sloppy outline makes the post harder to start.

**Sparring partner.** Don't just take notes. Where it helps, put angles in front of the owner:
- the boring version and the interesting version of the claim
- the strongest objection a smart reader would raise
- a narrower cut that's easier to finish
- an example from the owner's own projects

Say which one you find stronger and why. These are options to pick from: the ideas stay the owner's, and they can ignore yours.

**Keep the owner's words.** Free-text answers are the raw material for the draft. Keep a running list of the owner's phrasings, word for word. They go into the outline as they are.

**Pacing.** The point is output, not a perfect plan. Once the core claim is settled, the closing question gets a third option, **"Draft now"**, which ends the grill and goes to step 3 with whatever is settled. "Stop grilling" does the same. Unsettled branches become TODOs in the draft instead of being dropped. Before drafting, skip grill-me-better's final confirmation round: the draft is low-stakes and easy to change, so writing it is the confirmation.

## 3. Write the draft

**New post.** Scaffold with the existing script, so slug, date, and template stay consistent:

```sh
pnpm new --no-open --type <md|r|python|mdx> [--slug <short-slug>] "<Title>"
```

It refuses if the folder exists. In that case, pick another slug or treat the existing folder as a revival.

**For `r` and `python` posts, load the `quarto-authoring` skill before you write the body**, and keep these repo specifics in mind:

- Leave empty, labelled chunks where the owner wants a snippet, with a `# TODO:` line saying what goes in. For tables use the `tbl-` label prefix, for figures `fig-` plus `fig-alt`. Shell commands that shouldn't run go in plain fenced blocks (` ```sh `), not chunks.
- If a snippet will need a package that isn't in `rproj.toml` (R) or `pyproject.toml` (Python), add a TODO to the comment block (`rig proj add <pkg>` or `uv add <pkg>`). Don't install packages yourself.
- `[[wikilinks]]` break here: Pandoc escapes them in the `hugo-md` output. Link to other posts with `[Title](../<slug>/)`, which resolves both from the file's folder and from the post URL. Pandoc rewrites root-relative `/writing/…` links into `../../../…`.

Then edit the created file:

- **Frontmatter:** set `tags`, uncomment `description` and fill it in (`subtitle` only if the owner wants one), and keep `draft: true`. Leave the template's hint comment in place; the owner uses it.
- **Body:** replace "Start writing here." with the comment block and the outline. In `.qmd` templates, keep the setup chunk and the empty plot chunk after the outline.

```markdown
<!--
Claim: changing your mind is a skill, not a defeat.
Reader: grad students; me five years ago.
Why now: five years since the PhD started.
Format: essay, ~1500 words.
-->

## The hook

- "I used to argue for p-values at parties"

## Opinion 1: …

- what I believed / what changed it
- see [[some-related-post]]; [@gelman2006]
- TODO: find the 2021 tweet

## Counterpoint

- "isn't this just being wishy-washy?"

## Ending

- TODO: open
```

- Use bullets, not paragraphs. Quote the owner's phrases verbatim. Agent ideas the owner accepted go in as short neutral bullets.
- Anything unsettled or skipped becomes a `TODO:` bullet in the section where it belongs. An unripe idea still gets a draft; it just has more TODOs.
- Wikilinks and `[@key]` citations only where they came up in the grill. Use only keys that are in `content/references.json`; otherwise write `TODO: cite <what>`.
- Name packages, libraries and functions the way their language's community does. For R: packages as `{readr}` (the site links them; new ones go into `src/r-packages.json`), functions as `fn()`. Put the rule in the comment block so the owner keeps to it while writing. The writing rules, including how to link R functions to their help pages with `downlit::autolink_url()`, are in `docs/STYLE.md`.

**Revived draft.** Put the comment block at the top of the body, or extend it if one is already there. Add new outline sections and bullets around the existing text, never inside or instead of it.

**IDEAS.md seed.** Append ` → [[<slug>]]` to that bullet. Leave the rest of the file alone.

## 4. Finish

1. For `.qmd`, run `pnpm render <slug>`. Astro only reads the rendered `.md`, so without it the draft doesn't exist on the site. Check that the links came through in the `.md`.
2. `pnpm check`. This validates the frontmatter.
3. Open the file: `code content/writing/<slug>/<slug>.<ext>`.
4. Preview: follow CLAUDE.md's dev-server rules. If `pnpm astro dev status` shows a running server and `grep drafts .astro/dev.log` says drafts are visible, fetch the page with `curl -m 10`. Give `http://localhost:4321/writing/<slug>/` only if it returns 200. If it times out or errors, read the end of `.astro/dev.log` and tell the owner what's wrong; a common cause is a dependency upgrade while the server was running. Restart only a server you started. If the server hides drafts or none is running, say so instead of starting one.
5. Don't commit. Report:
   - the file, as a link
   - the claim in one line
   - the TODOs left
   - the IDEAS.md marker, if one was added
