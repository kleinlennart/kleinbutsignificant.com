---
paths:
  - "content/writing/**"
  - "templates/**"
---

# Writing posts

**Read the "Writing" part of [docs/STYLE.md](../../docs/STYLE.md) before writing or editing a post**, and its list "Before publishing" before a post goes online. Citations: [docs/CITATION.md](../../docs/CITATION.md).

- It is the owner's voice: plain, short, a bit dry. No "I did …", no sales words, nothing that sounds like AI.
- Change only what was asked, and quote the new sentence in the reply, so the owner can judge it without opening the file.
- When the owner decides how something is written, put the rule in `docs/STYLE.md` in the same change, apply it to the current posts, and add a check to `scripts/lint-prose.mjs` if one can find misses.
- After a wording change, only run `pnpm lint:prose <slug>` (see "Checks" in CLAUDE.md).
