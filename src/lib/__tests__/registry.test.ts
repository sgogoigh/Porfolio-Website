import { describe, expect, it } from 'vitest';
import { ANCHORS, deepPath, isKnownPath, PAPER_SLUGS, POST_SLUGS, PROJECT_SLUGS } from '../registry';

describe('registry', () => {
  it('has unique, url-safe slugs', () => {
    for (const list of [PROJECT_SLUGS, PAPER_SLUGS, POST_SLUGS]) {
      expect(new Set(list).size).toBe(list.length);
      for (const s of list) expect(s).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('lists the portfolio deep-link targets from spec 01', () => {
    expect(ANCHORS.cv).toEqual(expect.arrayContaining(['summary', 'timeline', 'credentials']));
    expect(isKnownPath('projects', '/reef')).toBe(true);
    expect(isKnownPath('research', '/papers')).toBe(true);
  });

  it('accepts known paths and rejects unknown ones', () => {
    expect(isKnownPath('cv', '/')).toBe(true);
    expect(isKnownPath('cv', '/#timeline')).toBe(true);
    expect(isKnownPath('cv', '/#nope')).toBe(false);
    expect(isKnownPath('projects', deepPath.project('graph-rag' as never))).toBe(false);
    expect(isKnownPath('projects', deepPath.project('workflow-graph-rag'))).toBe(true);
    expect(isKnownPath('research', deepPath.paper('ijsr-2021'))).toBe(true);
    expect(isKnownPath('blog', deepPath.post('thirty-frames'))).toBe(true);
    expect(isKnownPath('blog', '/p/acmone')).toBe(false);
    expect(isKnownPath('projects', '/papers/ijsr-2021')).toBe(false);
    expect(isKnownPath('cv', deepPath.anchor('cv', 'publications'))).toBe(true);
    expect(isKnownPath('projects', '/reef/')).toBe(true);
  });
});
