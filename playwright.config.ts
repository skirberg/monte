// Playwright Test: click-through flows (e2e/flows.spec.ts) and screenshots of key pages (e2e/visual.spec.ts) against
// the built site, at a phone and a desktop width. Screenshots are compared against baselines made in the official
// Playwright image, the same one CI runs in (.github/workflows/ci.yml, job e2e), so they match pixel for pixel.
//   npm run build && npm run e2e
//   npm run e2e:update      redraw the baselines in the Playwright image (needs Docker)
import { defineConfig } from "@playwright/test";

const PORT = 4173;
const CI = !!process.env.CI;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: CI,
  retries: CI ? 1 : 0,
  reporter: CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: "on-first-retry",
    // A machine with its own Chromium (CHROME_PATH, as for qa and smoke) uses it; CI uses the image's.
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  expect: {
    toHaveScreenshot: {
      animations: "disabled",
      caret: "hide",
      // Anti-aliasing can move a handful of pixels between runs; anything a person would see moves far more.
      maxDiffPixelRatio: 0.002,
      stylePath: "./e2e/screenshot.css",
      pathTemplate: "{testDir}/__screenshots__/{projectName}/{arg}{ext}",
    },
  },
  projects: [
    { name: "phone", use: { browserName: "chromium", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
    { name: "desktop", use: { browserName: "chromium", viewport: { width: 1440, height: 900 } } },
  ],
  webServer: {
    command: "npx tsx scripts/serve.ts",
    url: `http://127.0.0.1:${PORT}/`,
    env: { PORT: String(PORT) },
    reuseExistingServer: !CI,
  },
});
