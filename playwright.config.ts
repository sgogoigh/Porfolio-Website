import { defineConfig, devices } from '@playwright/test';

const PORT = Number(process.env.PORT ?? 9002);
// Locally, drive the installed Google Chrome so no browser download is needed.
// CI installs Playwright's own Chromium instead.
const channel = process.env.CI ? undefined : 'chrome';

export default defineConfig({
  testDir: './e2e',
  // The home page carries particles and a large hero; give slow machines room.
  timeout: 60_000,
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : [['list']],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    // Tests must never reach the live sites. page.route stubs them, but Chrome's own
    // speculation-rules prefetch bypasses page.route, so the domain is also made
    // unresolvable for the test browser (routes intercept before DNS, so stubs still work).
    launchOptions: { args: ['--host-resolver-rules=MAP sunnygogoi.in ~NOTFOUND, MAP *.sunnygogoi.in ~NOTFOUND'] },
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel, viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'], channel } },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    port: PORT,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
});
