import { expect, test, type Page } from "@playwright/test";
import { hasPublicProducts } from "./product-helpers.ts";

/**
 * v8 W2 — Home logbook: one masthead H1, a lead entry with valid CTAs,
 * accessible links in main, bounded height, no horizontal overflow.
 *
 * Negative proof: the link checker below is also run against a page that has
 * been deliberately broken (a link without an accessible name) and must report
 * the defect. `V8_HOME_BREAK=1` additionally breaks the page inside the
 * positive tests so the failing output can be shown in the PR.
 */

const LANGS = ["en", "vi", "zh", "zh-hant"] as const;
type Lang = (typeof LANGS)[number];

const heroTitles: Partial<Record<Lang, string>> = {
  en: "BlueSkyz Labs makes software for everyday life.",
  vi: "BlueSkyz Labs làm phần mềm cho việc đời thường.",
};

const ctaLabels: Record<Lang, string> = {
  en: "Try YENLUME",
  vi: "Dùng thử YENLUME",
  zh: "试用 YENLUME",
  "zh-hant": "試用 YENLUME",
};

/** Visible links in main that lack an accessible name or a valid destination. */
async function linkIssues(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const issues: string[] = [];
    for (const a of Array.from(document.querySelectorAll("main a[href]"))) {
      const el = a as HTMLAnchorElement;
      if (el.getClientRects().length === 0) continue;
      const name =
        (el.textContent ?? "").trim() ||
        (el.getAttribute("aria-label") ?? "").trim();
      const href = el.getAttribute("href") ?? "";
      if (!name) issues.push(`no accessible name: ${href}`);
      else if (!/^(https:\/\/|\/|#)/.test(href))
        issues.push(`invalid destination: ${href}`);
    }
    return issues;
  });
}

async function breakLink(page: Page) {
  await page.evaluate(() => {
    const a = document.createElement("a");
    a.setAttribute("href", "/en/verify/");
    a.textContent = " ";
    a.style.display = "inline-block";
    a.style.width = "1em";
    a.style.height = "1em";
    document.querySelector("main .logbook")!.appendChild(a);
  });
}

/** WCAG contrast ratio between an element's text color and its background. */
async function contrastRatio(page: Page, selector: string): Promise<number> {
  return page.evaluate((sel) => {
    const el = document.querySelector(sel) as HTMLElement | null;
    if (!el) return 0;
    const parse = (value: string): number[] => {
      const m = value.match(/rgba?\(([^)]+)\)/);
      if (!m) return [255, 255, 255, 1];
      return m[1].split(",").map((p) => parseFloat(p));
    };
    const luminance = (rgb: number[]): number => {
      const f = (v: number) => {
        const s = v / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
    };
    const fg = parse(getComputedStyle(el).color);
    let bg: number[] = [255, 255, 255, 0];
    let node: HTMLElement | null = el;
    while (node) {
      const c = parse(getComputedStyle(node).backgroundColor);
      if ((c[3] ?? 1) > 0) {
        bg = c;
        break;
      }
      node = node.parentElement;
    }
    const l1 = luminance(fg) + 0.05;
    const l2 = luminance(bg) + 0.05;
    return Math.max(l1, l2) / Math.min(l1, l2);
  }, selector);
}

for (const lang of LANGS) {
  test(`/${lang}/ home has exactly one H1, the masthead title`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/`);
    await expect(page.locator("h1")).toHaveCount(1);
    const h1 = page.locator("main .masthead h1#hero-title.type-d1");
    await expect(h1).toBeVisible();
    const expected = heroTitles[lang];
    if (expected) await expect(h1).toHaveText(expected);
    else
      expect(((await h1.textContent()) ?? "").trim().length).toBeGreaterThan(0);
    await expect(page.locator("main section.masthead")).toHaveAttribute(
      "aria-labelledby",
      "hero-title",
    );
  });
}

for (const lang of LANGS) {
  for (const width of [320, 390, 1280]) {
    test(`/${lang}/ at ${width}: no horizontal scroll`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.goto(`/${lang}/`);
      const overflow = await page.evaluate(
        () =>
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth,
      );
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test("/en/ at 1440: the lead CTA is in the first viewport", async ({
  page,
}) => {
  test.skip(!hasPublicProducts, "No published hero product is available");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/");
  const box = await page
    .locator("main .logbook .entry--lead .actions a.btn")
    .boundingBox();
  expect(box).not.toBeNull();
  expect(box!.y + box!.height).toBeLessThanOrEqual(900);
});

test("/en/ at 390: the lead CTA is inside two viewports", async ({ page }) => {
  test.skip(!hasPublicProducts, "No published hero product is available");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/");
  const box = await page
    .locator("main .logbook .entry--lead .actions a.btn")
    .boundingBox();
  expect(box).not.toBeNull();
  expect(box!.y + box!.height).toBeLessThanOrEqual(844 * 2);
});

for (const lang of LANGS) {
  test(`/${lang}/ lead entry links to YENLUME and its product profile`, async ({
    page,
  }) => {
    test.skip(!hasPublicProducts, "No published hero product is available");
    await page.goto(`/${lang}/`);
    const lead = page.locator("main .logbook article.entry--lead");
    await expect(lead).toHaveCount(1);
    await expect(lead.locator("h2#product-house-title.type-d2")).toBeVisible();
    await expect(lead.locator(".entry-date")).toBeVisible();
    await expect(lead.locator(".lead")).toBeVisible();
    await expect(lead.locator(".meta-line")).toBeVisible();
    const cta = lead.locator(".actions a.btn");
    await expect(cta).toHaveAttribute(
      "href",
      "https://yenlume.blueskyzlabs.com/dung-thu",
    );
    await expect(cta).toHaveText(ctaLabels[lang]);
    await expect(
      lead.locator(`.actions a.link[href="/${lang}/products/sotro/"]`),
    ).toBeVisible();
    const img = lead.locator(".band-wrap img");
    await expect(img).toBeVisible();
    expect(await img.getAttribute("src")).toContain(
      "/images/home/phong-sang-480.webp",
    );
    expect(
      ((await img.getAttribute("alt")) ?? "").trim().length,
    ).toBeGreaterThan(0);
    await expect(lead.locator(".caption")).toBeVisible();
  });
}

for (const lang of LANGS) {
  test(`/${lang}/ logbook lists the entries and links to verify`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/`);
    const entries = page.locator("main .logbook article.entry");
    expect(await entries.count()).toBeGreaterThanOrEqual(3);
    await expect(page.locator("main .logbook article.entry--lead")).toHaveCount(
      1,
    );
    await expect(page.locator("main .logbook .entry .status")).toHaveCount(2);
    if (lang === "en")
      await expect(
        page.locator("main .logbook .entry .status").first(),
      ).toContainText("in development");
    await expect(
      page.locator(`main .logbook a[href="/${lang}/verify/"]`),
    ).toBeVisible();
    await expect(page.locator("#logbook-label.section-label")).toBeVisible();
    await expect(page.locator("main section.logbook")).toHaveAttribute(
      "aria-labelledby",
      "logbook-label",
    );
  });
}

for (const lang of LANGS) {
  test(`/${lang}/ links in main have accessible names and valid destinations`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/${lang}/`);
    if (process.env.V8_HOME_BREAK) await breakLink(page);
    expect(await linkIssues(page)).toEqual([]);
  });
}

// Bounded home height: about three and a half desktop screens.
test("/en/ at 1440: page height stays within 3250px", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/");
  const height = await page.evaluate(
    () => document.documentElement.scrollHeight,
  );
  expect(height).toBeLessThanOrEqual(3250);
});

test("negative proof: a link without an accessible name is detected", async ({
  page,
}) => {
  await page.goto("/en/");
  expect(await linkIssues(page)).toEqual([]);
  await breakLink(page);
  const issues = await linkIssues(page);
  expect(issues).toHaveLength(1);
  expect(issues[0]).toContain("/en/verify/");
});

test("/en/ renders fully with reduced motion at 320px", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 320, height: 844 });
  await page.goto("/en/");
  await expect(page.locator("h1#hero-title")).toBeVisible();
  await expect(
    page.locator("main .logbook .entry--lead .actions a.btn"),
  ).toBeVisible();
  const overflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  test("/en/ renders fully without JavaScript", async ({ page }) => {
    await page.goto("/en/");
    await expect(page.locator("h1#hero-title")).toBeVisible();
    await expect(
      page.locator("main .logbook article.entry--lead"),
    ).toBeVisible();
    await expect(
      page.locator("main .logbook a[href='/en/verify/']"),
    ).toBeVisible();
  });
});

for (const scheme of ["light", "dark"] as const) {
  test(`/en/ in the ${scheme} scheme keeps the masthead readable`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/en/");
    // The display H1 is large text (>= 24px): WCAG large-text minimum is 3:1.
    expect(await contrastRatio(page, "#hero-title")).toBeGreaterThanOrEqual(3);
    // The tagline is body-size text: WCAG AA minimum is 4.5:1.
    expect(
      await contrastRatio(page, ".masthead .tagline"),
    ).toBeGreaterThanOrEqual(4.5);
  });
}
