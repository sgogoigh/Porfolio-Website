import { describe, expect, it } from 'vitest'
import { deepLinkHref, deepLinks, ecosystem, sections } from '../data'
import { constellation } from '../constellation'
import { isKnownPath } from '../registry'

describe('portfolio ecosystem links', () => {
  it('keeps the six sections unchanged', () => {
    expect(sections.map((s) => s.id)).toEqual(['home', 'about', 'experience', 'projects', 'certifications', 'connect'])
  })

  it('lists the four satellites in fixed order, from constellation.ts', () => {
    expect(ecosystem.map((s) => s.id)).toEqual(['cv', 'projects', 'blog', 'research'])
    for (const s of ecosystem) expect(s.url).toBe(constellation[s.id].url)
  })

  it('every deep link targets a page or anchor the destination site guarantees', () => {
    for (const [key, link] of Object.entries(deepLinks)) {
      expect(isKnownPath(link.site, link.path), key).toBe(true)
    }
  })

  it('builds absolute [page].sunnygogoi.in URLs', () => {
    expect(deepLinkHref('about')).toBe('https://cv.sunnygogoi.in/#summary')
    expect(deepLinkHref('experience')).toBe('https://cv.sunnygogoi.in/#timeline')
    expect(deepLinkHref('certifications')).toBe('https://cv.sunnygogoi.in/#credentials')
    expect(deepLinkHref('projectsAiMl')).toBe('https://projects.sunnygogoi.in')
    expect(deepLinkHref('projectsResearch')).toBe('https://research.sunnygogoi.in/papers')
    expect(deepLinkHref('openSource')).toBe('https://projects.sunnygogoi.in/reef')
  })
})
