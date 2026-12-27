import React from 'react'
import { cn } from '@/lib/utils'
import type { EcosystemId } from '@/lib/data'

/**
 * A tiny orb drawn in each destination's world: Daybreak's sunrise, the Abyss's
 * glowing lure, Riso Press's misregistered ink dots, the Observatory's gold star.
 */
const ORBS: Record<EcosystemId, React.CSSProperties> = {
  cv: {
    background: 'radial-gradient(circle at 50% 70%, #FFC857 0 28%, #FF8A3D 42%, #E8577E 62%, #3B1E54 100%)',
  },
  projects: {
    background: 'radial-gradient(circle at 50% 42%, #C6FF3D 0 14%, rgb(198 255 61 / 0.35) 30%, #0A2C47 60%, #020814 100%)',
  },
  blog: {
    background:
      'radial-gradient(circle at 40% 44%, rgb(255 72 176 / 0.95) 0 30%, transparent 31%), radial-gradient(circle at 60% 56%, rgb(0 120 191 / 0.9) 0 30%, transparent 31%), #F3EEE3',
  },
  research: {
    background:
      'radial-gradient(circle at 50% 50%, #F4ECD8 0 6%, #F2C14E 12%, rgb(242 193 78 / 0.25) 26%, #05061A 58%)',
  },
}

export default function SiteOrb({ site, className }: { site: EcosystemId; className?: string }) {
  return (
    <span
      aria-hidden
      data-orb={site}
      className={cn('inline-block shrink-0 rounded-full ring-1 ring-white/15', className)}
      style={ORBS[site]}
    />
  )
}
