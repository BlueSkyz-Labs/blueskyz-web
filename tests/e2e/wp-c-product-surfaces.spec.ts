import { expect, test } from "@playwright/test";

/**
 * WP-C product surfaces (UI upgrade 2026-10-04), measured in the rendered
 * pages. The pure predicates are proven to fail on a broken input first.
 *
 * - F6: card actions share one baseline in a row of cards.
 * - F3: the profile H1 outranks the section H2 from 768 px.
 * - CLS: the `placeholderFits` predicate for the showcase's
 *   `contain-intrinsic-size` placeholder (the YENLUME page has no placeholder:
 *   it replaced the story the in-page measurement was written for).
 */
const CLS_TOLERANCE = 0.06;
export const placeholderFits = (placeholder: number, real: number) =>
  Math.abs(placeholder - real) / real <= CLS_TOLERANCE;
export const sameBaseline = (bottoms: number[]) =>
  bottoms.length > 1 && Math.max(...bottoms) - Math.min(...bottoms) <= 1;

test("negative proof: the placeholder and baseline predicates can fail", () => {
  // The pre-WP-C desktop pin (2780 px) against the re-measured 2437 px.
  expect(placeholderFits(2780, 2437)).toBe(false);
  expect(placeholderFits(2440, 2437)).toBe(true);
  // The audited misalignment (y 803 vs y 781).
  expect(sameBaseline([803, 781])).toBe(false);
  expect(sameBaseline([803])).toBe(false);
});

test("product card actions share one baseline at 1440", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/products/");
  // G3 ledger: cards sit in rows of two and an odd last card spans its row,
  // so the baseline is compared within each row that holds several cards.
  const cells = await page
    .locator("[data-product-card] [data-product-cta]")
    .evaluateAll((els) =>
      els.map((el) => [
        Math.round(
          el.closest("[data-product-card]")!.getBoundingClientRect().top,
        ),
        Math.round(el.getBoundingClientRect().bottom),
      ]),
    );
  const rows = new Map<number, number[]>();
  for (const [top, bottom] of cells)
    rows.set(top, [...(rows.get(top) ?? []), bottom]);
  const shared = [...rows.values()].filter((row) => row.length > 1);
  expect(shared.length, JSON.stringify(cells)).toBeGreaterThan(0);
  for (const row of shared)
    expect(sameBaseline(row), JSON.stringify(cells)).toBe(true);
});

test("the profile H1 outranks the showcase H2 at 1440", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/products/sotam/");
  const size = (selector: string) =>
    page
      .locator(selector)
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
  expect(await size("h1[data-product-profile-title]")).toBeGreaterThan(
    await size("#profile-showcase"),
  );
});
