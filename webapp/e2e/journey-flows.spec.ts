import { test, expect, type Page } from "@playwright/test";
// @ts-ignore - axe-core ships its browser source string for injection
import { source as axeSource } from "axe-core";

// The standing journey-flow + accessibility rig (QA trial, Dec 23, 2026:
// flows PASS at head 059f475; the axe landmark set found there is cured in
// the layout — these tests hold both lines from here).

async function runAxe(page: Page) {
  await page.addScriptTag({ content: axeSource });
  return page.evaluate(async () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const results = await (window as any).axe.run();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return results.violations.map((v: any) => ({
      id: v.id as string,
      impact: (v.impact ?? "minor") as string,
      nodes: v.nodes.length as number,
    }));
  });
}

async function expectAxeClean(page: Page) {
  const violations = await runAxe(page);
  const failing = violations.filter(
    (v) =>
      v.impact === "critical" ||
      v.impact === "serious" ||
      v.id.startsWith("landmark-") ||
      v.id === "region",
  );
  expect(failing, JSON.stringify(violations, null, 2)).toEqual([]);
}

test("journey index -> FI2-M4 module -> answer feedback", async ({ page }) => {
  await page.goto("/journey");
  await expect(page.getByRole("heading", { name: /journeys/i }).first()).toBeVisible();
  // Enter through the index link itself — the click-through is part of the flow.
  await page.getByRole("link", { name: "Fire Inspector II — Module 4" }).click();
  await expect(page).toHaveURL(/\/journey\/fi2-m4$/);
  const buttons = page.locator("button[aria-pressed]");
  await expect(buttons.first()).toBeVisible();
  expect(await buttons.count()).toBeGreaterThan(50);
  await buttons.first().click();
  await expect(page.getByText(/correct|not quite|incorrect/i).first()).toBeVisible();
  await expectAxeClean(page);
});

test("pack lesson face loads with practice (FI1-M1-L01)", async ({ page }) => {
  await page.goto("/journey/pack/fi1-m1-l01");
  await expect(page).toHaveTitle(/prevention desk/i);
  expect(await page.locator("button[aria-pressed]").count()).toBeGreaterThan(50);
  await expectAxeClean(page);
});

test("journey index axe", async ({ page }) => {
  await page.goto("/journey");
  await expectAxeClean(page);
});

test("academies index loads + axe", async ({ page }) => {
  await page.goto("/academies");
  await expect(page.locator("main").first()).toBeVisible();
  await expectAxeClean(page);
});
