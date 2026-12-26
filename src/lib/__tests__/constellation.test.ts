import { describe, expect, it } from 'vitest';
import { constellation, DOMAIN, isSiteId, SITE_ORDER, siteHref } from '../constellation';

describe('constellation', () => {
  it('lists the five sites in the fixed switcher order', () => {
    expect(SITE_ORDER).toEqual(['portfolio', 'cv', 'projects', 'blog', 'research']);
    expect(Object.keys(constellation).sort()).toEqual([...SITE_ORDER].sort());
  });

  it('serves every site from sunnygogoi.in: apex for the hub, [page].sunnygogoi.in for satellites', () => {
    expect(DOMAIN).toBe('sunnygogoi.in');
    expect(constellation.portfolio.url).toBe('https://sunnygogoi.in');
    expect(constellation.cv.url).toBe('https://cv.sunnygogoi.in');
    expect(constellation.projects.url).toBe('https://projects.sunnygogoi.in');
    expect(constellation.blog.url).toBe('https://blog.sunnygogoi.in');
    expect(constellation.research.url).toBe('https://research.sunnygogoi.in');
  });

  it('pins the signature and ground colours from spec 00 §1.3', () => {
    expect(constellation.portfolio).toMatchObject({ codename: 'Neon Hub', color: '#00FFFF', ground: '#121212' });
    expect(constellation.cv).toMatchObject({ codename: 'Daybreak', color: '#FFC857', ground: '#140F2E' });
    expect(constellation.projects).toMatchObject({ codename: 'Abyss', color: '#C6FF3D', ground: '#020814' });
    expect(constellation.blog).toMatchObject({ codename: 'Riso Press', color: '#FF48B0', ground: '#F3EEE3' });
    expect(constellation.research).toMatchObject({ codename: 'Observatory', color: '#F2C14E', ground: '#05061A' });
  });

  it('has absolute URLs with no trailing slash', () => {
    for (const id of SITE_ORDER) {
      expect(constellation[id].url).toMatch(/^https?:\/\/[^/]+$/);
    }
  });

  it('builds deep links, keeping hashes', () => {
    expect(siteHref('cv')).toBe('https://cv.sunnygogoi.in');
    expect(siteHref('cv', '/#timeline')).toBe('https://cv.sunnygogoi.in/#timeline');
    expect(siteHref('projects', 'p/graph-rag')).toBe('https://projects.sunnygogoi.in/p/graph-rag');
  });

  it('recognises site ids', () => {
    expect(isSiteId('blog')).toBe(true);
    expect(isSiteId('BLOG')).toBe(false);
    expect(isSiteId(undefined)).toBe(false);
  });
});
