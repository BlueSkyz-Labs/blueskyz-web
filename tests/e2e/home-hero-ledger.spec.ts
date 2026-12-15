import { expect, test, type Page } from "@playwright/test";

/**
 * Home composition guard: the logbook is the only composition in <main>.
 * The hero, flagship theatre and capture checks were removed with those
 * sections.
 */

const LOCALES = ["en", "vi", "zh", "zh-hant"] as const;

const CTA_LABEL: Record<(typeof LOCALES)[number], string> = {
  en: "Try YENLUME",
  vi: "Dùng thử YENLUME",
  zh: "试用 YENLUME",
  "zh-hant": "試用 YENLUME",
};

async function seedLanguage(page: Page, lang: string) {
  // The cross-locale suggestion banner is not part of this composition.
  await page.addInitScript((language) => {
    try {
      window.localStorage.setItem("blueskyz.ui.language", language);
    } catch {
      // storage unavailable: the suggestion stays absent as well.
    }
  }, lang);
}

for (const lang of LOCALES) {
  test(`/${lang}/: the masthead H1 is the only H1 on the home`, async ({
    page,
  }) => {
    await seedLanguage(page, lang);
    await page.goto(`/${lang}/`);
    await expect(page.locator("main h1")).toHaveCount(1);
    const hero = page.locator("h1#hero-title");
    await expect(hero).toBeVisible();
    await expect(page.locator("main .masthead")).toHaveAttribute(
      "aria-labelledby",
      "hero-title",
    );
    if (lang === "en") {
      await expect(hero).toHaveText(
        "BlueSkyz Labs makes software for everyday life.",
      );
    }
    if (lang === "vi") {
      await expect(hero).toHaveText(
        "BlueSkyz Labs làm phần mềm cho việc đời thường.",
      );
    }
  });
}

for (const lang of LOCALES) {
  test(`/${lang}/: the lead entry links to YENLUME, its profile and verify`, async ({
    page,
  }) => {
    await seedLanguage(page, lang);
    await page.goto(`/${lang}/`);
    const lead = page.locator("main .logbook article.entry--lead");
    const cta = lead.getByRole("link", { name: CTA_LABEL[lang] });
    await expect(cta).toHaveClass(/\bbtn\b/);
    await expect(cta).toHaveAttribute(
      "href",
      "https://yenlume.blueskyzlabs.com/dung-thu",
    );
    await expect(
      lead.locator(`a.link[href="/${lang}/products/sotro/"]`),
    ).toBeVisible();
    await expect(
      page.locator(`main .logbook a.link[href="/${lang}/verify/"]`),
    ).toBeVisible();
  });
}

test("landmarks: header, main and footer wrap the masthead and logbook", async ({
  page,
}) => {
  await page.goto("/en/");
  await expect(page.locator("header")).toHaveCount(1);
  const main = page.locator("main#main-content");
  await expect(main).toHaveCount(1);
  await expect(main.locator(".masthead")).toHaveCount(1);
  await expect(main.locator(".logbook")).toHaveCount(1);
  await expect(page.locator("footer")).toHaveCount(1);
});

for (const width of [320, 390, 1280]) {
  test(`no horizontal scroll at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/en/");
    const overflow = await page.evaluate(
      () =>
        document.documentElement.scrollWidth -
        document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test("no horizontal scroll at 320px with text at 200%", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/en/");
  await page.evaluate(() => {
    document.documentElement.style.fontSize = "200%";
  });
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

// The evidence ledger left the home with its claims band; /verify (footer)
// is the one trust door and lists every claim.
for (const lang of LOCALES) {
  test(`/${lang}/ carries no evidence ledger or claims band`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/`);
    await expect(page.locator("[data-trust-band]")).toHaveCount(0);
    await expect(page.locator("[data-evidence-ledger]")).toHaveCount(0);
    await expect(page.locator(`footer a[href="/${lang}/verify/"]`)).toHaveCount(
      1,
    );
  });
}

test("no JS, reduced motion: the logbook home renders", async ({ browser }) => {
  const context = await browser.newContext({
    reducedMotion: "reduce",
    javaScriptEnabled: false,
  });
  const page = await context.newPage();
  await page.goto("/en/");
  await expect(page.locator("h1#hero-title")).toHaveText(
    "BlueSkyz Labs makes software for everyday life.",
  );
  await expect(page.locator("main .logbook article.entry--lead")).toBeVisible();
  await context.close();
});
