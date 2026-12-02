// What a visitor does, click by click, on the built site: each flow ends on what the visitor should see, and no page
// may log an error or throw on the way. Run at a phone and a desktop width (playwright.config.ts).
import { expect, test, type Page } from "@playwright/test";

/** Fails the test on any script error or console error, except the analytics scripts a local server does not have. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => {
    if (m.type() === "error" && !/_vercel|Failed to load resource/.test(m.text())) errors.push(m.text());
  });
  return errors;
}

test.use({ reducedMotion: "reduce" });

test.beforeEach(async ({ page }) => {
  await page.clock.setFixedTime(new Date("2026-12-01T15:00:00Z"));
});

test("the Shuffle deals, lifts and reveals the work", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/shuffle/");
  await page.getByRole("button", { name: "Shuffle", exact: true }).click();
  const lift = page.getByRole("button", { name: /^Lift the (left|middle|right) cup$/ });
  await expect(lift.first()).toBeVisible({ timeout: 20_000 });
  // Lift until the grain is found: at most three lifts, and after two misses the last cup lifts itself.
  for (let i = 0; i < 3 && (await lift.count()) > 0; i++) await lift.first().click();
  await expect(page.getByText(/Found the grain|Not quite\. Here is the work\./).first()).toBeVisible();
  await expect(page.getByRole("button", { name: /Share/ })).toBeVisible();
  expect(errors).toEqual([]);
});

test("the daily chart takes a drawn line and scores it", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/daily/");
  const show = page.getByRole("button", { name: "Show me" });
  await expect(show).toBeDisabled();
  // The hidden stretch is the sand rectangle on the chart: draw across it, left to right, past its end.
  const zone = (await page.locator("svg[role=group] rect").first().boundingBox())!;
  const x0 = zone.x + 4, y = zone.y + zone.height * 0.5, run = zone.width + 24;
  await page.mouse.move(x0, y);
  await page.mouse.down();
  for (let i = 1; i <= 24; i++) await page.mouse.move(x0 + (run * i) / 24, y - i * 2);
  await page.mouse.up();
  await expect(show).toBeEnabled();
  await show.click();
  await expect(page.getByText(/Next chart in/)).toBeVisible();
  expect(errors).toEqual([]);
});

test("a lesson answers back and moves on", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/learn/normal/the-bell/");
  await page.getByRole("button", { name: "A bell" }).click();
  await expect(page.getByText("Yes.", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: /Continue/ }).click();
  await expect(page.getByRole("button", { name: /Continue|Finish/ }).or(page.locator(".choice").nth(3))).toBeVisible();
  expect(errors).toEqual([]);
});

test("a drill link starts a timed set and checks an answer", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/practice/drill/?go=start");
  await expect(page.getByText("Question 1 of 10")).toBeVisible();
  await expect(page).toHaveURL(/\/practice\/drill\/$/);
  // Every drill question takes a typed answer: a number, or a word for the few that ask for one.
  await page.getByPlaceholder(/Your answer|Type a word/).fill("0.5");
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByRole("button", { name: /Next|See|Finish/ }).first()).toBeVisible();
  expect(errors).toEqual([]);
});

test("the drill is on the page before the app's scripts load", async ({ page }) => {
  // The page's own inline script still reveals the streamed page (React's Suspense swap); the app bundles never arrive.
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/practice/drill/");
  await expect(page.getByRole("heading", { name: "Start a drill" })).toBeVisible();
});

test("a solver explains bad input and answers good input", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/solve/normal/");
  const mean = page.getByLabel(/Mean/).first();
  // The solver's own message; Next.js keeps a second, empty alert for announcing page changes.
  const problem = page.locator('[role=alert][id^="sv-"]');
  await mean.fill("abc");
  await expect(problem).toBeVisible();
  await mean.fill("500");
  await expect(problem).toHaveCount(0);
  await expect(page.getByText("0.8413")).toBeVisible();
  expect(errors).toEqual([]);
});

test("Jump to finds a solver by the name people search and goes there", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/decide/");
  await page.getByRole("button", { name: /^Jump to/ }).click();
  // The menu loads on first open: type once its field is there.
  const field = page.getByRole("combobox");
  await expect(field).toBeVisible();
  await field.fill("normal distribution calculator");
  await expect(page.getByRole("option", { name: /Normal/ }).first()).toBeVisible();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/solve\/normal\/$/);
  expect(errors).toEqual([]);
});

test("Monty Hall plays a full game", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/play/monty-hall/");
  await page.getByRole("button", { name: /door 1/i }).first().click();
  await page.getByRole("button", { name: /^(Stay with|Switch to) door/ }).first().click();
  await expect(page.getByText(/the car\.|a goat\. The car was behind/)).toBeVisible();
  await page.getByRole("button", { name: /Run 1,000 more/ }).click();
  await expect(page.getByText(/Simulated games \(1,000 each way\)/)).toBeVisible();
  expect(errors).toEqual([]);
});

test("a decision's preset changes its answer", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/decide/abtest/");
  const pValue = page.getByText(/^p-value$/).first().locator("..");
  const before = await pValue.innerText();
  const email = page.getByRole("radio", { name: "An email subject line" });
  await email.click();
  await expect(email).toBeChecked();
  await expect.poll(() => pValue.innerText()).not.toBe(before);
  expect(errors).toEqual([]);
});

test("night mode switches the page and stays switched", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to dark mode" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.goto("/learn/");
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("the skip link moves focus to the page", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "keyboard flow");
  await page.goto("/learn/normal/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
});

test("an unknown address shows the way back", async ({ page }) => {
  await page.goto("/nowhere-at-all/");
  await expect(page.getByRole("link", { name: /Start studying/ }).first()).toBeVisible();
});

test("the flashcards' frame is on the page before the app's scripts load", async ({ page }) => {
  await page.route("**/_next/static/**/*.js", (route) => route.abort());
  await page.goto("/practice/cards/");
  await expect(page.getByRole("heading", { name: "Flashcards" })).toBeVisible();
  await expect(page.getByText("Shuffling")).toBeVisible();
});

test("flashcards deal a card, flip it and take an answer", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/practice/cards/");
  const card = page.locator("#fcard");
  await expect(card).toContainText("Tap to flip");
  await card.click();
  await expect(card).toContainText("Did you have it?");
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(card).toContainText("Tap to flip");
  expect(errors).toEqual([]);
});

test("the due link opens the cards on Due today", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/practice/cards/?go=due");
  await expect(page.getByLabel("Cards")).toHaveValue("due");
  await expect(page.getByRole("button", { name: "Practice terms" })).toBeVisible();
  expect(errors).toEqual([]);
});

test("Three questions marks a miss the way lessons do", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("/learn/start/");
  // Case 1 asks about one bottle: "One value" is right. Pick the trap instead.
  await page.getByRole("button", { name: "An average or total of many" }).click();
  await expect(page.getByRole("button", { name: /An average or total of many/ })).toHaveAttribute("data-state", "wrong");
  await expect(page.getByRole("button", { name: /^One value/ })).toHaveAttribute("data-state", "right");
  await expect(page.getByText("Not this one.")).toBeVisible();
  expect(errors).toEqual([]);
});
