import { expect, test } from "@playwright/test";

/**
 * Home invariants that still apply to the current home: no unsupported
 * assurance claims in the home copy, no horizontal overflow at 320px, and
 * the masthead plus logbook render fully without JavaScript.
 */
// One House band negative checks removed: the band no longer exists.

const FORBIDDEN = [
  /certifi/i,
  /\bISO\b/,
  /\bSOC\b/,
  /bank-grade/i,
  /military-grade/i,
  /trust score/i,
  /maturity score/i,
];

test("home copy avoids unsupported assurance claims", async ({ page }) => {
  await page.goto("/en/");
  const text = await page.locator("main").innerText();
  for (const pattern of FORBIDDEN) {
    expect(text).not.toMatch(pattern);
  }
  expect(text).not.toMatch(/every product.*AI|all products.*AI/i);
});

test("320px keeps no horizontal overflow on the home", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/en/");
  await expect(page.locator("#hero-title")).toBeVisible();
  expect(
    await page.evaluate(
      () =>
        document.documentElement.scrollWidth >
        document.documentElement.clientWidth,
    ),
  ).toBe(false);
});

test("home renders its masthead and logbook without JavaScript", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en/");
  await expect(page.locator(".masthead")).toBeVisible();
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "BlueSkyz Labs makes software for everyday life.",
    }),
  ).toBeVisible();
  await expect(page.locator(".logbook")).toBeVisible();
  await expect(page.locator(".entry--lead")).toBeVisible();
  await expect(page.getByRole("link", { name: "Try YENLUME" })).toBeVisible();
  await context.close();
});
