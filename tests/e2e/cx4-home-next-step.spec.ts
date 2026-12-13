import { expect, test } from "@playwright/test";

// The old "Next steps" row is gone from the home; the logbook's closing
// verify entry now closes the page (header nav is covered by the header spec).
const LOCALES = ["en", "vi", "zh", "zh-hant"] as const;

for (const lang of LOCALES) {
  test(`/${lang}/ logbook closes with a verify entry linking to Verify`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/`);
    const logbook = page.locator("main section.logbook");
    await expect(logbook).toHaveCount(1);
    const closing = logbook.locator("article.entry").last();
    const verifyLink = closing.locator(`a[href="/${lang}/verify/"]`);
    await expect(verifyLink).toHaveCount(1);
    expect((await verifyLink.innerText()).trim().length).toBeGreaterThan(0);
    await expect(closing.locator("h2").first()).toBeVisible();
    // Order: after the product entries, before the footer.
    const order = await page.evaluate(() => {
      const entries = [
        ...document.querySelectorAll("main section.logbook article.entry"),
      ];
      const last = entries[entries.length - 1]!;
      const verify = last.querySelector("a[href$='/verify/']")!;
      const products = [
        ...document.querySelectorAll("main a[href*='/products/']"),
      ];
      const lastProduct = products[products.length - 1]!;
      const footer = document.querySelector("footer")!;
      const f = Node.DOCUMENT_POSITION_FOLLOWING;
      return {
        afterProducts: !!(lastProduct.compareDocumentPosition(verify) & f),
        beforeFooter: !!(verify.compareDocumentPosition(footer) & f),
      };
    });
    expect(order).toEqual({ afterProducts: true, beforeFooter: true });
    // Home still has no journey bar and needs no script.
    await expect(page.locator("[data-journey-bar]")).toHaveCount(0);
  });

  test(`/${lang}/ has no horizontal overflow at 390`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${lang}/`);
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("the verify entry link works without JavaScript", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en/");
  await expect(
    page
      .locator("main section.logbook article.entry")
      .last()
      .locator('a[href="/en/verify/"]'),
  ).toBeVisible();
  await context.close();
});

// Negative proof: the guard must fail on the broken invariant.
test("negative: a closing entry without its Verify link is detected", async ({
  page,
}) => {
  await page.goto("/en/");
  const closing = page.locator("main section.logbook article.entry").last();
  const verifyLink = closing.locator('a[href="/en/verify/"]');
  await expect(verifyLink).toHaveCount(1);
  await page.evaluate(() => {
    document
      .querySelector(
        "main section.logbook article.entry:last-of-type a[href$='/verify/']",
      )!
      .remove();
  });
  await expect(verifyLink).toHaveCount(0);
});
