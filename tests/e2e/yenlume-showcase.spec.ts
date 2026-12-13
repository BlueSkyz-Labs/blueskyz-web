import { expect, test } from "@playwright/test";

/**
 * The YENLUME product page (owner/GTM 2026-12-13): hero with the one primary
 * action, three jobs, calm list, maker, closing band. It replaced the Feature
 * Story, so these checks carry what that page's specs used to pin for it.
 */
const LANGS = ["vi", "en", "zh", "zh-hant"] as const;
const TRY = "https://yenlume.blueskyzlabs.com/dung-thu";

for (const lang of LANGS) {
  test(`${lang}: one H1, one primary action to the trial page, sample-data note`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/products/sotro/`);
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("[data-primary-action]")).toHaveAttribute(
      "href",
      TRY,
    );
    await expect(page.locator("[data-showcase-disclosure]")).toHaveCount(1);
    await expect(page.locator("[data-app-access]")).toHaveCount(1);
    await expect(page.locator("[data-interim-note]")).toHaveAttribute(
      "href",
      `/${lang}/contact/`,
    );
    // Every picture has text alternatives; nothing is a bare image link.
    const missingAlt = await page.locator("main img:not([alt])").count();
    expect(missingAlt).toBe(0);
  });

  test(`${lang}: at 320 px with 200% text nothing scrolls sideways`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto(`/${lang}/products/sotro/`);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "32px";
    });
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test(`${lang}: the trial button is inside the first screen on a phone`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${lang}/products/sotro/`);
    const box = await page.locator("[data-primary-action]").boundingBox();
    expect(box).not.toBeNull();
    expect(box!.y + box!.height).toBeLessThanOrEqual(844);
  });
}
