// src/lib/registry.ts: identical in all four satellites. The cross-site link contract.
// Every deep link one site makes into another must point at an entry listed here, and each
// site's own content must match its list. Unit tests in every repo enforce both directions,
// so a renamed slug fails CI in the repo that renamed it and in every repo that links to it.
import type { SiteId } from './constellation';

/** Projects-Website: `/p/<slug>` specimen sheets. */
export const PROJECT_SLUGS = [
  'workflow-graph-rag',
  'chatterbot-ai',
  'federated-graphsage',
  'dreamers',
  'study-easy',
  'premier-league-prediction',
  'product-discovery-assistant',
  'satellite-fl',
  'ai-image-captioning',
  'defi-credit-scoring',
  'acmone',
  'medihelp',
] as const;

/** Research-Website: `/papers/<slug>` paper pages. */
export const PAPER_SLUGS = [
  'ijsr-2021',
  'defi-credit-scoring',
  'ai-image-captioning',
  'federated-graphsage',
  'satellite-fl',
  'workflow-graph-rag',
] as const;

/** Blog-Website: `/posts/<slug>` articles. */
export const POST_SLUGS = ['thirty-frames', 'token-budget', 'leading-150'] as const;

/** In-page anchors other sites link to. Each site must render an element with these ids. */
export const ANCHORS = {
  portfolio: ['home', 'about', 'experience', 'projects', 'certifications', 'connect'],
  cv: ['summary', 'timeline', 'skills', 'projects', 'education', 'credentials', 'publications', 'contact'],
  projects: ['featured', 'twilight', 'midnight', 'abyssal', 'reef'],
  blog: [],
  research: ['sky', 'catalogue'],
} as const satisfies Record<SiteId, readonly string[]>;

/** Top-level routes other sites link to (besides `/`). */
export const ROUTES = {
  portfolio: [],
  cv: ['/print'],
  projects: ['/reef', '/api/oss/summary'],
  blog: ['/issues', '/rss.xml'],
  research: ['/papers', '/cite'],
} as const satisfies Record<SiteId, readonly string[]>;

export type ProjectSlug = (typeof PROJECT_SLUGS)[number];
export type PaperSlug = (typeof PAPER_SLUGS)[number];
export type PostSlug = (typeof POST_SLUGS)[number];

/** Typed deep-link paths. Use with `siteHref(site, path)`. */
export const deepPath = {
  project: (slug: ProjectSlug) => `/p/${slug}`,
  paper: (slug: PaperSlug) => `/papers/${slug}`,
  post: (slug: PostSlug) => `/posts/${slug}`,
  anchor: <S extends SiteId>(site: S, id: (typeof ANCHORS)[S][number]) => `/#${id}`,
};

/** Validates any absolute or root-relative path on `site` against this registry. */
export function isKnownPath(site: SiteId, path: string): boolean {
  const [pathname, hash] = path.split('#');
  const p = pathname.replace(/\/+$/, '') || '/';
  if (p === '/') return !hash || (ANCHORS[site] as readonly string[]).includes(hash);
  if ((ROUTES[site] as readonly string[]).includes(p)) return !hash;
  const m = p.match(/^\/(p|papers|posts)\/([a-z0-9-]+)$/);
  if (!m) return false;
  if (m[1] === 'p') return site === 'projects' && (PROJECT_SLUGS as readonly string[]).includes(m[2]);
  if (m[1] === 'papers') return site === 'research' && (PAPER_SLUGS as readonly string[]).includes(m[2]);
  return site === 'blog' && (POST_SLUGS as readonly string[]).includes(m[2]);
}
