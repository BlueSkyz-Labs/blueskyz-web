import { expect, test } from "@playwright/test";
import { hasPublicProducts } from "./product-helpers.ts";

/**
 * Home masthead + logbook lead (rewritten for the HomeLogbook home; the old
 * flagship capture/theatre blocks were removed with the previous hero).
 * H1 = the localized one-line proposition; the lead logbook entry carries the
 * YENLUME name, ONE primary action to the YENLUME site and a profile link.
 */
const H1 = {
  en: "BlueSkyz Labs makes software for everyday life.",
  vi: "BlueSkyz Labs làm phần mềm cho việc đời thường.",
  zh: "BlueSkyz Labs 为日常生活做软件。",
  "zh-hant": "BlueSkyz Labs 為日常生活做軟體。",
} as const;

const CTA_LABEL = {
  en: "Try YENLUME",
  vi: "Dùng thử YENLUME",
  zh: "试用 YENLUME",
  "zh-hant": "試用 YENLUME",
} as const;

for (const lang of Object.keys(H1) as (keyof typeof H1)[]) {
  test(`/${lang}/ home: one promise H1 and a lead entry with one primary CTA in the first screens`, async ({
    page,
  }) => {
    test.skip(!hasPublicProducts, "No published hero product is available");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${lang}/`);

    const h1 = page.locator("h1#hero-title");
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText(H1[lang]);
    await expect(page.locator(".masthead .tagline")).toBeVisible();

    const logbook = page.locator(".logbook");
    await expect(logbook.locator(".section-label#logbook-label")).toBeVisible();

    const lead = logbook.locator(".entry--lead");
    await expect(lead).toHaveCount(1);
    await expect(lead.locator(".entry-date")).toBeVisible();
    await expect(lead.locator("h2#product-house-title")).toBeVisible();

    const primary = lead.locator(".actions a.btn");
    await expect(primary).toHaveCount(1);
    await expect(primary).toHaveText(CTA_LABEL[lang]);
    await expect(primary).toHaveAttribute(
      "href",
      "https://yenlume.blueskyzlabs.com/dung-thu",
    );
    const cta = await primary.boundingBox();
    expect(
      cta && cta.y + cta.height,
      "CTA inside two viewports",
    ).toBeLessThanOrEqual(844 * 2);

    const profile = lead.locator(".actions a.link");
    await expect(profile).toHaveCount(1);
    await expect(profile).toHaveAttribute(
      "href",
      new RegExp(`^/${lang}/products/sotro/$`),
    );

    const band = lead.locator(".band-wrap img");
    await expect(band).toHaveCount(1);
    await expect(band).toHaveAttribute(
      "src",
      "/images/home/phong-sang-480.webp",
    );
    await expect(band).toHaveAttribute("alt", /.+/);

    await expect(
      logbook.locator(`.entry a.link[href="/${lang}/verify/"]`),
    ).toHaveCount(1);
  });
}

test("desktop first viewport holds the promise H1 and the lead CTA nearby", async ({
  page,
}) => {
  test.skip(!hasPublicProducts, "No published hero product is available");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/");
  const h1Box = await page.locator("h1#hero-title").boundingBox();
  expect(
    h1Box && h1Box.y + h1Box.height,
    "h1#hero-title inside first viewport",
  ).toBeLessThanOrEqual(900);
  const ctaBox = await page
    .locator(".logbook .entry--lead .actions a.btn")
    .boundingBox();
  expect(
    ctaBox && ctaBox.y + ctaBox.height,
    ".entry--lead .actions a.btn inside two viewports",
  ).toBeLessThanOrEqual(900 * 2);
});

test("no-JS keeps the masthead, the logbook and the lead actions", async ({
  browser,
}) => {
  test.skip(!hasPublicProducts, "No published hero product is available");
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en/");
  await expect(page.locator("h1#hero-title")).toHaveText(H1.en);
  await expect(page.locator(".logbook .entry--lead")).toBeVisible();
  await expect(
    page.locator(".logbook .entry--lead .actions a.btn"),
  ).toHaveCount(1);
  await expect(
    page.locator(".logbook .entry--lead .actions a.link"),
  ).toHaveAttribute("href", "/en/products/sotro/");
  await context.close();
});

test("reduced motion: the masthead and lead entry render static and fully opaque", async ({
  browser,
}) => {
  test.skip(!hasPublicProducts, "No published hero product is available");
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/en/");
  for (const selector of ["h1#hero-title", ".logbook .entry--lead"]) {
    const style = await page.locator(selector).evaluate((el) => {
      const cs = getComputedStyle(el);
      return { opacity: cs.opacity, animation: cs.animationName };
    });
    expect(style, selector).toEqual({ opacity: "1", animation: "none" });
  }
  await context.close();
});
