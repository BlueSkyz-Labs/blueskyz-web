import { expect, test } from "@playwright/test";

/**
 * Regressions a visitor could see (2026-12-22): a capture spilling out of its
 * phone frame, a caption and its link printed as one word, and a product name
 * glued to its stage badge.
 */
for (const slug of ["vungtaylai", "yenlume"]) {
  test(`${slug}: every story capture stays inside the phone frame`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/vi/products/${slug}/`);
    const glass = page.locator(".story__glass");
    await expect(glass).toHaveCount(1);
    test.skip(
      !(await glass.isVisible()),
      "the pinned stage needs scroll timelines",
    );
    // Mid-story, the frame and every capture are pinned in the same place.
    await page
      .locator("[data-story-chapter]")
      .nth(1)
      .locator(".story__text")
      .evaluate((element) =>
        element.scrollIntoView({ block: "center", behavior: "instant" }),
      );
    const spill = await glass.evaluate((element) => {
      const frame = element.getBoundingClientRect();
      return [...document.querySelectorAll(".story__screen img")].map(
        (image) => {
          const box = image.getBoundingClientRect();
          return Math.max(
            box.bottom - frame.bottom,
            frame.top - box.top,
            box.right - frame.right,
            frame.left - box.left,
          );
        },
      );
    });
    expect(spill.length).toBeGreaterThan(2);
    for (const pixels of spill) expect(pixels).toBeLessThanOrEqual(2);
  });
}

test("Sổ Tâm: the enlarge link sits on its own line under the caption", async ({
  page,
}) => {
  await page.goto("/vi/products/sotam/");
  const links = page.locator(".showcase__inspect");
  expect(await links.count()).toBeGreaterThan(0);
  const shared = await links.evaluateAll(
    (elements) =>
      elements.filter((element) => {
        const range = document.createRange();
        range.setStart(element.parentElement as Element, 0);
        range.setEndBefore(element);
        const top = element.getBoundingClientRect().top;
        return [...range.getClientRects()].some(
          (rect) => rect.width > 0 && rect.bottom > top + 4,
        );
      }).length,
  );
  expect(shared).toBe(0);
});

test("About: product names keep a clear gap from their stage badge", async ({
  page,
}) => {
  await page.goto("/vi/about/");
  const cards = page.locator(".about-product");
  expect(await cards.count()).toBeGreaterThan(0);
  const gaps = await cards.evaluateAll((elements) =>
    elements.map((element) => {
      const badge = element.querySelector("[data-product-status]");
      return badge ? parseFloat(getComputedStyle(badge).marginLeft) : -1;
    }),
  );
  for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(6);
});
