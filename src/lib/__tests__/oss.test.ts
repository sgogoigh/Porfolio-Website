import { describe, expect, it, vi } from 'vitest'
import { getOssSummary, OSS_SUMMARY_URL, ossChipLabel, parseOssSummary } from '../oss'

const valid = {
  merged: 7, open: 3, closed: 1, issues: 4, repos: 5, additions: 1184, deletions: 312,
  latest: { repo: 'example-org/vision-lib', number: 1284, title: 'Fix', state: 'MERGED', date: '2026-11-14' },
  updatedAt: '2026-12-26T00:00:00Z',
}

describe('oss summary', () => {
  it('reads the Projects site endpoint on sunnygogoi.in', () => {
    expect(OSS_SUMMARY_URL).toBe('https://projects.sunnygogoi.in/api/oss/summary')
  })

  it('accepts the documented contract and rejects anything else', () => {
    expect(parseOssSummary(valid)).toEqual(valid)
    expect(parseOssSummary({ ...valid, latest: null })?.latest).toBeNull()
    expect(parseOssSummary({ ...valid, merged: -1 })).toBeNull()
    expect(parseOssSummary({ ...valid, merged: '7' })).toBeNull()
    expect(parseOssSummary({ ...valid, updatedAt: undefined })).toBeNull()
    expect(parseOssSummary(null)).toBeNull()
    expect(parseOssSummary('nope')).toBeNull()
  })

  it('fetches with daily revalidation and returns the summary', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true, json: async () => valid })
    await expect(getOssSummary(fetchImpl as unknown as typeof fetch)).resolves.toEqual(valid)
    const [url, init] = fetchImpl.mock.calls[0]
    expect(url).toBe(OSS_SUMMARY_URL)
    expect(init.next).toEqual({ revalidate: 86400 })
    expect(init.signal).toBeInstanceOf(AbortSignal)
  })

  it('never throws: HTTP errors, bad JSON and network failures all mean "no number"', async () => {
    const notOk = vi.fn().mockResolvedValue({ ok: false, json: async () => valid })
    const badJson = vi.fn().mockResolvedValue({ ok: true, json: async () => { throw new SyntaxError('x') } })
    const offline = vi.fn().mockRejectedValue(new TypeError('fetch failed'))
    for (const f of [notOk, badJson, offline]) {
      await expect(getOssSummary(f as unknown as typeof fetch)).resolves.toBeNull()
    }
  })

  it('labels the chip with a count only when something is merged', () => {
    expect(ossChipLabel(7)).toBe('Open source · 7 merged')
    expect(ossChipLabel(0)).toBe('Open source')
    expect(ossChipLabel(null)).toBe('Open source')
    expect(ossChipLabel(undefined)).toBe('Open source')
  })
})
