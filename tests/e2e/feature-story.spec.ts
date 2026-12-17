import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/**
 * Layout guards that were written with the v12 S1 Feature Story. The story
 * itself left the Sổ Trọ page when the YENLUME page replaced it (owner/GTM
 * 2026-12-13); what stays is the shared checks on that page:
 * - no horizontal overflow from 320 to 1440 px;
 * - axe (WCAG 2.2 AA) clean in light and dark, in all four languages.
 * The pure predicates are proven to fail on a broken input first.
 */
export const stageNeverEmpty = (samples: number[][]) =>
  samples.length > 0 &&
  samples.every((ops) => ops.reduce((sum, o) => sum + o, 0) >= 0.99);
/** Index of the first sample where each screen is fully on stage, in order. */
export const takesStageInOrder = (samples: number[][], count: number) => {
  const firsts = Array.from({ length: count }, (_, i) =>
    samples.findIndex((ops) => (ops[i] ?? 0) >= 0.99),
  );
  return (
    firsts.every((index) => index >= 0) &&
    firsts.every((index, i) => i === 0 || index > firsts[i - 1]!)
  );
};
export const noOverflow = (scrollWidth: number, clientWidth: number) =>
  scrollWidth <= clientWidth;

test("negative proof: the stage and overflow predicates can fail", () => {
  expect(
    stageNeverEmpty([
      [1, 0],
      [0.4, 0.3],
    ]),
  ).toBe(false);
  expect(stageNeverEmpty([])).toBe(false);
  expect(
    takesStageInOrder(
      [
        [1, 0],
        [0, 1],
      ],
      2,
    ),
  ).toBe(true);
  expect(
    takesStageInOrder(
      [
        [0, 1],
        [1, 0],
      ],
      2,
    ),
  ).toBe(false);
  expect(takesStageInOrder([[1, 0]], 2)).toBe(false);
  expect(noOverflow(1441, 1440)).toBe(false);
});

/** Scroll the story through so content-visibility renders it. Driven from
 * the test side (synchronous page calls only) so it also works with page
 * JavaScript disabled, where timers do not run. */

for (const route of ["/vi/products/sotro/", "/vi/", "/en/"]) {
  for (const width of [320, 390, 768, 1024, 1440]) {
    test(`${route} ${width}: no horizontal overflow`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      const { scrollWidth, clientWidth } = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
      }));
      expect(noOverflow(scrollWidth, clientWidth), `${scrollWidth}`).toBe(true);
    });
  }
}

for (const route of [
  "/vi/products/sotro/",
  "/en/products/sotro/",
  "/zh/products/sotro/",
  "/zh-hant/products/sotro/",
]) {
  for (const colorScheme of ["light", "dark"] as const) {
    test(`axe ${colorScheme} ${route} on the YENLUME page`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      await page.goto(route, { waitUntil: "networkidle" });
      const results = await new AxeBuilder({ page })
        .include("main")
        .withTags([
          "wcag2a",
          "wcag2aa",
          "wcag21a",
          "wcag21aa",
          "wcag22a",
          "wcag22aa",
        ])
        .analyze();
      expect(
        results.violations.map((v) => `${v.id} (${v.nodes.length})`),
      ).toEqual([]);
    });
  }
}
