import { describe, expect, it } from 'vitest';
import { portalDestination, withVia, withoutVia, type AnchorLike, type ClickLike } from '../portal';

const click = (over: Partial<ClickLike> = {}): ClickLike => ({
  button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false, defaultPrevented: false, ...over,
});
const anchor = (portal?: string, attrs: Record<string, string> = {}, target = ''): AnchorLike => ({
  target,
  href: 'https://projects.sunnygogoi.in/',
  dataset: { portal },
  hasAttribute: (n) => n in attrs,
});

describe('portalDestination', () => {
  it('plays for a plain left click on a portal link', () => {
    expect(portalDestination(click(), anchor('projects'), false)).toBe('projects');
  });

  it.each([
    ['meta', { metaKey: true }],
    ['ctrl', { ctrlKey: true }],
    ['shift', { shiftKey: true }],
    ['alt', { altKey: true }],
    ['middle button', { button: 1 }],
    ['already handled', { defaultPrevented: true }],
  ])('skips %s clicks so new-tab gestures keep working', (_, over) => {
    expect(portalDestination(click(over), anchor('projects'), false)).toBeNull();
  });

  it('skips under reduced motion, for target=_blank, downloads and unknown sites', () => {
    expect(portalDestination(click(), anchor('projects'), true)).toBeNull();
    expect(portalDestination(click(), anchor('projects', {}, '_blank'), false)).toBeNull();
    expect(portalDestination(click(), anchor('projects', { download: '' }), false)).toBeNull();
    expect(portalDestination(click(), anchor('somewhere'), false)).toBeNull();
    expect(portalDestination(click(), anchor(undefined), false)).toBeNull();
  });
});

describe('via parameter', () => {
  it('adds via and keeps path and hash', () => {
    expect(withVia('https://cv.sunnygogoi.in/#timeline', 'portfolio')).toBe('https://cv.sunnygogoi.in/?via=portfolio#timeline');
    expect(withVia('https://projects.sunnygogoi.in/p/x?tab=oss', 'cv')).toBe('https://projects.sunnygogoi.in/p/x?tab=oss&via=cv');
  });

  it('removes via on arrival and reports when there was none', () => {
    expect(withoutVia('https://cv.sunnygogoi.in/?via=portfolio#timeline')).toBe('/#timeline');
    expect(withoutVia('https://x.in/p?tab=oss&via=cv')).toBe('/p?tab=oss');
    expect(withoutVia('https://x.in/p?tab=oss')).toBeNull();
  });
});
