import { expect, test } from "@playwright/test";

const LANGS = ["en", "vi", "zh", "zh-hant"] as const;

for (const lang of LANGS) {
  test(`${lang}: collecting every room in the try-it ledger clears the total and lights the row`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/products/yenlume/`);
    const ledger = page.locator("[data-try-ledger]");
    await ledger.scrollIntoViewIfNeeded();
    const total = ledger.locator("[data-total]");
    const before = await total.textContent();
    const acts = ledger.locator("[data-act]");
    const rooms = await acts.count();
    expect(rooms).toBeGreaterThan(0);
    for (let i = 0; i < rooms; i += 1) {
      await ledger.locator("[data-act]:visible").first().click();
      await ledger.locator("[data-yes]:visible").first().click();
    }
    await expect(total).not.toHaveText(before ?? "");
    await expect(total).toContainText(/^0/);
    // Negative proof: nothing was collected before the clicks.
    expect(before).not.toMatch(/^0/);
  });

  test(`${lang}: launch sections repeat only the primary action's destination`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/products/yenlume/`);
    const primary = await page
      .locator("main [data-primary-action]")
      .getAttribute("href");
    for (const scope of ["[data-try-ledger]", "[data-launch-facts]"]) {
      const hrefs = await page
        .locator(`${scope} a[href^="http"]`)
        .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
      expect(hrefs.length, scope).toBeGreaterThan(0);
      expect(new Set(hrefs), scope).toEqual(new Set([primary]));
    }
  });

  test(`${lang}: each feedback window opens the app page with that job picked`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/products/yenlume/`);
    const primary = await page
      .locator("main [data-primary-action]")
      .getAttribute("href");
    const hrefs = await page
      .locator("[data-launch-ask] a")
      .evaluateAll((links) => links.map((a) => (a as HTMLAnchorElement).href));
    const origin = new URL(primary ?? "").origin;
    // The codes are the first question of the app page (Sotro
    // `src/shared/house-feedback.ts`); an unknown code opens an empty form.
    expect(hrefs).toEqual(
      ["COLLECT", "METER", "CHASE", "TENANTS", "PAPERS", "OTHER"].map(
        (code) => `${origin}/gop-y?viec=${code}`,
      ),
    );
    // This site collects nothing itself.
    await expect(page.locator("main form")).toHaveCount(0);
  });
}
