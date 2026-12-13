import { expect, test, type Page } from "@playwright/test";

/**
 * Home masthead + logbook and About hero (Owner 2026-11-10).
 *
 * The home opens on a single masthead H1 and a logbook whose entries carry
 * real link destinations, holds its width from phone to desktop, and renders
 * without JavaScript. About opens on one ink band that carries the page
 * title, mission, founder identity and operating year. These tests pin the
 * structure; the copy itself is pinned by its own specs.
 */
const LANGS = ["en", "vi", "zh", "zh-hant"] as const;

const overflow = (page: Page) =>
  page.evaluate(
    () =>
      document.documentElement.scrollWidth -
      document.documentElement.clientWidth,
  );

const contrastRatio = (fg: string, bg: string) => {
  const lum = (rgb: string) => {
    const [r, g, b] = rgb
      .match(/[\d.]+/g)!
      .slice(0, 3)
      .map((v) => {
        const c = Number(v) / 255;
        return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const [hi, lo] = [lum(fg), lum(bg)].sort((a, b) => b - a);
  return (hi + 0.05) / (lo + 0.05);
};

for (const lang of LANGS) {
  test(`/${lang}/ opens on one masthead H1 and a labelled logbook`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/`);
    await expect(page.locator("main#main-content")).toHaveCount(1);
    await expect(page.locator("h1")).toHaveCount(1);
    const masthead = page.locator("main section.masthead");
    await expect(masthead).toHaveCount(1);
    await expect(masthead).toHaveAttribute("aria-labelledby", "hero-title");
    const h1 = masthead.locator("h1#hero-title.type-d1");
    await expect(h1).toHaveCount(1);
    await expect(h1).not.toHaveText("");
    await expect(masthead.locator("p.tagline")).toHaveCount(1);
    const logbook = page.locator("main section.logbook");
    await expect(logbook).toHaveCount(1);
    await expect(logbook).toHaveAttribute("aria-labelledby", "logbook-label");
    await expect(logbook.locator("#logbook-label.section-label")).toHaveCount(
      1,
    );
    await expect(logbook.locator("article.entry--lead")).toHaveCount(1);
    expect(
      await logbook.locator("article.entry").count(),
    ).toBeGreaterThanOrEqual(3);
    await expect(logbook.locator("article.entry .status")).toHaveCount(2);
  });

  test(`/${lang}/ lead logbook entry carries the YENLUME CTA, profile link and band image`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/`);
    const lead = page.locator("section.logbook article.entry--lead");
    await expect(lead.locator(".entry-date")).toHaveCount(1);
    await expect(lead.locator("h2#product-house-title.type-d2")).toHaveCount(1);
    const cta = lead.locator(".actions a.btn");
    await expect(cta).toHaveCount(1);
    await expect(cta).toHaveAttribute(
      "href",
      "https://yenlume.blueskyzlabs.com/dung-thu",
    );
    await expect(cta).not.toHaveText("");
    const profile = lead.locator(".actions a.link");
    await expect(profile).toHaveAttribute("href", `/${lang}/products/sotro/`);
    await expect(profile).not.toHaveText("");
    const band = lead.locator(".band-wrap img");
    await expect(band).toHaveCount(1);
    await expect(band).toHaveAttribute(
      "src",
      "/images/home/phong-sang-480.webp",
    );
    await expect(lead.locator("p.caption")).toHaveCount(1);
  });

  test(`/${lang}/ logbook links have valid destinations and accessible names`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/`);
    const links = page.locator("main section.logbook a");
    expect(await links.count()).toBeGreaterThanOrEqual(4);
    const hrefs = await links.evaluateAll((all) =>
      all.map((a) => (a.getAttribute("href") ?? "").trim()),
    );
    expect(hrefs).toContain("https://yenlume.blueskyzlabs.com/dung-thu");
    expect(hrefs).toContain(`/${lang}/products/sotro/`);
    expect(hrefs).toContain(`/${lang}/verify/`);
    const unnamed = await links.evaluateAll(
      (all) =>
        all.filter(
          (a) =>
            (a.textContent ?? "").trim().length === 0 &&
            (a.getAttribute("aria-label") ?? "").trim().length === 0,
        ).length,
    );
    expect(unnamed).toBe(0);
    const internal = hrefs.filter((h) => h.startsWith("/"));
    for (const href of internal) {
      const ok = await page.evaluate(
        async (h) => (await fetch(h)).status < 400,
        href,
      );
      expect(ok, href).toBe(true);
    }
  });

  test(`/${lang}/ holds its width from 320px to 1280px`, async ({ page }) => {
    for (const width of [320, 390, 1280]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`/${lang}/`);
      expect(
        await overflow(page),
        `overflow at ${width}px`,
      ).toBeLessThanOrEqual(0);
    }
  });

  test(`/${lang}/ display headings use Noto Serif Display 300 and step up above 400px`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/`);
    for (const selector of ["h1.type-d1", "section.logbook h2.type-d2"]) {
      const font = await page
        .locator(selector)
        .first()
        .evaluate((el) => {
          const cs = getComputedStyle(el);
          return { family: cs.fontFamily, weight: Number(cs.fontWeight) };
        });
      // CJK never loads the web display face (display-type.css).
      if (lang === "en" || lang === "vi") {
        expect(font.family, selector).toContain("Noto Serif Display");
        expect(font.weight, selector).toBe(300);
      } else {
        expect(font.family, selector).not.toContain("Noto Serif Display");
      }
    }
    // 320px narrows the H1 to 24px; from 390px the display minimum is 28px.
    await page.setViewportSize({ width: 320, height: 900 });
    const narrow = await page
      .locator("h1.type-d1")
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(narrow).toBe(24);
    await page.setViewportSize({ width: 390, height: 900 });
    const small = await page
      .locator("h1.type-d1")
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(small).toBe(32);
    await page.setViewportSize({ width: 1280, height: 900 });
    const large = await page
      .locator("h1.type-d1")
      .evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
    expect(large).toBeGreaterThan(24);
  });

  test(`/${lang}/about/ opens on one band with title, mission, founder and year`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/about/`);
    const hero = page.locator("section[data-about-hero]");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(hero.locator("h1")).toHaveCount(1);
    await expect(hero.locator("[data-about-mission] h2")).toHaveCount(1);
    await expect(hero.locator("[data-about-founder] h2")).toHaveCount(1);
    await expect(
      hero.locator("[data-organization-founding-year] time"),
    ).toHaveAttribute("datetime", /^\d{4}$/);
    for (const width of [390, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      expect(await overflow(page), `overflow at ${width}`).toBeLessThanOrEqual(
        0,
      );
    }
  });
}

test("masthead and logbook text clear AA contrast in light and dark themes", async ({
  page,
}) => {
  for (const colorScheme of ["light", "dark"] as const) {
    await page.emulateMedia({ colorScheme });
    await page.goto("/en/");
    for (const selector of [
      "section.masthead h1",
      "section.logbook .section-label",
      "section.logbook h2",
    ]) {
      const { fg, bg } = await page
        .locator(selector)
        .first()
        .evaluate((el) => {
          let node: Element | null = el;
          let bg = "";
          while (node) {
            const c = getComputedStyle(node).backgroundColor;
            if (c && !c.endsWith(", 0)")) {
              bg = c;
              break;
            }
            node = node.parentElement;
          }
          return { fg: getComputedStyle(el).color, bg };
        });
      expect(
        contrastRatio(fg, bg || "rgb(255, 255, 255)"),
        `${colorScheme} ${selector}`,
      ).toBeGreaterThanOrEqual(4.5);
    }
  }
});

test.describe("without JavaScript and with reduced motion", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });

  test("the home masthead and logbook still render", async ({ page }) => {
    await page.goto("/en/");
    await expect(page.locator("main#main-content")).toHaveCount(1);
    await expect(page.locator("h1#hero-title")).toHaveCount(1);
    await expect(
      page.locator("section.logbook article.entry--lead"),
    ).toHaveCount(1);
    await expect(
      page.locator("section.logbook a[href='/en/verify/']"),
    ).toHaveCount(1);
  });
});
