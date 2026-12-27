import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { constellation } from '@/lib/constellation'
import { deepLinks, deepLinkHref, type DeepLinkKey } from '@/lib/data'

/**
 * A small pill that sits beside a section heading and opens the fuller version of
 * that section on another site (docs/site-ecosystem/01 §④). The satellite colour
 * appears only as a dot, the hover border and the hover text, never as a fill.
 */
export default function SectionLink({ to }: { to: DeepLinkKey }) {
  const { site, label } = deepLinks[to]
  const color = constellation[site].color
  return (
    <a
      href={deepLinkHref(to)}
      data-portal={site}
      data-section-link={to}
      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-3 py-1 text-xs font-medium font-headline text-muted-foreground transition-colors duration-200 hover:border-[var(--c)] hover:text-[var(--c)] focus-visible:border-[var(--c)] focus-visible:text-[var(--c)]"
      style={{ '--c': color } as React.CSSProperties}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} aria-hidden />
      {label}
      <ArrowUpRight className="h-3 w-3" aria-hidden />
    </a>
  )
}
