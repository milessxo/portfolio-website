import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function dismissOpening(page: import("@playwright/test").Page) {
  const scrollCue = page.getByRole("button", { name: "Begin the portfolio story" });
  if (await scrollCue.waitFor({ state: "visible", timeout: 15000 }).then(() => true).catch(() => false)) {
    await scrollCue.click();
    await expect(page.getByRole("dialog")).toBeHidden();
  }
}
test("homepage exposes key portfolio content without a navbar", async ({ page }) => {
  await page.goto("/");
  await dismissOpening(page);
  await expect(page.locator(".site-header")).toHaveCount(0);
  await expect(page.locator(".scene-shell")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: /Aw Sheng You/i })).toBeVisible();
  await expect(page.getByText("Digital Designer & Developer", { exact: true })).toBeVisible();
  await expect(page.getByText("Designing and developing thoughtful digital experiences.", { exact: true })).toBeVisible();
  await expect(page.locator(".story-panel--home .hero-actions")).toHaveCount(0);
  const heroPosition = await page.locator(".story-stage .story-panel--home").evaluate(
    (element) => getComputedStyle(element).position,
  );
  expect(heroPosition).toBe("absolute");
});
test("one wheel gesture hands the intro to native story scroll", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".opening")).toBeVisible({ timeout: 15000 });
  await expect(page.getByRole("button", { name: /Skip loading/i })).toHaveCount(0);
  await expect(page.getByText("Welcome. This is where ideas take shape.")).toBeVisible({ timeout: 12000 });
  await expect(page.getByRole("button", { name: "Enter portfolio" })).toHaveCount(0);
  await expect(page.locator(".opening-object-scene")).toHaveCount(1);
  await expect(page.getByRole("button", { name: "Begin the portfolio story" })).toBeVisible({ timeout: 15000 });
  await page.mouse.wheel(0, 700);
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect.poll(async () => Number(await page.locator("[data-story-experience]").getAttribute("data-story-progress"))).toBeGreaterThan(0);
  await expect.poll(async () => Number(await page.locator("[data-story-experience]").getAttribute("data-story-progress"))).toBeLessThan(0.2);
});
test("project case study has five required sections", async ({ page }) => { await page.goto("/projects/discord-bot"); for (const title of ["Overview", "Key Features", "My Role", "Technologies", "Outcome"]) await expect(page.getByRole("heading", { name: title })).toBeVisible(); });
test("opening can be dismissed and homepage has no serious accessibility violations", async ({ page }) => { await page.goto("/"); await dismissOpening(page); const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze(); expect(results.violations).toEqual([]); });

test("floating ASY menu supports the required navigation interactions", async ({ page }) => {
  await page.goto("/");
  await dismissOpening(page);

  const trigger = page.getByRole("button", { name: "Open portfolio navigation" });
  await trigger.click();

  const dialog = page.getByRole("dialog", { name: "Navigate the story" });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("link", { name: "About" })).toBeVisible();

  await dialog.getByRole("button", { name: /Selected work/ }).click();
  await expect(dialog.getByRole("link", { name: "Multifunctional Discord Bot" })).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("draft projects are not publicly routable", async ({ page }) => {
  const response = await page.goto("/projects/study-buddy");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { name: "This page wandered off." })).toBeVisible();
});

test("case-study Back never leaves a direct visitor on a blank history page", async ({ page }) => {
  await page.goto("/projects/discord-bot");

  await page.getByRole("link", { name: "← Back" }).click();

  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.locator("[data-story-experience]")).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
});
