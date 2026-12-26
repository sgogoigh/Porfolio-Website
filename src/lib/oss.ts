// Build-time read of the Projects site's open-source summary (docs/site-ecosystem/03 §11.4),
// for the "Open source · N merged" chip. Server-only: never fetched in the browser, so there
// is no second GitHub token and no layout shift. Any failure means "no number", never an error.
import { siteHref } from './constellation'

export interface OssSummary {
  merged: number
  open: number
  closed: number
  issues: number
  repos: number
  additions: number
  deletions: number
  latest: { repo: string; number: number; title: string; state: 'MERGED' | 'OPEN' | 'CLOSED'; date: string } | null
  updatedAt: string
}

export const OSS_SUMMARY_URL = siteHref('projects', '/api/oss/summary')
export const OSS_REVALIDATE_SECONDS = 86_400

const isCount = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0

/** Narrows unknown JSON to the summary contract; returns null when it does not match. */
export function parseOssSummary(json: unknown): OssSummary | null {
  if (!json || typeof json !== 'object') return null
  const o = json as Record<string, unknown>
  const counts = ['merged', 'open', 'closed', 'issues', 'repos', 'additions', 'deletions'] as const
  if (!counts.every((k) => isCount(o[k]))) return null
  if (typeof o.updatedAt !== 'string') return null
  return o as unknown as OssSummary
}

/** Fetches the summary with a short timeout. Returns null on any network, HTTP or shape failure. */
export async function getOssSummary(fetchImpl: typeof fetch = fetch): Promise<OssSummary | null> {
  try {
    const res = await fetchImpl(OSS_SUMMARY_URL, {
      next: { revalidate: OSS_REVALIDATE_SECONDS },
      signal: AbortSignal.timeout(4000),
      headers: { accept: 'application/json' },
    } as RequestInit)
    if (!res.ok) return null
    return parseOssSummary(await res.json())
  } catch {
    return null
  }
}

/** Chip label: the number only when there is something to count. */
export function ossChipLabel(merged: number | null | undefined): string {
  return merged && merged > 0 ? `Open source · ${merged} merged` : 'Open source'
}
