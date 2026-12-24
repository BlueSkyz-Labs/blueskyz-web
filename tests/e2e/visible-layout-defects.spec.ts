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
  // Captions inside the closed "more screens" block have no settled layout,
  // and browsers disagree on what they report for it: open it first.
  await page.locator("[data-showcase-more] > summary").click();
  const links = page.locator(".showcase__inspect");
  const count = await links.count();
  expect(count).toBeGreaterThan(3);
  await expect(links.last()).toBeVisible();
  const joined = await links.evaluateAll((elements) =>
    elements.flatMap((element) => {
      const top = element.getBoundingClientRect().top;
      const caption = element.previousElementSibling as Element;
      const lines = [...caption.getClientRects()].filter(
        (line) => line.width > 0,
      );
      const last = Math.max(...lines.map((line) => line.bottom));
      return last <= top + 4
        ? []
        : [`${element.getAttribute("aria-label")}: ${last - top}px`];
    }),
  );
  expect(joined).toEqual([]);
});

test("About: product names keep a clear gap from their stage badge", async ({
  page,
}) => {
  await page.goto("/vi/about/");
  const cards = page.locator("[data-about-product]");
  expect(await cards.count()).toBeGreaterThan(0);
  // Clear space between the name and the badge, beside it or under it.
  const gaps = await cards.evaluateAll((elements) =>
    elements.map((element) => {
      const name = element.querySelector("[data-product-name]");
      const badge = element.querySelector("[data-product-status]");
      if (!name || !badge) return -1;
      const n = name.getBoundingClientRect();
      const b = badge.getBoundingClientRect();
      return Math.max(b.left - n.right, b.top - n.bottom);
    }),
  );
  for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(6);
});
