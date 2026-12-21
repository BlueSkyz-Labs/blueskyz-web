import { expect, test, type Page } from "@playwright/test";

// v8 W6 — one scale, one family, one grid. Computed-style probes over 12 routes.

const ROUTES = [
  "/en/",
  "/vi/",
  "/en/products/",
  "/en/products/yenlume/",
  "/en/products/sotam/",
  "/en/about/",
  "/en/security/",
  "/en/verify/",
  "/en/dossier/",
  "/en/contact/",
  "/en/support/",
];
const VIEWPORTS = [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
];

/** Distinct computed font sizes of rendered text-bearing elements. */
export async function distinctSizes(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const sizes = new Set<string>();
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
    );
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      if (!n.textContent?.trim()) continue;
      const el = n.parentElement;
      if (!el || el.closest("script,style,noscript,svg")) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      sizes.add(cs.fontSize);
    }
    return [...sizes].sort((a, b) => parseFloat(a) - parseFloat(b));
  });
}

for (const viewport of VIEWPORTS) {
  test.describe(`type scale at ${viewport.width}`, () => {
    test.use({ viewport });
    for (const route of ROUTES) {
      test(`${route} uses at most 10 distinct font sizes`, async ({ page }) => {
        await page.goto(route);
        const sizes = await distinctSizes(page);
        expect(sizes.length, sizes.join(", ")).toBeLessThanOrEqual(10);
      });
    }
  });
}

test("stray font size is detected (negative proof)", async ({ page }) => {
  await page.goto("/en/about/");
  const before = await distinctSizes(page);
  await page.evaluate(() => {
    // Every text-bearing element in main, not only paragraphs: the page needs
    // enough stray sizes to cross the cap however converged its scale is
    // (the WP-D editorial pass also left /about/ with fewer paragraphs).
    const targets = document.querySelectorAll(
      "main :is(p, li, a, h2, h3, dt, dd, span)",
    );
    for (const [i, el] of [...targets].entries()) {
      (el as HTMLElement).style.fontSize = `${13.1 + i * 0.37}px`;
    }
  });
  const after = await distinctSizes(page);
  expect(after.length).toBeGreaterThan(before.length);
  expect(after.length).toBeGreaterThan(10);
});

/** Distinct max-widths of every `.site-container` on the page, in px. */
async function containerWidths(page: Page): Promise<number[]> {
  return page.evaluate(() => {
    const out = new Set<number>();
    for (const el of document.querySelectorAll(".site-container")) {
      out.add(parseFloat(getComputedStyle(el).maxWidth));
    }
    return [...out].sort((a, b) => a - b);
  });
}

test.describe("containers", () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  for (const route of ROUTES) {
    test(`${route} containers are a subset of {reading 720, wide 1256}`, async ({
      page,
    }) => {
      await page.goto(route);
      const widths = await containerWidths(page);
      expect(widths.length).toBeGreaterThan(0);
      for (const w of widths) expect([720, 1256], String(w)).toContain(w);
    });
  }

  test("a stray container width is detected (negative proof)", async ({
    page,
  }) => {
    await page.goto("/en/about/");
    await page.evaluate(() => {
      (
        document.querySelector(".site-container") as HTMLElement
      ).style.maxWidth = "1000px";
    });
    expect(await containerWidths(page)).toContain(1000);
  });
});

test.describe("buttons", () => {
  test("secondary chips carry no dot and buttons show a pointer", async ({
    page,
  }) => {
    await page.goto("/en/products/");
    const chips = page.locator("a.btn-secondary");
    expect(await chips.count()).toBeGreaterThan(0);
    expect(
      await page.locator("a.btn-secondary > span[aria-hidden]").count(),
    ).toBe(0);
    const radius = await chips
      .first()
      .evaluate((el) => getComputedStyle(el).borderRadius);
    expect(parseFloat(radius)).toBeGreaterThan(100);
    const cursor = await page.evaluate(() => {
      const b = document.createElement("button");
      document.body.append(b);
      return getComputedStyle(b).cursor;
    });
    expect(cursor).toBe("pointer");
  });
});

test.describe("header material (ADR 0012, blur branch)", () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test("sticky header is translucent at >= 0.86 alpha with blur", async ({
    page,
    browserName,
  }) => {
    // The blur branch is disabled by design under
    // `prefers-reduced-transparency: reduce` (c3-craft.css). A runner whose OS
    // reports "reduce" (e.g. Windows with Transparency effects off) would
    // otherwise measure the accessibility branch instead of this one, so pin
    // the media feature to no-preference for this assertion. Chromium only:
    // Firefox/WebKit do not evaluate the feature and always take the base branch.
    if (browserName === "chromium") {
      const cdp = await page.context().newCDPSession(page);
      await cdp.send("Emulation.setEmulatedMedia", {
        features: [
          { name: "prefers-reduced-transparency", value: "no-preference" },
        ],
      });
    }
    await page.goto("/en/about/");
    const style = await page
      .locator("header.header-glass")
      .first()
      .evaluate((el) => {
        const cs = getComputedStyle(el);
        return { bg: cs.backgroundColor, filter: cs.backdropFilter };
      });
    const alpha = Number(/rgba\([^)]*,\s*([0-9.]+)\)/.exec(style.bg)?.[1] ?? 1);
    expect(alpha).toBeGreaterThanOrEqual(0.86);
    expect(style.filter).toContain("blur(12px)");
  });
});

test.describe("print", () => {
  test("hero text is black on white; atmosphere hidden; details open; links underlined", async ({
    page,
  }) => {
    await page.goto("/en/");
    await page.emulateMedia({ media: "print" });
    const hero = await page
      .locator(".hero-plane h1")
      .first()
      .evaluate((el) => {
        const cs = getComputedStyle(el);
        return {
          color: cs.color,
          bg: getComputedStyle(el.closest(".hero-plane")!).backgroundColor,
        };
      });
    expect(hero.color).toBe("rgb(0, 0, 0)");
    expect(hero.bg).toBe("rgb(255, 255, 255)");
    await expect(page.locator(".hero-atmosphere").first()).toBeHidden();
    const link = await page
      .locator("main a")
      .first()
      .evaluate((el) => getComputedStyle(el).textDecorationLine);
    expect(link).toContain("underline");
  });

  test("screen hero is not black (negative proof)", async ({ page }) => {
    await page.goto("/en/");
    await page.emulateMedia({ media: "screen", colorScheme: "light" });
    const color = await page
      .locator(".hero-plane h1")
      .first()
      .evaluate((el) => getComputedStyle(el).color);
    expect(color).not.toBe("rgb(0, 0, 0)");
  });
});

test.describe("back to top", () => {
  test.use({ viewport: { width: 390, height: 844 } });
  test("is hidden at the top and shown only when scrolling back up", async ({
    page,
  }) => {
    await page.goto("/en/security/");
    const link = page.locator("a[data-back-to-top]");
    await expect(link).toBeHidden();
    await page.evaluate(() =>
      scrollTo(0, document.documentElement.scrollHeight),
    );
    await page.waitForTimeout(120);
    await page.evaluate(() => scrollBy(0, -100));
    await expect(link).toBeVisible();
    expect(await link.getAttribute("href")).toBe("#top");
    await expect
      .poll(async () => (await link.boundingBox())?.width ?? 0)
      .toBeGreaterThanOrEqual(64);
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(64);
  });
  test("progress ring follows the scroll and the click returns to the top", async ({
    page,
  }) => {
    await page.goto("/en/security/");
    const link = page.locator("a[data-back-to-top]");
    const progress = () =>
      page
        .locator(".back-to-top-nav")
        .evaluate((el) =>
          Number.parseFloat(el.style.getPropertyValue("--btt-progress")),
        );
    await page.evaluate(() =>
      scrollTo(0, document.documentElement.scrollHeight),
    );
    await page.waitForTimeout(120);
    await page.evaluate(() => scrollBy(0, -40));
    await expect(link).toBeVisible();
    await expect.poll(progress).toBeGreaterThan(0.9);
    await link.click();
    await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(50);
    await expect.poll(progress).toBeLessThan(0.05);
  });
  test("is also available on desktop", async ({ page }) => {
    await page.setViewportSize({ width: 1024, height: 500 });
    await page.goto("/en/security/");
    await page.evaluate(() =>
      scrollTo(0, document.documentElement.scrollHeight),
    );
    await page.waitForTimeout(120);
    await page.evaluate(() => scrollBy(0, -100));
    await expect(page.locator("a[data-back-to-top]")).toBeVisible();
  });
  test("never covers the floating feedback link", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 700 });
    await page.goto("/en/products/yenlume/");
    await page.evaluate(() =>
      scrollTo(0, document.documentElement.scrollHeight * 0.6),
    );
    await page.waitForTimeout(400);
    await page.evaluate(() => scrollBy(0, -100));
    const button = page.locator("a[data-back-to-top]");
    await expect(button).toBeVisible();
    await expect(page.locator("[data-feedback-open]")).toBeVisible();
    await expect
      .poll(async () => {
        const a = await button.boundingBox();
        const b = await page.locator("[data-feedback-open]").boundingBox();
        return !!a && !!b && a.y + a.height <= b.y;
      })
      .toBe(true);
  });
  test("works without script as a plain link", async ({ browser }) => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const page = await context.newPage();
    await page.goto("/en/security/");
    await expect(page.locator("a[data-back-to-top]")).toBeVisible();
    await context.close();
  });
  test("stays in the corner on a phone where the feedback link is not shown", async ({
    page,
  }) => {
    await page.goto("/en/products/yenlume/");
    await page.evaluate(() =>
      scrollTo(0, document.documentElement.scrollHeight * 0.6),
    );
    await page.waitForTimeout(400);
    await page.evaluate(() => scrollBy(0, -100));
    const button = page.locator("a[data-back-to-top]");
    await expect(button).toBeVisible();
    await expect
      .poll(async () => (await button.boundingBox())?.y ?? 0)
      .toBeGreaterThan(844 - 120);
  });
});
