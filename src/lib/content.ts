import fs from 'node:fs';
import path from 'node:path';
import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { getImage } from 'astro:assets';
import type { ImageMetadata } from 'astro';
import { SITE } from '../consts';

/**
 * Absolute URL of a share (Open Graph) image rendered from a content image, as JPG.
 * Undefined for SVGs: Astro passes them through, and most link previews don't show SVG.
 */
export async function shareImageUrl(
  src: ImageMetadata,
  site: URL | undefined,
  size: { width: number; height?: number },
) {
  if (src.format === 'svg') return undefined;
  const img = await getImage({ src, ...size, fit: 'cover', format: 'jpg' });
  return new URL(img.src, site).href;
}

/** The site-wide default share image: the headshot from content/pages/home.md, 600×600. */
export async function portraitShareUrl(site: URL | undefined) {
  const home = await getEntry('pages', 'home');
  return home?.data.portrait
    ? shareImageUrl(home.data.portrait, site, { width: 600, height: 600 })
    : undefined;
}

/** Drafts are visible in `pnpm dev`, hidden in production builds and in `pnpm dev:public` (DRAFTS=hide). */
export const hideDrafts = import.meta.env.PROD || process.env.DRAFTS === 'hide';
const visible = (draft: boolean) => !(hideDrafts && draft);

export async function getWriting() {
  const posts = await getCollection('writing', ({ data }) => visible(data.draft));
  return posts.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getProjects() {
  const items = await getCollection('projects', ({ data }) => visible(data.draft));
  return items.sort(
    (a, b) => a.data.order - b.data.order || a.data.title.localeCompare(b.data.title),
  );
}

export async function getArt() {
  const items = await getCollection('art');
  return items.sort((a, b) => a.data.order - b.data.order);
}

/** GitHub file URL for an entry (used by the footer "Source" link); prefers the .qmd/.Rmd source next to the .md. */
export function sourceUrl(entry: { filePath?: string }) {
  if (!entry.filePath) return undefined;
  const rel = path.relative('content', entry.filePath);
  const stem = entry.filePath.replace(/\.(md|mdx)$/, '');
  const source = ['.qmd', '.Rmd'].find((ext) => fs.existsSync(stem + ext));
  return `${SITE.sourceBase}/${source ? rel.replace(/\.(md|mdx)$/, source) : rel}`;
}

export function hasSource(entry: { filePath?: string }) {
  if (!entry.filePath) return undefined;
  const stem = entry.filePath.replace(/\.(md|mdx)$/, '');
  return ['.qmd', '.Rmd'].find((ext) => fs.existsSync(stem + ext));
}

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });

export const isoDate = (d: Date) => d.toISOString().slice(0, 10);

export type Post = CollectionEntry<'writing'>;
