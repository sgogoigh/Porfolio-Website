// @visual: screenshots of the new links for review (saved to docs/screenshots/).
import { test } from '@playwright/test'

const shot = (name: string) => `docs/screenshots/${name}.png`

test.describe('@visual', () => {
  test('desktop', async ({ page, isMobile }) => {
    test.skip(isMobile)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    for (const w of [1440, 1024]) {
      await page.setViewportSize({ width: w, height: 900 })
      await page.goto('/')
      await page.waitForTimeout(800)
      await page.screenshot({ path: shot(`header-${w}`), clip: { x: 0, y: 0, width: w, height: 140 } })
    }
    await page.setViewportSize({ width: 1440, height: 900 })
    await page.getByTestId('explore-trigger').click()
    await page.waitForTimeout(400)
    await page.screenshot({ path: shot('explore-open'), clip: { x: 840, y: 0, width: 600, height: 420 } })
    await page.keyboard.press('Escape')
    for (const id of ['about', 'experience', 'projects', 'certifications', 'connect']) {
      await page.evaluate((sid) => {
        const c = document.getElementById('scroll-container')!
        const t = document.getElementById(sid)!
        c.style.scrollSnapType = 'none'
        c.scrollTop += t.getBoundingClientRect().top - c.getBoundingClientRect().top
      }, id)
      await page.waitForTimeout(900)
      await page.screenshot({ path: shot(`section-${id}`) })
    }
  })

  test('mobile menu', async ({ page, isMobile }) => {
    test.skip(!isMobile)
    await page.goto('/')
    await page.getByRole('button', { name: 'Open menu' }).click()
    await page.waitForTimeout(600)
    await page.screenshot({ path: shot('mobile-menu') })
  })
})
