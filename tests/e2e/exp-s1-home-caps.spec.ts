import { expect, test } from "@playwright/test";

/**
 * Experience v6 S1 — measured caps on the rendered /en/ home.
 * Counts what a visitor can see or act on (hidden mobile-menu and command
 * navigator duplicates are not visible). Caps are the S1 acceptance numbers.
 */
const CAPS = { words: 220, links: 40, buttons: 6, mobileHeight: 5500 };

async function measure(page: import("@playwright/test").Page) {
  return page.evaluate(() => {
    const visible = (el: Element) =>
      el.getClientRects().length > 0 &&
      getComputedStyle(el).visibility !== "hidden";
    return {
      words: document.body.innerText.trim().split(/\s+/).filter(Boolean).length,
      links: [...document.querySelectorAll("a[href]")].filter(visible).length,
      buttons: [...document.querySelectorAll("button,[role=button]")].filter(
        visible,
      ).length,
      h1: document.querySelectorAll("h1").length,
      height: document.documentElement.scrollHeight,
      tagline: document.querySelectorAll(".masthead .tagline").length,
      leadCta: document.querySelectorAll(".entry--lead .actions a.btn").length,
    };
  });
}

for (const vp of [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 390, height: 844 },
]) {
  test(`/en/ stays within the S1 caps at ${vp.name}`, async ({ page }) => {
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await page.goto("/en/");
    const m = await measure(page);
    expect(m.words, "visible words").toBeLessThanOrEqual(CAPS.words);
    expect(m.links, "visible links").toBeLessThanOrEqual(CAPS.links);
    expect(m.buttons, "visible buttons").toBeLessThanOrEqual(CAPS.buttons);
    expect(m.h1).toBe(1);
    expect(m.tagline, "masthead taglines").toBe(1);
    expect(m.leadCta, "lead entry primary CTAs").toBe(1);
    if (vp.name === "mobile") {
      expect(m.height, "page height").toBeLessThanOrEqual(CAPS.mobileHeight);
    }
  });
}

test("no-JS /en/ renders the masthead H1 and the lead entry's one primary action", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en/");
  const h1 = page.locator("h1#hero-title");
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText(
    "BlueSkyz Labs makes software for everyday life.",
  );
  const cta = page.locator(".entry--lead .actions a.btn");
  await expect(cta).toHaveCount(1);
  await expect(cta).toBeVisible();
  await expect(cta).toHaveAttribute(
    "href",
    "https://yenlume.blueskyzlabs.com/dung-thu",
  );
  await expect(cta).toHaveText("Try YENLUME");
  await context.close();
});

const H1_TEXT: Record<string, string> = {
  en: "BlueSkyz Labs makes software for everyday life.",
  vi: "BlueSkyz Labs làm phần mềm cho việc đời thường.",
};

for (const lang of ["en", "vi", "zh", "zh-hant"]) {
  test(`/${lang}/ has one masthead H1 and one lead primary action above the fold`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/${lang}/`);
    const h1 = page.locator("h1#hero-title");
    await expect(h1).toHaveCount(1);
    if (H1_TEXT[lang]) {
      await expect(h1).toHaveText(H1_TEXT[lang]);
    }
    const cta = page.locator(".entry--lead .actions a.btn");
    await expect(cta).toHaveCount(1);
    const box = await cta.boundingBox();
    // Inside two viewports at 390 (masthead first, then the lead entry CTA).
    expect(box && box.y + box.height).toBeLessThanOrEqual(844 * 2);
  });
}

test("the mobile LCP element is in the masthead or logbook and paints without animation", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    (window as unknown as { __lcp: string }).__lcp = "";
    new PerformanceObserver((list) => {
      const last = list.getEntries().at(-1) as PerformanceEntry & {
        element?: Element;
      };
      const el = last?.element;
      (window as unknown as { __lcp: string }).__lcp = el
        ? `${el.tagName}|${el.closest(".masthead,.logbook") ? "top" : "other"}`
        : "";
    }).observe({ type: "largest-contentful-paint", buffered: true });
  });
  await page.goto("/en/", { waitUntil: "load" });
  await page.waitForTimeout(500);
  const lcp = await page.evaluate(
    () => (window as unknown as { __lcp: string }).__lcp,
  );
  // A DIV is the masthead or logbook art tile painting its own image.
  expect(lcp).toMatch(/^(H1|P|IMG|DIV)\|top$/);
  const animated = await page
    .locator(".masthead h1")
    .evaluate((h1) => getComputedStyle(h1).animationName);
  expect(animated).toBe("none");
});
