import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { PROJECT_GROUPS, PROJECT_TYPES } from './consts';

// content/ is also an Obsidian vault. Sources (.qmd/.Rmd) live next to their rendered .md
// and are ignored here; only .md/.mdx is loaded.

const writing = defineCollection({
  // One folder per post: content/writing/<slug>/<slug>.md (+ <slug>.qmd, <slug>_files/, images)
  loader: glob({
    base: './content/writing',
    pattern: '*/*.{md,mdx}',
    generateId: ({ entry }) => entry.split('/')[0],
  }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string(),
        date: z.coerce.date(),
        /** Last substantial revision; shown next to the original `date`, which stays the publish date. */
        updated: z.coerce.date().optional(),
        /** Shown under the title. */
        subtitle: z.string().optional(),
        /** Not shown on the page: link previews, search results, RSS and llms.txt. Without it, the subtitle. */
        description: z.string().optional(),
        tags: z.array(z.string()).default([]),
        /** Older posts: listed under Writing → Archive, kicker "Writing · Archive". */
        archive: z.boolean().default(false),
        /** Table of contents beside the post; not `toc`, which Quarto would act on itself (src/components/PostToc.astro). */
        showToc: z.boolean().default(false),
        numberSections: z.boolean().default(false),
        /** Title card for link previews (LinkedIn, Bluesky); without it, the headshot. `pnpm cover posts/<slug>`. */
        shareImage: image().optional(),
        draft: z.boolean().default(false),
      })
      .transform((post) => ({ ...post, description: post.description ?? post.subtitle })),
});

const projects = defineCollection({
  loader: glob({ base: './content/projects', pattern: ['*.{md,mdx}', '!_*'] }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      group: z.enum(PROJECT_GROUPS),
      summary: z.string(),
      org: z.string().optional(),
      role: z.string().optional(),
      years: z.string().optional(),
      url: z.url().optional(),
      repo: z.url().optional(),
      featured: z.boolean().default(false),
      order: z.number().default(100),
      status: z.enum(['active', 'past']).default('active'),
      /** website: screenshot card that opens the live site. report: title page on the shelf. */
      kind: z.enum(['website', 'report']).default('website'),
      /** Website cards only: subsection within the group (see PROJECT_TYPES in consts.ts). */
      type: z.enum(PROJECT_TYPES).default('website'),
      /** Reports: publication date (shown as month + year; reports sort newest first). */
      published: z.coerce.date().optional(),
      /** Reports: the report file itself. When set, the shelf cover opens it and `url` becomes a link below. */
      pdf: z.url().optional(),
      /** Reports with a `pdf`: text of the link to `url` below the cover. */
      urlLabel: z.string().default('Press release'),
      cover: image().optional(),
      /** Website cards: muted video in content/projects/videos/ (e.g. ./videos/x.mp4), played over the cover on hover. */
      clip: z
        .string()
        .regex(/^\.\/videos\/[^/]+\.mp4$/)
        .optional(),
      /** Website cards: launch/announcement post, linked as "Launch post ↗" below the card. */
      post: z.url().optional(),
      /** Reports: inner pages the shelf riffles through on hover/focus (rendered like the cover). */
      peek: z.array(image()).optional(),
      draft: z.boolean().default(false),
    }),
});

const art = defineCollection({
  loader: glob({ base: './content/art', pattern: '*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** A year (2017) or a range ("2018–2022"). */
      year: z.union([z.number(), z.string()]).optional(),
      location: z.string().optional(),
      order: z.number().default(100),
      medium: z.array(z.string()).default([]),
      /** Techniques, e.g. projection mapping, VJ. */
      tags: z.array(z.string()).default([]),
      /** Software and gear, e.g. QLab, MadMapper. */
      tools: z.array(z.string()).default([]),
      credits: z.array(z.string()).default([]),
      link: z.url().optional(),
      cover: image().optional(),
    }),
});

const org = z.object({ name: z.string(), url: z.url().optional() });

// Single pages; the id is the path (e.g. "about", "cv"). "home" feeds the landing page.
const pages = defineCollection({
  loader: glob({ base: './content/pages', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      /** Full <title> override (otherwise "<title> · Lennart Klein"). */
      seoTitle: z.string().optional(),
      description: z.string().optional(),
      date: z.coerce.date().optional(),
      portrait: image().optional(),
      /** Home page: topics shown under the intro as "Research interests". */
      interests: z.array(z.string()).default([]),
      /** schema.org Person data, emitted as JSON-LD on the home page. */
      person: z
        .object({
          jobTitle: z.string().optional(),
          worksFor: z.array(org).default([]),
          affiliation: z.array(org).default([]),
          alumniOf: z.array(org).default([]),
          knowsAbout: z.array(z.string()).default([]),
        })
        .optional(),
    }),
});

export const collections = { writing, projects, art, pages };
