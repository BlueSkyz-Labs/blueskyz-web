import { expect, test, type Page } from "@playwright/test";

/**
 * Home logbook render states. The home is a static document (no JS): motion,
 * reduced motion, and no-JS each render the same complete content, the H1
 * (LCP) never animates, and motion adds no layout shift.
 * (The old hero sail-reveal mark and reveal planes left with the old home;
 * their tests are deleted, not re-pointed.)
 */

async function animationReport(page: Page) {
  return page.evaluate(() => {
    // The footer's scroll-driven closing horizon is shell chrome; only the
    // home content (main) must ship no animation.
    const anims = document
      .getAnimations()
      .filter((a) => (a.effect as KeyframeEffect).target?.closest("main"));
    return {
      count: anims.length,
      props: [
        ...new Set(
          anims.flatMap((a) =>
            (a.effect as KeyframeEffect)
              .getKeyframes()
              .flatMap((k) =>
                Object.keys(k).filter(
                  (p) =>
                    ![
                      "offset",
                      "easing",
                      "composite",
                      "computedOffset",
                    ].includes(p),
                ),
              ),
          ),
        ),
      ],
      infinite: anims.some(
        (a) => a.effect?.getComputedTiming().iterations === Infinity,
      ),
    };
  });
}

test("hero H1 has no animation or transition in any motion state", async ({
  browser,
}) => {
  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    const context = await browser.newContext({ reducedMotion });
    const page = await context.newPage();
    await page.goto("/en/");
    const h1 = page.locator("h1#hero-title");
    await expect(h1).toBeVisible();
    const state = await h1.evaluate((el) => {
      const cs = getComputedStyle(el);
      return {
        animationName: cs.animationName,
        transitionProperty: cs.transitionProperty,
        transitionDuration: cs.transitionDuration,
        opacity: cs.opacity,
        visibility: cs.visibility,
        running: el.getAnimations({ subtree: true }).length,
      };
    });
    expect(state.animationName).toBe("none");
    const durations = state.transitionDuration
      .split(",")
      .map((d) => Number.parseFloat(d));
    const gated = state.transitionProperty
      .split(",")
      .map((p) => p.trim())
      .filter(
        (p, i) =>
          ["all", "opacity", "transform", "visibility"].includes(p) &&
          (durations[i % durations.length] ?? 0) > 0.0001,
      );
    // The LCP never transitions opacity/transform/visibility. A 0 s default or
    // the global reduced-motion 0.01 ms floor is not motion.
    expect(gated, state.transitionProperty).toEqual([]);
    expect(state.opacity).toBe("1");
    expect(state.visibility).toBe("visible");
    expect(state.running).toBe(0);
    await context.close();
  }
});

test("reduced motion renders the full home at t=0", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("/en/", { waitUntil: "commit" });
  await page.waitForLoadState("domcontentloaded");
  await expect(page.locator("h1#hero-title")).toBeVisible();
  await expect(page.locator("section.logbook")).toBeVisible();
  await expect(page.locator("article.entry--lead")).toBeVisible();
  await expect(page.locator("h2#product-house-title")).toBeVisible();
  await expect(
    page.locator('a.btn[href="https://yenlume.blueskyzlabs.com/dung-thu"]'),
  ).toBeVisible();
  await expect(
    page.locator('section.logbook a.link[href="/en/verify/"]'),
  ).toBeVisible();
  // The home ships no animation system: nothing is armed or hidden at t=0.
  expect((await animationReport(page)).count).toBe(0);
  await context.close();
});

test("no-JS renders the same content and actions", async ({ browser }) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto("/en/");
  const h1 = page.locator("h1#hero-title");
  await expect(h1).toBeVisible();
  await expect(h1).toHaveText(
    "BlueSkyz Labs makes software for everyday life.",
  );
  await expect(page.locator("section.logbook")).toBeVisible();
  await expect(page.locator("article.entry--lead")).toBeVisible();
  await expect(page.locator("h2#product-house-title")).toBeVisible();
  const cta = page.locator(
    'a.btn[href="https://yenlume.blueskyzlabs.com/dung-thu"]',
  );
  await expect(cta).toBeVisible();
  await expect(cta).toHaveText("Try YENLUME");
  await expect(
    page.locator('section.logbook a.link[href="/en/products/sotro/"]'),
  ).toBeVisible();
  await expect(
    page.locator('section.logbook a.link[href="/en/verify/"]'),
  ).toBeVisible();
  expect((await animationReport(page)).count).toBe(0);
  await context.close();
});

test("motion adds no layout shift", async ({ browser }) => {
  const measure = async (reducedMotion: "no-preference" | "reduce") => {
    const context = await browser.newContext({ reducedMotion });
    const page = await context.newPage();
    await page.addInitScript(() => {
      (window as unknown as { __cls: number }).__cls = 0;
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as unknown as {
          value: number;
          hadRecentInput: boolean;
        }[]) {
          if (!entry.hadRecentInput)
            (window as unknown as { __cls: number }).__cls += entry.value;
        }
      }).observe({ type: "layout-shift", buffered: true });
    });
    await page.goto("/en/");
    await page.waitForTimeout(1600);
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(900);
    const cls = await page.evaluate(
      () => (window as unknown as { __cls: number }).__cls,
    );
    await context.close();
    return cls;
  };
  const withMotion = await measure("no-preference");
  const withoutMotion = await measure("reduce");
  expect(withMotion).toBeLessThanOrEqual(0.05);
  expect(withMotion).toBeLessThanOrEqual(withoutMotion + 0.005);
});
