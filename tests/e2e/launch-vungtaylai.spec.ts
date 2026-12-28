import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

/** The Vững Tay Lái page: a junction to get wrong, a seat to take, the app. */
const LANGS = ["en", "vi", "zh", "zh-hant"] as const;
const APP = "https://vungtaylai.blueskyzlabs.com/";
const url = (lang: string) => `/${lang}/products/vungtaylai/`;
const street = (page: Page) => page.locator("[data-street-hero]");

for (const lang of LANGS) {
  for (const width of [320, 390, 820, 1440]) {
    test(`${lang} at ${width}px: one primary action, nothing overflows`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(url(lang));
      const primary = page.locator("[data-primary-action]");
      await expect(primary).toHaveCount(1);
      await expect(primary).toHaveAttribute("href", APP);
      await expect(page.locator("h1")).toHaveText("Vững Tay Lái");
      await expect(page.locator("main")).not.toContainText("undefined");
      const [scroll, client] = await page.evaluate(() => [
        document.documentElement.scrollWidth,
        document.documentElement.clientWidth,
      ]);
      expect(scroll).toBeLessThanOrEqual(client ?? 0);
    });
  }
}

test("the wrong car ends in a crash with the reason, then the right way", async ({
  page,
}) => {
  await page.goto(url("vi"));
  const root = street(page);
  await expect(root).toHaveAttribute("data-ready", "true");
  await expect(root.locator(".st-crash")).toHaveCSS("opacity", "0");

  await root.locator('[data-pick="red"]').click();
  await expect(root).toHaveAttribute("data-state", "wrong");
  await expect(root.locator(".st-crash")).toHaveCSS("opacity", "1");
  await expect(root.locator(".st-result--wrong")).toBeFocused();
  await expect(root.locator('[data-when="wrong"] .st-say')).toBeVisible();

  await root.locator("[data-show-right]").click();
  await expect(root).toHaveAttribute("data-state", "after");
  await expect(root.locator(".st-crash")).toHaveCSS("opacity", "0");
  await expect(root.locator(".st-law")).toBeVisible();
  await expect(root.locator(`a[href="${APP}ai-di-truoc"]`)).toBeVisible();
});

test("the keyboard plays the junction and a retry puts the cars back", async ({
  page,
}) => {
  await page.goto(url("vi"));
  const root = street(page);
  await expect(root).toHaveAttribute("data-ready", "true");
  const cars = root.locator("[data-street-cars]").first();
  const places = () =>
    cars
      .locator("[data-car]")
      .evaluateAll((all) => all.map((car) => car.getAttribute("transform")));
  const start = (await places()).sort();

  await root.locator('[data-pick="blue"]').focus();
  await page.keyboard.press("Enter");
  await expect(root).toHaveAttribute("data-state", "right");
  expect((await places()).sort()).not.toEqual(start);

  await root.locator("[data-retry]:visible").focus();
  await page.keyboard.press("Enter");
  await expect(root).toHaveAttribute("data-state", "ask");
  await expect(root.locator('[data-pick="blue"]')).toBeFocused();
  expect((await places()).sort()).toEqual(start);
});

test("impatient clicks cannot start two drives", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url("vi"));
  const root = street(page);
  await expect(root).toHaveAttribute("data-ready", "true");
  await root.evaluate((el) => {
    for (const car of ["red", "blue", "red"])
      el.querySelector<HTMLElement>(`[data-pick="${car}"]`)?.click();
  });
  await expect(root).toHaveAttribute("data-state", "wrong");
});

test("reduced motion goes straight to the result", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url("vi"));
  const root = street(page);
  await expect(root).toHaveAttribute("data-ready", "true");
  await root.locator('[data-pick="red"]').click();
  await expect(root).toHaveAttribute("data-state", "wrong", { timeout: 1000 });
});

test("without JavaScript the answer folds out and the app is one link away", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(url("vi"));
  await expect(page.locator('[data-pick="red"]')).toBeHidden();
  await page.locator(".st-answer summary").click();
  await expect(page.locator(".st-answer p")).toBeVisible();
  await expect(page.locator("[data-primary-action]")).toHaveAttribute(
    "href",
    APP,
  );
  await context.close();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`no accessibility violations, ${colorScheme}, before and after a crash`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto(url("vi"));
    const root = street(page);
    await expect(root).toHaveAttribute("data-ready", "true");
    const scan = async () =>
      (await new AxeBuilder({ page }).include("article").analyze()).violations;
    expect(await scan()).toEqual([]);
    await root.locator('[data-pick="red"]').click();
    await expect(root).toHaveAttribute("data-state", "wrong");
    expect(await scan()).toEqual([]);
  });
}
