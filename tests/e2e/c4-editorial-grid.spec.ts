import { expect, test } from "@playwright/test";

/**
 * C4-A Task 2 — Editorial Grid System v3.
 *
 * The phone composition is authored as a single column so DOM reading order
 * never depends on visual placement. Measured on the home logbook
 * (`.logbook`) at the widths the plan names. The 1440 asymmetric-grid test
 * was removed together with the flagship theatre it measured.
 */
const ROUTES = ["/en/", "/vi/"] as const;
const SECTION = "main .logbook > .site-container";

const entryBoxes = (els: Element[]) =>
  els.map((el) => {
    const rect = el.getBoundingClientRect();
    return { top: rect.top, bottom: rect.bottom };
  });

test.describe("C4-A editorial grid", () => {
  for (const route of ROUTES) {
    for (const width of [320, 390] as const) {
      test(`${route} is single-column with no overflow at ${width}`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(route);
        const entries = page.locator(`${SECTION} > article.entry`);
        await expect(entries.first()).toBeVisible();
        expect(await entries.count()).toBe(4);

        // Entries stack vertically: no entry sits beside another.
        const boxes = await entries.evaluateAll(entryBoxes);
        for (let i = 1; i < boxes.length; i++) {
          expect(boxes[i].top).toBeGreaterThanOrEqual(boxes[i - 1].bottom - 1);
        }

        const overflow = await page.evaluate(
          () =>
            document.documentElement.scrollWidth -
            document.documentElement.clientWidth,
        );
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }

    test(`${route} has no overflow at 1280`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(route);
      await expect(page.locator(SECTION)).toBeVisible();

      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test(`${route} keeps semantic reading order`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(route);
      const order = await page
        .locator(`${SECTION} > *`)
        .evaluateAll((els) => els.map((el) => el.tagName.toLowerCase()));
      // Label first, then the lead entry, then the rest: reading order never
      // depends on placement.
      expect(order).toEqual(["p", "article", "article", "article", "article"]);
      await expect(page.locator(`${SECTION} > article`).first()).toHaveClass(
        /entry--lead/,
      );
    });
  }
});
