'use client'

import React, { useEffect, useRef, useState } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ecosystem } from '@/lib/data'
import { cn } from '@/lib/utils'
import SiteOrb from './site-orb'

const HOVER_OPEN_MS = 120
const HOVER_CLOSE_MS = 200

/**
 * "Explore" launcher in the header (docs/site-ecosystem/01 §①). Absolutely
 * positioned, so the centred nav does not move. Opens on hover after 120 ms, and
 * on click or Enter; Esc closes it and returns focus to the trigger (Radix).
 * Dots and label from lg; dots only from 880 px, where the fixed-width nav first
 * leaves room beside it; absent below that. Under md the mobile Sheet has its own
 * "Elsewhere" group, and the footer row links every site at all widths.
 */
export default function ExploreLauncher() {
  const [open, setOpen] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const listRef = useRef<HTMLUListElement>(null)

  useEffect(() => () => clearTimeout(timer.current), [])

  const hover = (next: boolean) => (e: React.PointerEvent) => {
    if (e.pointerType !== 'mouse') return
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setOpen(next), next ? HOVER_OPEN_MS : HOVER_CLOSE_MS)
  }

  // Arrow keys move between the four links, alongside Tab.
  const onListKeyDown = (e: React.KeyboardEvent<HTMLUListElement>) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp' && e.key !== 'Home' && e.key !== 'End') return
    const links = Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? [])
    if (!links.length) return
    e.preventDefault()
    const i = links.indexOf(document.activeElement as HTMLAnchorElement)
    const next =
      e.key === 'Home' ? 0 : e.key === 'End' ? links.length - 1
      : e.key === 'ArrowDown' ? (i + 1) % links.length : (i - 1 + links.length) % links.length
    links[next].focus()
  }

  return (
    <div
      className="absolute right-4 top-1/2 hidden -translate-y-1/2 launcher:block"
      onPointerEnter={hover(true)}
      onPointerLeave={hover(false)}
    >
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label="Explore: my other sites"
            data-testid="explore-trigger"
            className="inline-flex items-center gap-2 rounded-full border border-primary/70 bg-background px-3 py-1.5 text-sm font-medium font-headline text-foreground shadow-[0_0_18px_-4px_hsl(var(--primary)/0.7)] transition-colors hover:border-primary hover:text-primary"
          >
            <span className="flex items-center gap-1" aria-hidden>
              {ecosystem.map((s) => (
                <span key={s.id} className="h-[7px] w-[7px] rounded-full" style={{ background: s.color }} />
              ))}
            </span>
            <span className="hidden lg:inline">Explore</span>
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={12}
          onPointerEnter={hover(true)}
          onPointerLeave={hover(false)}
          className="w-80 rounded-2xl border-white/10 bg-background/95 p-3 backdrop-blur-lg"
        >
          <p className="px-2 pb-2 pt-1 font-code text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            The Constellation
          </p>
          <ul ref={listRef} onKeyDown={onListKeyDown} className="flex flex-col gap-1" aria-label="Other sites by Sunny Gogoi">
            {ecosystem.map((s) => (
              <li key={s.id}>
                <a
                  href={s.url}
                  data-portal={s.id}
                  className={cn(
                    'group flex items-center gap-3 rounded-xl px-2 py-2 outline-none transition-colors',
                    'hover:bg-white/5 focus-visible:bg-white/5 focus-visible:ring-1 focus-visible:ring-primary'
                  )}
                >
                  <SiteOrb site={s.id} className="h-8 w-8" />
                  <span className="flex min-w-0 flex-col">
                    <span className="text-sm font-medium font-headline text-foreground">
                      {s.label} <span className="text-muted-foreground">· {s.codename}</span>
                    </span>
                    <span className="truncate font-code text-xs text-muted-foreground">{s.url.replace(/^https?:\/\//, '')}</span>
                  </span>
                  <ArrowUpRight
                    className="ml-auto h-4 w-4 text-muted-foreground transition-colors group-hover:text-[var(--c)]"
                    style={{ '--c': s.color } as React.CSSProperties}
                    aria-hidden
                  />
                </a>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>
    </div>
  )
}
