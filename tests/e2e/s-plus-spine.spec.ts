// Experience-spine stage checks removed: that homepage surface no longer exists.
import { expect, test } from "@playwright/test";

// Current home anchors: the hero heading and the lead logbook entry heading.
const EN_ANCHORS = ["#hero-title", "#product-house-title"];
const VI_ANCHORS = EN_ANCHORS;

test("key homepage headings bind to real ids in both locales", async ({
  page,
}) => {
  for (const [path, anchors] of [
    ["/en/", EN_ANCHORS],
    ["/vi/", VI_ANCHORS],
  ] as const) {
    await page.goto(path);
    for (const anchor of anchors) {
      await expect(page.locator(anchor)).toHaveCount(1);
      await expect(page.locator(anchor)).toBeVisible();
    }
  }
});

test("homepage headings are reachable in document order", async ({ page }) => {
  await page.goto("/en/");
  const positions = await page.evaluate((selectors) => {
    return selectors.map((selector) => {
      const element = document.querySelector(selector);
      return element ? element.getBoundingClientRect().top : null;
    });
  }, EN_ANCHORS);
  expect(positions.every((top) => typeof top === "number")).toBe(true);
  const sorted = [...(positions as number[])].sort((a, b) => a - b);
  expect(positions).toEqual(sorted);
});

test("320px homepage keeps no horizontal overflow", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/en/");
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("reduced motion keeps the homepage complete", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/en/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
  await expect(page.locator("#hero-title")).toBeVisible();
  for (const anchor of EN_ANCHORS) {
    await expect(page.locator(anchor)).toHaveCount(1);
  }
  await context.close();
});
