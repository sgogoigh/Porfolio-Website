import React from 'react'
import { ArrowUpRight } from 'lucide-react'
import { constellation } from '@/lib/constellation'
import { deepLinks, deepLinkHref, type DeepLinkKey } from '@/lib/data'
import { ossChipLabel } from '@/lib/oss'
import { cn } from '@/lib/utils'

function Chip({ to, label, className }: { to: DeepLinkKey; label: string; className?: string }) {
  const { site } = deepLinks[to]
  // Open source gets the Abyss's jelly pink so it reads apart from "All projects".
  const color = to === 'openSource' ? '#FF4FA3' : constellation[site].color
  return (
    <a
      href={deepLinkHref(to)}
      data-portal={site}
      data-chip={to}
      className={cn(
        'inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/15 px-3 text-xs font-medium font-headline text-muted-foreground transition-colors duration-200',
        'hover:border-[var(--c)] hover:text-[var(--c)] focus-visible:border-[var(--c)] focus-visible:text-[var(--c)]',
        className
      )}
      style={{ '--c': color } as React.CSSProperties}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} aria-hidden />
      {label}
      <ArrowUpRight className="h-3 w-3" aria-hidden />
    </a>
  )
}

/**
 * "All projects" / "Papers & experiments" (follows the active tab) and
 * "Open source · N merged" (docs/site-ecosystem/01 §② ③).
 */
export default function ProjectLinks({
  category,
  ossMerged,
  className,
}: {
  category: 'AI/ML' | 'Research'
  ossMerged?: number | null
  className?: string
}) {
  const primary: DeepLinkKey = category === 'Research' ? 'projectsResearch' : 'projectsAiMl'
  return (
    <div className={cn('items-center justify-center gap-2', className)}>
      <Chip to={primary} label={deepLinks[primary].label} />
      <Chip to="openSource" label={ossChipLabel(ossMerged)} />
    </div>
  )
}
