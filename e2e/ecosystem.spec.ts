// Browser checks for the portfolio's links to the four satellite sites
// (docs/site-ecosystem/01-portfolio-hub-integration.md §5 acceptance checklist).
import { expect, test, type Page } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { constellation, type SiteId } from '../src/lib/constellation'
import { isKnownPath } from '../src/lib/registry'

const satellites: SiteId[] = ['cv', 'projects', 'blog', 'research']

async function stubSatellites(page: Page) {
  // Chrome makes speculation-rules prefetches itself, so page.route never sees them,
  // and a click on a hovered portal link would reuse the real response. Drop the
  // rules here so the stubs below answer every navigation.
  await page.addInitScript(() => {
    new MutationObserver((records) => {
      for (const r of records)
        r.addedNodes.forEach((n) => {
          if (n instanceof HTMLScriptElement && n.type === 'speculationrules') n.remove();
        });
    }).observe(document, { childList: true, subtree: true });
  });
  for (const id of satellites) {
    await page.route(`${constellation[id].url}/**`, (r) =>
      r.fulfill({ contentType: 'text/html', body: `<title>${id}</title><h1>${id}</h1>` }),
    )
  }
}

/** Scrolls the snap container to a section the way the nav does. */
async function goToSection(page: Page, id: string) {
  await page.evaluate((sid) => {
    const c = document.getElementById('scroll-container')!
    const t = document.getElementById(sid)!
    c.style.scrollSnapType = 'none'
    c.scrollTop += t.getBoundingClientRect().top - c.getBoundingClientRect().top
  }, id)
  await page.waitForTimeout(400)
}

test.describe('desktop', () => {
  test.skip(({ isMobile }) => isMobile, 'desktop layout')

  test('Explore launcher: dots + label at lg, dots only from 880 px, absent below', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const trigger = page.getByTestId('explore-trigger')
    await expect(trigger).toBeVisible()
    await expect(trigger).toContainText('Explore')
    await page.setViewportSize({ width: 900, height: 800 })
    await expect(trigger).toBeVisible()
    await expect(trigger.getByText('Explore')).toBeHidden()
    // 768–879 px: the fixed-width nav fills the header, so there is no room.
    await page.setViewportSize({ width: 820, height: 800 })
    await expect(trigger).toBeHidden()
    await page.setViewportSize({ width: 700, height: 800 })
    await expect(trigger).toBeHidden()
  })

  for (const width of [1440, 1280, 1024, 900, 880]) {
    test(`nav stays centred and clear of the launcher at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 })
      await page.goto('/')
      const nav = await page.locator('header nav').first().boundingBox()
      const launcher = await page.getByTestId('explore-trigger').boundingBox()
      expect(nav && launcher).toBeTruthy()
      // Centring is unchanged by the launcher (it is absolutely positioned).
      expect(Math.abs(nav!.x + nav!.width / 2 - width / 2)).toBeLessThanOrEqual(12)
      // No overlap between the nav's last link and the launcher.
      const lastLink = await page.locator('header nav a').last().boundingBox()
      expect(lastLink!.x + lastLink!.width).toBeLessThanOrEqual(launcher!.x)
    })
  }

  test('launcher opens, lists the Constellation, closes on Escape with focus back', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const trigger = page.getByTestId('explore-trigger')
    await trigger.focus()
    await page.keyboard.press('Enter')
    const list = page.getByRole('list', { name: 'Other sites by Sunny Gogoi' })
    await expect(list.getByRole('link')).toHaveCount(4)
    for (const id of satellites) {
      await expect(list.locator(`a[data-portal="${id}"]`)).toHaveAttribute('href', constellation[id].url)
    }
    await page.keyboard.press('Escape')
    await expect(list).toBeHidden()
    await expect(trigger).toBeFocused()
  })

  test('section pills sit on the heading line and point at the CV anchors', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    const expected = { about: '/#summary', experience: '/#timeline', certifications: '/#credentials' }
    for (const [section, path] of Object.entries(expected)) {
      await goToSection(page, section)
      const pill = page.locator(`#${section} [data-section-link]`)
      await expect(pill).toHaveAttribute('href', `${constellation.cv.url}${path}`)
      const h2 = await page.locator(`#${section} h2`).boundingBox()
      const p = await pill.boundingBox()
      const mid = p!.y + p!.height / 2
      expect(mid).toBeGreaterThan(h2!.y)
      expect(mid).toBeLessThan(h2!.y + h2!.height)
    }
  })

  test('Projects chips follow the AI/ML ↔ Research tab', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.goto('/')
    await goToSection(page, 'projects')
    const section = page.locator('#projects')
    await expect(section.locator('a[data-chip="projectsAiMl"]:visible')).toHaveAttribute('href', constellation.projects.url)
    await expect(section.locator('a[data-chip="openSource"]:visible')).toHaveAttribute('href', `${constellation.projects.url}/reef`)
    await section.getByRole('button', { name: 'Research' }).click()
    await expect(section.locator('a[data-chip="projectsResearch"]:visible')).toHaveAttribute('href', `${constellation.research.url}/papers`)
    await expect(section.locator('a[data-chip="projectsAiMl"]:visible')).toHaveCount(0)
  })

  for (const [w, h] of [[1280, 720], [1366, 768], [1440, 900]]) {
    test(`no section scrolls internally at ${w}x${h}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: h })
      await page.goto('/')
      const overflowing = await page.evaluate(() =>
        Array.from(document.querySelectorAll('main > section > div')).filter((el) => el.scrollHeight > el.clientHeight + 1).map((el) => el.parentElement!.id),
      )
      expect(overflowing).toEqual([])
    })
  }

  test('footer Elsewhere lists the four sites', async ({ page }) => {
    await page.goto('/')
    const nav = page.locator('footer').getByRole('navigation', { name: 'Other sites by Sunny Gogoi' })
    await expect(nav.getByRole('link')).toHaveCount(4)
    await expect(nav.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', constellation.blog.url)
  })
})

test.describe('mobile', () => {
  test.skip(({ isMobile }) => !isMobile, 'mobile layout')

  test('menu sheet lists the six sections, then Elsewhere with four sites', async ({ page }) => {
    await page.goto('/')
    await expect(page.getByTestId('explore-trigger')).toBeHidden()
    await page.getByRole('button', { name: 'Open menu' }).click()
    const dialog = page.getByRole('dialog')
    await expect(dialog.getByText('Elsewhere')).toBeVisible()
    const elsewhere = dialog.getByRole('navigation', { name: 'Other sites by Sunny Gogoi' })
    await expect(elsewhere.getByRole('link')).toHaveCount(4)
    await expect(dialog.locator('a[href^="#"]')).toHaveCount(6)
  })

  test('no horizontal overflow at 360 px', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 780 })
    await page.goto('/')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })
})

test('portal: launcher link plays the iris, then lands on the CV with ?via=portfolio', async ({ page, isMobile }) => {
  test.skip(isMobile, 'launcher is desktop-only')
  await stubSatellites(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.getByTestId('explore-trigger').click()
  await page.locator('a[data-portal="cv"]').first().click()
  await page.waitForURL((u) => u.href.startsWith(constellation.cv.url) && u.searchParams.get('via') === 'portfolio')
})

test('portal is skipped under reduced motion', async ({ page, isMobile }) => {
  test.skip(isMobile, 'launcher is desktop-only')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await stubSatellites(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  await page.getByTestId('explore-trigger').click()
  await page.locator('a[data-portal="research"]').first().click()
  await page.waitForURL((u) => u.href.startsWith(constellation.research.url))
  expect(new URL(page.url()).searchParams.get('via')).toBeNull()
})

test('arriving from a satellite closes the iris and cleans the URL', async ({ page }) => {
  await page.goto('/?via=cv')
  await expect.poll(() => new URL(page.url()).searchParams.get('via')).toBeNull()
  // The CSS closes the cover after 900 ms on its own; the attribute itself waits for
  // hydration, which on this heavy page can take several seconds on a loaded machine.
  await expect(page.locator('html')).not.toHaveAttribute('data-arriving', /.+/, { timeout: 10_000 })
})

test('every link into a satellite targets a page or anchor in the registry', async ({ page }) => {
  await page.goto('/')
  const hrefs = await page.locator('a[href]').evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).href))
  const bad: string[] = []
  let count = 0
  for (const href of hrefs) {
    for (const id of satellites) {
      const base = constellation[id].url
      if (href === base || href.startsWith(`${base}/`)) {
        count++
        if (!isKnownPath(id, href.slice(base.length) || '/')) bad.push(href)
      }
    }
  }
  expect(count).toBeGreaterThanOrEqual(8)
  expect(bad).toEqual([])
})

test('new ecosystem links have no serious accessibility violations', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const results = await new AxeBuilder({ page })
    .include('footer')
    .include('[data-section-link]')
    .include('[data-chip]')
    .include('[data-testid="explore-trigger"]')
    .withTags(['wcag2a', 'wcag2aa'])
    .analyze()
  const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
  expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([])
})
