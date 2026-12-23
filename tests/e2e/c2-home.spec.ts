import { expect, test } from "@playwright/test";
import { openVerifyLayer } from "./verify-helpers.ts";
import { hasPublicProducts } from "./product-helpers.ts";

/**
 * C2 — six-act homepage narrative.
 * The homepage must be product-led and static-first: hero and every narrative
 * act are present in both locales at desktop and 390px, and with an empty
 * public registry the product acts fall back honestly — no fabricated flagship
 * or product card may appear.
 */
const LOCALES = [
  { path: "/en/", lang: "en" },
  { path: "/vi/", lang: "vi" },
] as const;

const ONE_HOUSE_CONCEPTS = {
  en: ["Clarity", "Human agency", "Purposeful intelligence", "Trust by design"],
  vi: [
    "Rõ ràng",
    "Con người giữ quyền chủ động",
    "Trí tuệ có mục đích",
    "Tin cậy ngay từ thiết kế",
  ],
} as const;

const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "mobile", width: 390, height: 844 },
];

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.name} (${viewport.width}px)`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const locale of LOCALES) {
      test(`${locale.path} renders the six-act narrative`, async ({ page }) => {
        await page.goto(locale.path);

        // Act I — Arrival: H1 and the primary action are immediately usable.
        await expect(page.locator("h1").first()).toBeVisible();
        await expect(page.locator("main a").first()).toBeVisible();

        // Act II — product acts exist as sections.
        await expect(page.locator("[data-product-house]")).toHaveCount(1);

        // Acts III–VI — meaning, trust, human, action.
        await expect(
          page.getByRole("heading", { level: 2 }).first(),
        ).toBeVisible();
        const headings = await page.locator("main h2").allTextContents();
        // Owner 2026-10-12: the claims band left the home (flagship + house).
        expect(headings.length).toBeGreaterThanOrEqual(2);

        // Anchors remain the authority: at least one real link per act region.
        const links = await page.locator("main a[href^='/']").count();
        expect(links).toBeGreaterThan(2);
      });

      test(`${locale.path} no longer carries the One House word band or the About/next-step blocks`, async ({
        page,
      }) => {
        // Experience v6 S1 (audit E-10): four giant principle words with no proof
        // were removed from the home, along with the About block, the closing
        // call-to-action band and the Next steps pill row.
        await page.goto(locale.path);
        await expect(page.locator("[data-one-house-editorial]")).toHaveCount(0);
        await expect(page.locator("[data-one-house-concept]")).toHaveCount(0);
        await expect(page.locator("[data-principle-matrix]")).toHaveCount(0);
        await expect(page.locator("[data-about-blueskyz]")).toHaveCount(0);
        await expect(page.locator("[data-final-action]")).toHaveCount(0);
        await expect(page.locator("[data-journey-bar]")).toHaveCount(0);
        for (const label of ONE_HOUSE_CONCEPTS[locale.lang]) {
          // The removed blocks were headings made of the word alone; the closing
          // line's sentence ("Build with clarity.") is not one of them.
          await expect(
            page.getByRole("heading", { name: label, exact: true }),
          ).toHaveCount(0);
        }
      });

      test(`${locale.path} does not fabricate a product when the registry is empty`, async ({
        page,
      }) => {
        test.skip(
          hasPublicProducts,
          "Public products are published; honest fallback only applies when registry is empty",
        );
        await page.goto(locale.path);
        // Empty public registry: the flagship act renders nothing at all…
        await expect(page.locator("[data-flagship-theatre]")).toHaveCount(0);
        // …and no product card is invented.
        await expect(page.locator("[data-product-card]")).toHaveCount(0);
        // The honest fallback statement is present instead.
        await expect(page.locator("[data-product-house]")).toContainText(
          /proof|bằng chứng/i,
        );
        // With an empty registry, no product cards exist and no hierarchy tier is emitted.
        await expect(page.locator("[data-product-card]")).toHaveCount(0);
        await expect(page.locator('[data-product-tier="hero"]')).toHaveCount(0);
      });

      test(`${locale.path} renders verified product house when public products are published`, async ({
        page,
      }) => {
        test.skip(
          !hasPublicProducts,
          "Public products required for active product house test",
        );
        await page.goto(locale.path);
        await expect(page.locator("[data-flagship-theatre]")).toBeVisible();
        await expect(page.locator("[data-product-card]").first()).toBeVisible();
      });

      test(`${locale.path} does not scroll sideways`, async ({ page }) => {
        await page.goto(locale.path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        );
        expect(overflow).toBeLessThanOrEqual(1);
      });
    }
  });
}

test("the demoted discovery surfaces are re-homed, not deleted", async ({
  page,
}) => {
  // v8 W4: the product index has no intent chips; its Next-steps row links on
  // to /verify.
  await page.goto("/en/products/");
  await expect(page.locator("[data-intent-control]")).toHaveCount(0);
  await expect(page.locator("[data-journey-bar]")).toBeVisible();
  const verifyLink = page.locator('[data-journey-bar] a[href="/en/verify/"]');
  await expect(verifyLink).toBeVisible();
  // Experience v6 S3: the Atlas exploration tool is re-homed on /verify (in its
  // collapsed evidence-map layer), reachable from the products page link.
  await verifyLink.click();
  await expect(page).toHaveURL(/\/en\/verify\/$/);
  await openVerifyLayer(page, "/en/verify/", "atlas");
  await expect(page.locator("[data-atlas]")).toBeVisible();
  await page.goto("/en/products/");
  await expect(page.locator("[data-atlas]")).toHaveCount(0);
  // …and they are absent from the homepage narrative.
  await page.goto("/en/");
  await expect(page.locator("[data-intent-control]")).toHaveCount(0);
  await expect(page.locator("[data-atlas]")).toHaveCount(0);

  // The command navigator (power-user entry point) still works.
  await page.keyboard.press("Control+k");
  await expect(page.locator("[data-command-navigator]")).toBeVisible();
});
