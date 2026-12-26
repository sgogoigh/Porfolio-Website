'use client';
// Cross-site "iris" transition (spec 00 §4). Leaving: a circle in the destination's colours
// opens from the click point, the codename fades in, then the browser navigates with ?via=.
// Arriving: the boot script has already covered the page; this closes the iris and cleans the URL.
import { useEffect, useRef, useState } from 'react';
import { constellation, type SiteId } from '@/lib/constellation';
import { isReducedMotion } from '@/lib/motion';
import { PORTAL_NAVIGATE_AT_MS, portalDestination, withVia, withoutVia } from '@/lib/portal';

interface Leaving {
  dest: SiteId;
  x: number;
  y: number;
}

export function Portal({ current }: { current: SiteId }) {
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  const [open, setOpen] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Arrival: close the iris that the boot script raised, and drop ?via= from the address bar.
  useEffect(() => {
    const clean = withoutVia(window.location.href);
    if (clean !== null) window.history.replaceState(window.history.state, '', clean);
    const root = document.documentElement;
    if (root.dataset.arriving) {
      root.dataset.arriving = 'closing';
      const t = setTimeout(() => delete root.dataset.arriving, 500);
      return () => clearTimeout(t);
    }
  }, []);

  // Leaving: intercept clicks on a[data-portal].
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest?.('a[data-portal]') as HTMLAnchorElement | null;
      if (!a) return;
      const dest = portalDestination(e, a, isReducedMotion());
      if (!dest) return;
      e.preventDefault();
      const href = withVia(a.href, current);
      setLeaving({ dest, x: e.clientX, y: e.clientY });
      requestAnimationFrame(() => requestAnimationFrame(() => setOpen(true)));
      clearTimeout(timer.current);
      timer.current = setTimeout(() => window.location.assign(href), PORTAL_NAVIGATE_AT_MS);
    };
    // Back/forward cache: reset the overlay if the user returns to this page.
    const onShow = (e: PageTransitionEvent) => {
      if (e.persisted) {
        setOpen(false);
        setLeaving(null);
      }
    };
    document.addEventListener('click', onClick);
    window.addEventListener('pageshow', onShow);
    return () => {
      document.removeEventListener('click', onClick);
      window.removeEventListener('pageshow', onShow);
      clearTimeout(timer.current);
    };
  }, [current]);

  const own = constellation[current];
  const dest = leaving ? constellation[leaving.dest] : null;

  return (
    <>
      {/* Arrival cover, in this site's own ground colour; shown by html[data-arriving]. */}
      <div className="portal-arrive" style={{ background: own.ground }} aria-hidden="true" />
      {dest && leaving && (
        <div
          className="portal-leave"
          data-open={open || undefined}
          data-testid="portal-overlay"
          style={
            {
              '--px': `${leaving.x}px`,
              '--py': `${leaving.y}px`,
              '--portal-ground': dest.ground,
              '--portal-ring': dest.color,
              '--portal-ink': dest.ink,
            } as React.CSSProperties
          }
          aria-hidden="true"
        >
          <span className="portal-leave__word">{dest.codename}</span>
        </div>
      )}
    </>
  );
}
