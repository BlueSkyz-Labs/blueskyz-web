// C3 — Home render fidelity E2E guard.
//
// The home is a static, JS-free render inside BaseLayout: all critical
// content and actions must be present with JavaScript disabled and under
// reduced motion. (Fidelity-tier engine tests removed: the home no longer
// ships a tier engine.)
import { expect, test } from "@playwright/test";

const ROOT = "/en/";

/** Critical content that must always render, even with JS disabled. */
const CRITICAL = [
  {
    selector: "#hero-title",
    text: /BlueSkyz Labs makes software for everyday life\./i,
  },
  { selector: ".masthead .tagline", text: /./ },
  { selector: ".logbook .section-label", text: /./ },
  { selector: ".entry--lead #product-house-title", text: /YENLUME/i },
  { selector: ".entry--lead .lead", text: /./ },
  { selector: ".entry--lead .band-wrap img", text: null },
];

/** Action links that must remain reachable and correctly targeted. */
const ACTIONS = [
  {
    selector: ".entry--lead .actions a.btn",
    href: "https://yenlume.blueskyzlabs.com/dung-thu",
    name: /Try YENLUME/i,
  },
  {
    selector: '.entry--lead a.link[href="/en/products/sotro/"]',
    href: "/en/products/sotro/",
    name: /./,
  },
  {
    selector: '.logbook a[href="/en/verify/"]',
    href: "/en/verify/",
    name: /./,
  },
];

test.describe("Home — static render fidelity", () => {
  // ------------------------------------------------------------------
  // All critical content and actions present even with JavaScript
  // disabled (no-JS fallback).
  // ------------------------------------------------------------------
  test("no-JS renders all critical content and actions", async ({
    browser,
  }) => {
    const ctx = await browser.newContext({
      javaScriptEnabled: false,
      viewport: { width: 390, height: 844 },
    });
    const page = await ctx.newPage();
    await page.goto(ROOT);

    // The home has exactly one H1.
    await expect(page.locator("h1")).toHaveCount(1);

    for (const { selector, text } of CRITICAL) {
      const loc = page.locator(selector).first();
      await expect(loc, `${selector} missing without JS`).toBeVisible();
      if (text) await expect(loc).toContainText(text);
    }

    // The logbook holds the lead entry plus the remaining entries.
    await expect(page.locator(".logbook .entry--lead")).toHaveCount(1);
    await expect(page.locator(".logbook .entry")).toHaveCount(4);
    await expect(
      page.locator(
        '.entry--lead .band-wrap img[src="/images/home/phong-sang-480.webp"]',
      ),
    ).toBeVisible();

    const primaryNav = page.getByRole("navigation", { name: "Primary" });
    const mobileMenu = page.locator("header details > summary");
    if (await primaryNav.isVisible()) {
      await expect(primaryNav).toBeVisible();
    } else {
      await expect(
        mobileMenu,
        "mobile navigation disclosure missing",
      ).toBeVisible();
      await mobileMenu.click();
      await expect(
        page.getByRole("navigation", { name: "Mobile" }),
        "mobile navigation missing after disclosure",
      ).toBeVisible();
    }

    for (const { selector, href, name } of ACTIONS) {
      const link = page.locator(selector).first();
      await expect(link, `${selector} missing or unreachable`).toBeVisible();
      await expect(
        link,
        `${selector} targets the expected destination`,
      ).toHaveAttribute("href", href);
      const accessibleName =
        (await link.getAttribute("aria-label")) ??
        (await link.textContent()) ??
        "";
      expect(
        accessibleName.trim().length > 0,
        `${selector} has an accessible name`,
      ).toBe(true);
      if (name) await expect(link).toContainText(name);
    }

    await ctx.close();
  });

  // ------------------------------------------------------------------
  // Reduced motion must never hide or remove home content.
  // ------------------------------------------------------------------
  test("reduced motion: full home content still renders", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(ROOT);

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("#hero-title")).toContainText(
      "BlueSkyz Labs makes software for everyday life.",
    );
    await expect(page.locator(".logbook .entry")).toHaveCount(4);
    await expect(page.locator(".entry--lead .actions a.btn")).toBeVisible();
    await expect(page.locator('.logbook a[href="/en/verify/"]')).toBeVisible();
  });
});
