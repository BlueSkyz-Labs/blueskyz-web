import { expect, test } from "@playwright/test";

/**
 * Horizon/Sail W2: visitors can inspect the source-owned full-size image
 * without a lightbox, fabricated zoom or JavaScript dependency.
 * The provenance/sample-data disclosure stays on the product page.
 */
test("original capture stays inspectable without JavaScript at phone width", async ({
  browser,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  try {
    const page = await context.newPage();
    await page.goto("/vi/products/sotam/");
    const inspect = page
      .locator("[data-product-showcase] a[data-capture-inspect]")
      .first();
    await expect(inspect).toHaveAttribute(
      "href",
      /\/products\/sotam\/showcase\/.*\.webp$/,
    );
    await expect(inspect).toBeVisible();
  } finally {
    await context.close();
  }
});
