import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

/** Newest post: the first entry on the writing page. */
async function newestPost(page: Page) {
  await page.goto('/writing/');
  const hrefs = await page
    .locator('main a[href^="/writing/"]')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href')!));
  return hrefs.find((href) => /^\/writing\/[^/#]+\/?$/.test(href)) ?? 'no post on /writing/';
}

/** A project page, from the sitemap: /projects/ links to the projects themselves. */
async function anyProject(page: Page) {
  const sitemap = await (await page.request.get('/sitemap-0.xml')).text();
  return sitemap.match(/\/projects\/[^/<]+\//)?.[0] ?? 'no project in the sitemap';
}

const pages: { name: string; path: string | ((page: Page) => Promise<string>); status?: number }[] =
  [
    { name: 'home', path: '/' },
    { name: 'projects', path: '/projects/' },
    { name: 'project', path: anyProject },
    { name: 'writing', path: '/writing/' },
    { name: 'newest post', path: newestPost },
    { name: 'research', path: '/research/' },
    { name: 'CV', path: '/cv/' },
    { name: 'art', path: '/art/' },
    { name: 'stack', path: '/stack/' },
    { name: '404', path: '/no-such-page/', status: 404 },
  ];

for (const { name, path, status = 200 } of pages) {
  test(name, async ({ page }) => {
    const url = typeof path === 'string' ? path : await path(page);

    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      // The browser logs the 404 page's own status as an error.
      const own = status === 404 && message.location().url.endsWith(url);
      if (message.type() === 'error' && !own) errors.push(message.text());
    });

    const response = await page.goto(url);
    expect(response?.status()).toBe(status);
    await expect(page.locator('h1').first()).toBeVisible();

    // Load lazy images too, then list the ones that failed.
    const broken = await page.locator('img').evaluateAll((images) =>
      Promise.all(
        (images as HTMLImageElement[]).map(async (img) => {
          img.loading = 'eager';
          await img.decode().catch(() => {});
          return img.naturalWidth > 0 ? null : img.currentSrc || img.src;
        }),
      ).then((sources) => sources.filter((source) => source !== null)),
    );
    expect(broken, 'broken images').toEqual([]);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow, 'sideways scrolling (px)').toBeLessThanOrEqual(0);
    expect(errors, 'console errors').toEqual([]);

    // Contrast is a design decision: --color-faint is lighter than the guideline on purpose.
    const { violations } = await new AxeBuilder({ page }).disableRules('color-contrast').analyze();
    const problems = violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(', ')}`);
    expect(problems, 'accessibility').toEqual([]);
  });
}

test('llms.txt lists pages that exist', async ({ request }) => {
  const index = await (await request.get('/llms.txt')).text();
  const paths = [...index.matchAll(/\]\(https?:\/\/[^/]+(\/[^)]*)\)/g)].map((m) => m[1]);
  expect(paths.filter((path) => path.endsWith('.md')).length).toBeGreaterThan(2);
  for (const path of paths) expect((await request.get(path)).status(), path).toBe(200);
});

test('a post can be shared: link, link to Markdown, Markdown', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.clock.install(); // to skip the two seconds that "Copied" stays
  const path = await newestPost(page);
  await page.goto(path);
  const copy = async (name: string) => {
    await page.getByRole('button', { name: 'Share' }).click();
    await page.getByRole('button', { name, exact: true }).click();
    await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
    await page.clock.fastForward(2000);
    await expect(page.locator('#share-menu')).toBeHidden();
    await expect(page.getByRole('button', { name: 'Share' })).toBeVisible();
    return page.evaluate(() => navigator.clipboard.readText());
  };
  const site = 'https://www.kleinbutsignificant.com';
  const markdown = `${path.replace(/\/$/, '')}.md`;
  expect(await copy('Copy link')).toBe(site + path);
  expect(await copy('Copy link to Markdown')).toBe(site + markdown);
  const copied = await copy('Copy as Markdown');
  const file = await page.request.get(markdown);
  expect(copied).toBe(await file.text());
  expect(copied).toMatch(/^# /);
});

test('slide deck loads on click', async ({ page }) => {
  await page.goto('/writing/ggplot2-deconstructed/');
  await expect(page.locator('iframe')).toHaveCount(0);
  await page.locator('a.deck').click();
  const slides = page.frameLocator('iframe.deck-frame');
  await expect(slides.locator('section.present h2')).toHaveText('1. Read the data');
  await expect(page.locator('iframe.deck-frame')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(slides.locator('section.present h2')).toHaveText('2. Clean');
});

test('light/dark switch', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  const background = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  const saved = () => page.evaluate(() => localStorage.getItem('theme'));
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Dark mode' });
  const light = await background();

  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  expect(await background()).not.toBe(light);
  await page.goto('/projects/');
  await expect(button).toHaveAttribute('aria-pressed', 'true');

  // Back to the system's mode: follows the system again.
  await button.click();
  await expect(button).toHaveAttribute('aria-pressed', 'false');
  expect(await background()).toBe(light);
  expect(await saved()).toBeNull();
  await page.emulateMedia({ colorScheme: 'dark' });
  await expect(button).toHaveAttribute('aria-pressed', 'true');
});
