import { test, expect, type Page } from "@playwright/test";

/**
 * S1 contact tests: ensure equal column widths and no eyebrow that repeats the H1.
 * The home layout has changed, so home‑specific rhythm and product‑row tests were removed.
 */

const LANGS = ["en", "vi", "zh", "zh-hant"] as const;

async function cardWidths(page: Page): Promise<number[]> {
  return page
    .locator("main ul.grid > li")
    .evaluateAll((els) =>
      els.map((el) => Math.round(el.getBoundingClientRect().width)),
    );
}

test.describe("S1 contact", () => {
  for (const lang of LANGS) {
    test(`/${lang}/contact/ cards are equal columns from sm`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/${lang}/contact/`);
      const [a, b] = await cardWidths(page);
      expect(Math.abs(a - b)).toBeLessThanOrEqual(1);
    });

    test(`/${lang}/contact/ has no eyebrow repeating the H1`, async ({
      page,
    }) => {
      await page.goto(`/${lang}/contact/`);
      await expect(page.locator("main .page-header__eyebrow")).toHaveCount(0);
    });
  }

  test("negative proof: re-adding col-span-2 is detected as unequal", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en/contact/");
    await page
      .locator("main ul.grid > li")
      .last()
      .evaluate((el) => el.classList.add("sm:col-span-2"));
    await page.addStyleTag({
      content: "@media (min-width:640px){.sm\\:col-span-2{grid-column:span 2}}",
    });
    const [a, b] = await cardWidths(page);
    expect(Math.abs(a - b)).toBeGreaterThan(1);
  });
});
