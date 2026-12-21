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

  test(`${lang}: the feedback form refuses an empty note and never posts anywhere`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/products/yenlume/`);
    const form = page.locator("[data-feedback-form]");
    await form.scrollIntoViewIfNeeded();
    await expect(form).not.toHaveAttribute("action", /.+/);
    // The form script is a deferred module: wait until its handlers are on.
    await expect(
      page.locator("[data-feedback][data-feedback-ready]"),
    ).toHaveCount(1);
    await form.locator("[data-feedback-send]").click();
    await expect(page.locator("[data-feedback-error]")).toBeVisible();
    await form.locator("[data-feedback-message]").fill("x");
    await expect(page.locator("[data-feedback-error]")).toBeHidden();
  });
}
