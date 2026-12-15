import { expect, test, type Page } from "@playwright/test";

/**
 * The home is a dated product log (HomeLogbook): one masthead H1, then four
 * entries (YENLUME, Sổ Tâm, Vững Tay Lái, verify). These guards cover what the
 * replaced hero/theatre/product-house specs used to protect for the home:
 * one H1, the primary action's destination, no horizontal scroll at 320px
 * (also at 200% text), and the gated sentence about rooms that light up.
 */
const LOCALES = ["en", "vi", "zh", "zh-hant"] as const;
const LIGHT_SENTENCE = {
  en: "lights up",
  vi: "sáng đèn",
  zh: "亮灯",
  "zh-hant": "亮燈",
} as const;

const overflow = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );

for (const lang of LOCALES) {
  test.describe(`/${lang}/ home logbook`, () => {
    test("one H1, four entries, links lead to real destinations", async ({
      page,
    }) => {
      await page.goto(`/${lang}/`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
      await expect(page.locator("#hero-title")).toHaveClass(/type-d1/);

      const entries = page.locator("main .logbook article.entry");
      await expect(entries).toHaveCount(4);
      await expect(entries.first()).toHaveClass(/entry--lead/);
      for (const h2 of await page.locator("main .logbook h2").all()) {
        await expect(h2).toHaveClass(/type-d2/);
      }

      const lead = entries.first();
      await expect(lead.locator("a.btn")).toHaveAttribute(
        "href",
        "https://yenlume.blueskyzlabs.com/dung-thu",
      );
      await expect(lead.locator("a.link")).toHaveAttribute(
        "href",
        `/${lang}/products/sotro/`,
      );
      await expect(entries.last().locator("a.link")).toHaveAttribute(
        "href",
        `/${lang}/verify/`,
      );
      await expect(lead.locator("img")).toHaveAttribute("alt", /\S/);
    });

    test("the sentence about rooms that light up stays hidden until the store build has it", async ({
      page,
    }) => {
      await page.goto(`/${lang}/`);
      await expect(page.locator("main")).not.toContainText(
        LIGHT_SENTENCE[lang],
      );
      const alts = await page
        .locator("main img")
        .evaluateAll((els) => els.map((el) => el.getAttribute("alt") ?? ""));
      for (const alt of alts) expect(alt).not.toContain(LIGHT_SENTENCE[lang]);
    });

    for (const width of [320, 390]) {
      test(`no horizontal scroll at ${width}px, also at 200% text`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`/${lang}/`);
        expect(await overflow(page)).toBeLessThanOrEqual(0);
        await page.addStyleTag({ content: "html{font-size:32px!important}" });
        expect(await overflow(page)).toBeLessThanOrEqual(0);
      });
    }
  });
}
