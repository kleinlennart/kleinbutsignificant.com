// Site-wide metadata (carried over from the v1 Hugo config.yaml).

export const SITE = {
  title: 'Lennart Klein',
  handle: '@kleinbutsignificant',
  description: 'Lennart Klein: data & AI, politics, and the occasional experiment.',
  author: 'Lennart Klein',
  repo: 'https://github.com/kleinlennart/kleinbutsignificant.com',
  /** GitHub file view for content files; the footer "Source" link points to the current page's file. */
  sourceBase: 'https://github.com/kleinlennart/kleinbutsignificant.com/blob/master/content',
};

export const NAV = [
  { href: '/projects/', label: 'Projects' },
  { href: '/research/', label: 'Research' },
  { href: '/cv/', label: 'CV' },
  { href: '/writing/', label: 'Writing' },
  { href: '/art/', label: 'Visuals' },
];

// Email, shown as the last icon after SOCIAL. Kept as [user, domain] without an "@" so scrapers
// scanning the repo don't match it; the page only ships an encoded form (see SocialIcons.astro).
export const EMAIL: [string, string] = ['lennart.klein', 'sciencespo.fr'];

// Shown as icons below the home intro, in this order.
// Icon paths: Simple Icons (CC0), 24×24 viewBox.
// Future candidates: ORCID, Bluesky.
export const SOCIAL = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/lennart-klein/',
    icon: 'M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z',
  },
  {
    label: 'GitHub',
    href: 'https://github.com/kleinlennart',
    icon: 'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  },
  {
    label: 'Google Scholar',
    href: 'https://scholar.google.com/citations?hl=en&user=vK0kK7UAAAAJ',
    icon: 'M5.242 13.769L0 9.5 12 0l12 9.5-5.242 4.269C17.548 11.249 14.978 9.5 12 9.5c-2.977 0-5.548 1.748-6.758 4.269zM12 10a7 7 0 1 0 0 14 7 7 0 0 0 0-14z',
  },
];

// Sections on /projects/, in this order. Each project picks one via `group:` in its frontmatter.
export const PROJECT_GROUPS = [
  'United Nations',
  "CRAF'd",
  'Social Change Lab',
  'Misc',
  'Fun',
] as const;

// Subsections within a group on /projects/, in this order (reports, `kind: report`, come last).
// Each card picks one via `type:` (default website). A group shows subheadings only when its
// projects span two or more subsections. `anchor` becomes the id `#<group>-<anchor>`.
export const PROJECT_TYPES = ['website', 'skill', 'package', 'data'] as const;
export const PROJECT_TYPE_LABELS: Record<
  (typeof PROJECT_TYPES)[number],
  { label: string; anchor: string }
> = {
  website: { label: 'Websites', anchor: 'websites' },
  skill: { label: 'Agent Skills', anchor: 'agent-skills' },
  package: { label: 'Packages & Plugins', anchor: 'packages' },
  data: { label: 'Data', anchor: 'data' },
};

// GitHub organisations linked at the end of each projects section.
export const PROJECT_GITHUB: Partial<Record<(typeof PROJECT_GROUPS)[number], string[]>> = {
  'United Nations': ['united-nations', 'UN-EOSG-Analytics'],
  "CRAF'd": ['UN-CRAFd'],
  'Social Change Lab': ['SocialChangeLab'],
  Fun: ['kleinlennart'], // last section, so this closes the page
};

// Shown in the footer.
export const STACK = [
  { label: 'Astro', href: 'https://astro.build' },
  { label: 'Quarto', href: 'https://quarto.org' },
  { label: 'Obsidian', href: 'https://obsidian.md' },
];
