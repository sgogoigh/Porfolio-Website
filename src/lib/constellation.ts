// src/lib/constellation.ts: identical in all five repos (Portfolio, CV, Projects, Blog, Research).
// Edit it in one repo, then copy it to the other four. A unit test in each repo pins these values.
export type SiteId = 'portfolio' | 'cv' | 'projects' | 'blog' | 'research';

export interface SiteInfo {
  label: string;
  codename: string;
  /** Absolute URL, no trailing slash. */
  url: string;
  /** Signature colour: the switcher dot and the portal ring. */
  color: string;
  /** Background colour: what the portal floods the screen with. */
  ground: string;
  /** Wordmark colour drawn on top of `ground` during the portal. */
  ink: string;
}

const strip = (u: string) => u.replace(/\/+$/, '');

export const DOMAIN = 'sunnygogoi.in';

export const constellation: Record<SiteId, SiteInfo> = {
  portfolio: { label: 'Portfolio', codename: 'Neon Hub',    url: strip(process.env.NEXT_PUBLIC_URL_PORTFOLIO ?? `https://${DOMAIN}`),          color: '#00FFFF', ground: '#121212', ink: '#E6FFFF' },
  cv:        { label: 'CV',        codename: 'Daybreak',    url: strip(process.env.NEXT_PUBLIC_URL_CV        ?? `https://cv.${DOMAIN}`),       color: '#FFC857', ground: '#140F2E', ink: '#FFF6E5' },
  projects:  { label: 'Projects',  codename: 'Abyss',       url: strip(process.env.NEXT_PUBLIC_URL_PROJECTS  ?? `https://projects.${DOMAIN}`), color: '#C6FF3D', ground: '#020814', ink: '#E8F1FF' },
  blog:      { label: 'Blog',      codename: 'Riso Press',  url: strip(process.env.NEXT_PUBLIC_URL_BLOG      ?? `https://blog.${DOMAIN}`),     color: '#FF48B0', ground: '#F3EEE3', ink: '#1A1A2E' },
  research:  { label: 'Research',  codename: 'Observatory', url: strip(process.env.NEXT_PUBLIC_URL_RESEARCH  ?? `https://research.${DOMAIN}`), color: '#F2C14E', ground: '#05061A', ink: '#F4ECD8' },
};

/** Fixed order. The switcher dots never reorder, so they work as a mental map. */
export const SITE_ORDER: readonly SiteId[] = ['portfolio', 'cv', 'projects', 'blog', 'research'];

export function isSiteId(value: unknown): value is SiteId {
  return typeof value === 'string' && (SITE_ORDER as readonly string[]).includes(value);
}

/** Absolute URL on another site. `path` may include a hash, e.g. '/#timeline'. */
export function siteHref(site: SiteId, path = '/'): string {
  const p = path.startsWith('/') ? path : `/${path}`;
  return `${constellation[site].url}${p === '/' ? '' : p}` || constellation[site].url;
}
