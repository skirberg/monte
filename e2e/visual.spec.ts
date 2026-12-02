// Screenshots of the pages where a layout change shows first: every kind of page frame (DESIGN.md, "One frame per
// kind of page"), at a phone and a desktop width. The clock is fixed, so the daily chart and the Shuffle deal the same
// round every run; what changes by itself (the board's grains, the chart's data) is hidden by e2e/screenshot.css.
import { expect, test } from "@playwright/test";

const PAGES: [string, string][] = [
  ["home", "/"],
  ["study", "/study/"],
  ["learn", "/learn/"],
  ["topic", "/learn/normal/"],
  ["lesson", "/learn/normal/the-bell/"],
  ["drill", "/practice/drill/"],
  ["solver", "/solve/normal/"],
  ["decide", "/decide/"],
  ["decision", "/decide/abtest/"],
  ["play", "/play/"],
  ["game", "/play/monty-hall/"],
  ["daily", "/daily/"],
  ["shuffle", "/shuffle/"],
  ["story", "/story/"],
  ["built", "/built/"],
  ["brand", "/brand/"],
  ["about", "/about/"],
  ["not-found", "/missing-page/"],
];

test.use({ reducedMotion: "reduce" });

for (const [name, path] of PAGES) {
  test(`${name} looks right`, async ({ page }, info) => {
    await page.clock.setFixedTime(new Date("2026-12-01T15:00:00Z"));
    await page.goto(path);
    await page.evaluate(() => document.fonts.ready);
    // The first two screens: where the frame, the title and the first block sit.
    const { width, height } = info.project.use.viewport!;
    const tall = await page.evaluate(() => document.documentElement.scrollHeight);
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true, clip: { x: 0, y: 0, width, height: Math.min(tall, height * 2) } });
  });
}
