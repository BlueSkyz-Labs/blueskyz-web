import { expect, test } from "@playwright/test";

const LOCALES: { path: string; lang: string; cta: string; h1?: string }[] = [
  {
    path: "/en/",
    lang: "en",
    cta: "Try YENLUME",
    h1: "BlueSkyz Labs makes software for everyday life.",
  },
  {
    path: "/vi/",
    lang: "vi",
    cta: "Dùng thử YENLUME",
    h1: "BlueSkyz Labs làm phần mềm cho việc đời thường.",
  },
  { path: "/zh/", lang: "zh", cta: "试用 YENLUME" },
  { path: "/zh-hant/", lang: "zh-hant", cta: "試用 YENLUME" },
];

for (const locale of LOCALES) {
  test.describe(locale.path, () => {
    test("home has exactly one H1, the masthead hero title", async ({
      page,
    }) => {
      await page.goto(locale.path);
      const h1 = page.locator("main h1#hero-title");
      await expect(h1).toHaveCount(1);
      await expect(page.locator("main h1")).toHaveCount(1);
      if (locale.h1) {
        await expect(h1).toHaveText(locale.h1);
      }
    });

    test("home renders the masthead and the labelled logbook", async ({
      page,
    }) => {
      await page.goto(locale.path);
      await expect(
        page.locator('main section.masthead[aria-labelledby="hero-title"]'),
      ).toHaveCount(1);
      await expect(
        page.locator('main section.logbook[aria-labelledby="logbook-label"]'),
      ).toHaveCount(1);
      await expect(page.locator("main #logbook-label")).toHaveCount(1);
    });

    test("the lead logbook entry links to YENLUME with valid destinations", async ({
      page,
    }) => {
      await page.goto(locale.path);
      const lead = page.locator("section.logbook article.entry--lead");
      await expect(lead).toHaveCount(1);
      await expect(lead.locator("h2#product-house-title")).toHaveCount(1);

      const cta = lead.getByRole("link", { name: locale.cta });
      await expect(cta).toHaveCount(1);
      expect(await cta.getAttribute("href")).toBe(
        "https://yenlume.blueskyzlabs.com/dung-thu",
      );

      const profile = lead.locator(`a[href="/${locale.lang}/products/sotro/"]`);
      await expect(profile).toHaveCount(1);
      await expect(profile).toHaveAccessibleName(/\S/);
    });

    test("every logbook entry links to a valid internal destination", async ({
      page,
    }) => {
      await page.goto(locale.path);
      const entries = page.locator("section.logbook article.entry");
      const count = await entries.count();
      expect(count).toBeGreaterThanOrEqual(3);
      for (let i = 0; i < count; i++) {
        const links = entries.nth(i).locator("a.link");
        const linkCount = await links.count();
        expect(linkCount).toBeGreaterThanOrEqual(1);
        for (let j = 0; j < linkCount; j++) {
          expect(await links.nth(j).getAttribute("href")).toMatch(/^\//);
          await expect(links.nth(j)).toHaveAccessibleName(/\S/);
        }
      }
    });

    test("the verify entry links to the verify page", async ({ page }) => {
      await page.goto(locale.path);
      const verify = page.locator(
        `section.logbook a[href="/${locale.lang}/verify/"]`,
      );
      await expect(verify).toHaveCount(1);
      await expect(verify).toHaveAccessibleName(/\S/);
    });
  });
}
