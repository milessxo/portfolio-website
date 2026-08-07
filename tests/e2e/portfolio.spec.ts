import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
async function dismissOpening(page: import("@playwright/test").Page) {
  const skipLoading = page.getByRole("button", { name: /Skip loading/i });
  const enter = page.getByRole("button", { name: "Enter portfolio" });
  if (await skipLoading.isVisible().catch(() => false)) {
    await skipLoading.click();
    await expect(page.getByRole("button", { name: "Enter portfolio" })).toBeVisible();
    await page.getByRole("button", { name: "Enter portfolio" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
  } else if (await enter.isVisible().catch(() => false)) {
    await enter.click();
    await expect(page.getByRole("dialog")).toBeHidden();
  }
}
test("homepage exposes key portfolio content without a navbar", async ({ page }) => {
  await page.goto("/");
  await dismissOpening(page);
  await expect(page.locator(".site-header")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Aw Sheng You/i })).toBeVisible();
  await page.getByRole("link", { name: /View selected work/i }).click();
  await expect(page.getByRole("heading", { name: "Projects with purpose." })).toBeVisible();
});
test("one wheel gesture hands the intro to native story scroll", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: /Skip loading/i })).toBeVisible();
  await page.getByRole("button", { name: /Skip loading/i }).click();
  await expect(page.getByRole("heading", { name: "Thoughtful ideas, made tangible." })).toBeVisible();
  await page.mouse.wheel(0, 700);
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  const progress = await page.locator("[data-story-experience]").getAttribute("data-story-progress");
  expect(Number(progress)).toBeGreaterThan(0);
  expect(Number(progress)).toBeLessThan(0.2);
});
test("project case study has five required sections", async ({ page }) => { await page.goto("/projects/discord-bot"); for (const title of ["Overview", "Key Features", "My Role", "Technologies", "Outcome"]) await expect(page.getByRole("heading", { name: title })).toBeVisible(); });
test("opening can be dismissed and homepage has no serious accessibility violations", async ({ page }) => { await page.goto("/"); await dismissOpening(page); const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa"]).analyze(); expect(results.violations).toEqual([]); });
