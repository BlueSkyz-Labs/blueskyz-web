// C2 — Reduced-motion equivalence.
//
// The home masthead must be content-equivalent with and without motion: the
// headline, tagline and the logbook lead actions are present and usable, and
// nothing overflows sideways at 320px/390px. Emulation uses the real browser
// preference (no injected style tag), so this proves the shipped CSS block.
// The decorative horizon signature no longer exists on the home.
import { expect, test, type Page } from "@playwright/test";

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

for (const reducedMotion of ["reduce", "no-preference"] as const) {
  test.describe(`prefers-reduced-motion: ${reducedMotion}`, () => {
    test.use({ reducedMotion });

    test("masthead and logbook lead actions stay complete", async ({
      page,
    }) => {
      await page.goto("/en/");
      const h1 = page.locator("#hero-title");
      await expect(h1).toBeVisible();
      await expect(h1).toContainText(
        "BlueSkyz Labs makes software for everyday life.",
      );
      await expect(page.locator(".masthead .tagline")).toBeVisible();

      // The logbook lead entry carries one external product action and one
      // internal product-profile link; both stay present and named.
      const actions = page.locator(".logbook .entry--lead .actions a");
      await expect(actions).toHaveCount(2);
      const hrefs: (string | null)[] = [];
      for (let index = 0; index < 2; index += 1) {
        await expect(actions.nth(index)).toBeVisible();
        await expect(actions.nth(index)).not.toBeEmpty();
        hrefs.push(await actions.nth(index).getAttribute("href"));
      }
      expect(hrefs.some((href) => href?.startsWith("https://"))).toBe(true);
      expect(hrefs.some((href) => href?.startsWith("/"))).toBe(true);
    });

    test("no sideways scroll at 320px and 390px", async ({ page }) => {
      await page.goto("/en/");
      for (const width of [320, 390]) {
        await page.setViewportSize({ width, height: 800 });
        expect(await overflow(page), `${width}px overflow`).toBeLessThanOrEqual(
          1,
        );
      }
    });
  });
}

test("the masthead carries the same content with motion enabled", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/en/");
  await expect(page.locator("#hero-title")).toContainText(
    "BlueSkyz Labs makes software for everyday life.",
  );
  await expect(page.locator(".logbook .entry--lead .actions a")).toHaveCount(2);
});
