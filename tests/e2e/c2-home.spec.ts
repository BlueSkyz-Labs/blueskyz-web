import { expect, test, type Page } from "@playwright/test";
import { openVerifyLayer } from "./verify-helpers.ts";

/**
 * C2 — homepage masthead and logbook.
 * The homepage is a single static composition inside <main>: a masthead
 * (one H1 plus tagline) and a logbook of four entries (lead product, two
 * in-development products, verify). It needs no JavaScript and must hold up
 * in every locale, viewport, and color scheme.
 */
const LOCALES = [
  {
    path: "/en/",
    lang: "en",
    h1: "BlueSkyz Labs makes software for everyday life.",
    cta: "Try YENLUME",
  },
  {
    path: "/vi/",
    lang: "vi",
    h1: "BlueSkyz Labs làm phần mềm cho việc đời thường.",
    cta: "Dùng thử YENLUME",
  },
  { path: "/zh/", lang: "zh", h1: null, cta: "试用 YENLUME" },
  { path: "/zh-hant/", lang: "zh-hant", h1: null, cta: "試用 YENLUME" },
] as const;

const VIEWPORTS = [
  { name: "narrow", width: 320, height: 568 },
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1280, height: 900 },
];

async function expectHomeStructure(
  page: Page,
  locale: (typeof LOCALES)[number],
) {
  // Masthead: exactly one H1 on the page, inside a labelled section.
  await expect(page.locator("h1")).toHaveCount(1);
  const h1 = page.locator("h1#hero-title");
  await expect(h1).toBeVisible();
  if (locale.h1) {
    await expect(h1).toHaveText(locale.h1);
  } else {
    await expect(h1).toContainText("BlueSkyz Labs");
  }
  const masthead = page.locator("main section.masthead");
  await expect(masthead).toBeVisible();
  await expect(masthead).toHaveAttribute("aria-labelledby", "hero-title");
  await expect(masthead.locator(".tagline")).toBeVisible();

  // Logbook: labelled section with four entries, the first one the lead.
  const logbook = page.locator("main section.logbook");
  await expect(logbook).toBeVisible();
  await expect(logbook).toHaveAttribute("aria-labelledby", "logbook-label");
  await expect(page.locator("#logbook-label.section-label")).toBeVisible();
  await expect(logbook.locator("article.entry")).toHaveCount(4);
  await expect(logbook.locator("article.entry--lead")).toHaveCount(1);
  await expect(logbook.locator("h2.type-d2")).toHaveCount(4);

  // Lead entry: YENLUME heading, date, lead/meta copy, CTA + profile link,
  // band image with caption.
  const lead = logbook.locator("article.entry--lead");
  const leadHeading = lead.locator("h2#product-house-title");
  await expect(leadHeading).toBeVisible();
  await expect(leadHeading).toContainText("YENLUME");
  await expect(lead.locator(".entry-date")).toBeVisible();
  await expect(lead.locator(".lead")).toBeVisible();
  await expect(lead.locator(".meta-line")).toBeVisible();
  const actions = lead.locator(".actions");
  await expect(actions).toBeVisible();
  const cta = actions.locator(
    'a.btn[href="https://yenlume.blueskyzlabs.com/dung-thu"]',
  );
  await expect(cta).toBeVisible();
  await expect(cta).toHaveText(locale.cta);
  await expect(
    lead.locator(`a[href="/${locale.lang}/products/sotro/"]`),
  ).toBeVisible();
  await expect(
    lead.locator('img[src="/images/home/phong-sang-480.webp"]'),
  ).toBeVisible();
  await expect(lead.locator(".caption")).toBeVisible();

  // Entries 2–3 carry an in-development status; entry 4 links to verify.
  await expect(logbook.locator(".entry .status")).toHaveCount(2);
  await expect(
    logbook.locator(`a[href="/${locale.lang}/verify/"]`),
  ).toBeVisible();
}

async function expectSoundLinks(page: Page, locale: (typeof LOCALES)[number]) {
  const links = page.locator("main a[href]");

  // Every link in main has an accessible name.
  const nameless = await links.evaluateAll(
    (anchors) =>
      anchors.filter((a) => {
        const img = a.querySelector("img");
        const name =
          (a.textContent || "").trim() ||
          (a.getAttribute("aria-label") || "").trim() ||
          (img ? (img.getAttribute("alt") || "").trim() : "");
        return name.length === 0;
      }).length,
  );
  expect(nameless).toBe(0);

  // Every destination is either the known external product site or an
  // internal localized path, and every internal destination resolves.
  const hrefs = await links.evaluateAll((anchors) =>
    anchors.map((a) => a.getAttribute("href") || ""),
  );
  const internal = new Set<string>();
  for (const href of hrefs) {
    if (href === "https://yenlume.blueskyzlabs.com/dung-thu") continue;
    expect(href.startsWith(`/${locale.lang}/`), `unexpected href ${href}`).toBe(
      true,
    );
    internal.add(href);
  }
  for (const href of internal) {
    const response = await page.request.get(href);
    expect(response.ok(), `${href} responded ${response.status()}`).toBe(true);
  }
}

async function horizontalOverflow(page: Page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
}

async function h1ContrastRatio(page: Page) {
  return page.evaluate(() => {
    const el = document.querySelector("h1");
    if (!el) return 0;
    const parse = (s: string) => (s.match(/[\d.]+/g) || []).map(Number);
    const luminance = (rgb: number[]) => {
      const f = (v: number) => {
        const c = v / 255;
        return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * f(rgb[0]) + 0.7152 * f(rgb[1]) + 0.0722 * f(rgb[2]);
    };
    let bg = [255, 255, 255];
    let node: HTMLElement | null = el as HTMLElement;
    while (node) {
      const rgb = parse(getComputedStyle(node).backgroundColor);
      if (rgb.length === 4 ? rgb[3] > 0 : rgb.length === 3) {
        bg = rgb;
        break;
      }
      node = node.parentElement;
    }
    const l1 = luminance(parse(getComputedStyle(el).color));
    const l2 = luminance(bg);
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  });
}

for (const viewport of VIEWPORTS) {
  test.describe(`${viewport.name} (${viewport.width}px)`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    for (const locale of LOCALES) {
      test(`${locale.path} renders the masthead and logbook`, async ({
        page,
      }) => {
        await page.goto(locale.path);
        await expectHomeStructure(page, locale);
        await expectSoundLinks(page, locale);
      });

      test(`${locale.path} carries none of the retired home modules`, async ({
        page,
      }) => {
        // The old six-act modules (hero capture, flagship theatre, product
        // house, horizon sea) left with the previous home.
        await page.goto(locale.path);
        await expect(page.locator("main > section")).toHaveCount(2);
        await expect(page.locator("[data-flagship-theatre]")).toHaveCount(0);
        await expect(page.locator("[data-product-house]")).toHaveCount(0);
        await expect(page.locator("[data-product-card]")).toHaveCount(0);
        await expect(page.locator("[data-home-next-steps]")).toHaveCount(0);
        await expect(page.locator("[data-home-close]")).toHaveCount(0);
        await expect(page.locator("#flagship-theatre-title")).toHaveCount(0);
        await expect(page.locator("main [class*='horizon']")).toHaveCount(0);
      });

      test(`${locale.path} does not scroll sideways, even with enlarged text`, async ({
        page,
      }) => {
        await page.goto(locale.path);
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
        await page.addStyleTag({ content: "body { font-size: 200%; }" });
        expect(await horizontalOverflow(page)).toBeLessThanOrEqual(1);
      });
    }
  });
}

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce" });

  for (const locale of LOCALES) {
    test(`${locale.path} renders the full home without motion`, async ({
      page,
    }) => {
      await page.goto(locale.path);
      await expect(page.locator("h1#hero-title")).toBeVisible();
      await expect(page.locator("main .logbook article.entry")).toHaveCount(4);
    });
  }
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });

  for (const locale of LOCALES) {
    test(`${locale.path} renders the full home with JS disabled`, async ({
      page,
    }) => {
      await page.goto(locale.path);
      await expectHomeStructure(page, locale);
    });
  }
});

for (const scheme of ["light", "dark"] as const) {
  test.describe(`${scheme} color scheme`, () => {
    test.use({ colorScheme: scheme });

    for (const locale of LOCALES) {
      test(`${locale.path} keeps the H1 at >= 4.5:1 contrast`, async ({
        page,
      }) => {
        await page.goto(locale.path);
        expect(await h1ContrastRatio(page)).toBeGreaterThanOrEqual(4.5);
      });
    }
  });
}

test("exposes landmarks and exactly one H1", async ({ page }) => {
  await page.goto("/en/");
  await expect(page.getByRole("banner")).toHaveCount(1);
  const main = page.getByRole("main");
  await expect(main).toHaveCount(1);
  await expect(main).toHaveAttribute("id", "main-content");
  await expect(page.getByRole("contentinfo")).toHaveCount(1);
  await expect(page.locator("h1")).toHaveCount(1);
});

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
