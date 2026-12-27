import React from 'react'
import { ecosystem } from '@/lib/data'
import { cn } from '@/lib/utils'

/**
 * The four other sites as plain text links led by their colour dot. Used in the
 * footer and the mobile Sheet: a no-JavaScript route to every site, and the
 * always-available path to the Blog, which has no section of its own here.
 */
export default function ElsewhereLinks({
  className,
  linkClassName,
  onNavigate,
}: {
  className?: string
  linkClassName?: string
  onNavigate?: () => void
}) {
  return (
    <ul className={cn('flex', className)}>
      {ecosystem.map((s) => (
        <li key={s.id}>
          <a
            href={s.url}
            data-portal={s.id}
            onClick={onNavigate}
            className={cn('inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-[var(--c)]', linkClassName)}
            style={{ '--c': s.color } as React.CSSProperties}
          >
            <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden />
            {s.label}
          </a>
        </li>
      ))}
    </ul>
  )
}
