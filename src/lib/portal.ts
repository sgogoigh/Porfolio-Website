// Pure helpers for the cross-site portal transition (spec 00 §4).
import { isSiteId, type SiteId } from './constellation';

export const PORTAL_TOTAL_MS = 650;
export const PORTAL_NAVIGATE_AT_MS = 520;

export interface ClickLike {
  button: number;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
  defaultPrevented: boolean;
}

export interface AnchorLike {
  target: string;
  href: string;
  dataset: { portal?: string };
  hasAttribute(name: string): boolean;
}

/** Returns the destination site when the click should play the portal, otherwise null. */
export function portalDestination(e: ClickLike, a: AnchorLike, reduced: boolean): SiteId | null {
  if (reduced || e.defaultPrevented) return null;
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
  if (a.target && a.target !== '_self') return null;
  if (a.hasAttribute('download')) return null;
  const dest = a.dataset.portal;
  return isSiteId(dest) ? dest : null;
}

/** Adds ?via=<from> so the destination knows to play the arrival iris. Keeps any #hash. */
export function withVia(href: string, from: SiteId): string {
  const url = new URL(href);
  url.searchParams.set('via', from);
  return url.toString();
}

/** Removes ?via= from a URL (arrival clean-up). Returns null when there was nothing to remove. */
export function withoutVia(href: string): string | null {
  const url = new URL(href);
  if (!url.searchParams.has('via')) return null;
  url.searchParams.delete('via');
  return url.pathname + (url.search === '?' ? '' : url.search) + url.hash;
}
