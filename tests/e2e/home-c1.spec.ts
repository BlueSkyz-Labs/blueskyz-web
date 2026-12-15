import { expect, test } from "@playwright/test";

test("homepage leads with a single display headline", async ({ page }) => {
  await page.goto("/en/");
  const h1 = page.getByRole("heading", { level: 1 });
  await expect(h1).toHaveCount(1);
  await expect(h1).toHaveText(
    "BlueSkyz Labs makes software for everyday life.",
  );
  await expect(page.locator("main section.masthead .tagline")).toBeVisible();
  // Retired hero positioning copy must stay off the home.
  await expect(page.getByText(/We build intelligent products/i)).toHaveCount(0);
  await expect(
    page.getByText(/Quiet luxury|digital atelier|Savile Row|Selected works/i),
  ).toHaveCount(0);
});

for (const width of [320, 390, 1280]) {
  test(`${width}px homepage has no horizontal overflow`, async ({ page }) => {
    await page.setViewportSize({ width, height: 720 });
    await page.goto("/en/");
    expect(
      await page.evaluate(
        () =>
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
      ),
    ).toBe(false);
  });
}

test("homepage logbook lists the house entries", async ({ page }) => {
  await page.goto("/en/");
  const logbook = page.locator("main section.logbook");
  await expect(logbook).toBeVisible();
  await expect(logbook).toHaveAttribute("aria-labelledby", "logbook-label");
  await expect(page.locator("#logbook-label")).toBeVisible();

  const entries = logbook.locator("article.entry");
  await expect(entries).toHaveCount(4);
  await expect(entries.first()).toHaveClass(/entry--lead/);
  await expect(logbook.getByRole("heading", { level: 2 })).toHaveCount(4);

  const lead = entries.first();
  await expect(lead.locator("#product-house-title")).toContainText("YENLUME");
  await expect(lead.locator("p.lead")).toBeVisible();
  await expect(lead.locator("p.meta-line")).toBeVisible();
  await expect(lead.locator("time")).toHaveCount(1);
  await expect(lead.locator(".band-wrap img")).toHaveAttribute(
    "src",
    "/images/home/phong-sang-480.webp",
  );
  await expect(lead.locator(".band-wrap img")).toBeVisible();
  await expect(lead.locator("p.caption")).toBeVisible();

  const cta = lead.locator("a.btn");
  await expect(cta).toHaveAttribute(
    "href",
    "https://yenlume.blueskyzlabs.com/dung-thu",
  );
  await expect(cta).toHaveAccessibleName("Try YENLUME");
  await expect(
    lead.locator('a.link[href="/en/products/sotro/"]'),
  ).toBeVisible();

  const statuses = logbook.locator(".entry .status");
  await expect(statuses).toHaveCount(2);
  await expect(statuses.first()).toContainText("in development");

  await expect(logbook.locator('a[href="/en/verify/"]')).toBeVisible();
});

test("home links have a valid destination and an accessible name", async ({
  page,
}) => {
  await page.goto("/en/");
  const links = page.locator("main a[href]");
  const count = await links.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const link = links.nth(i);
    await expect(link).toHaveAttribute("href", /^(https:\/\/|\/)/);
    const name =
      (await link.getAttribute("aria-label")) ?? (await link.textContent());
    expect(name?.trim().length).toBeGreaterThan(0);
  }
});

const homeLocales: {
  lang: string;
  h1?: string;
  cta: string;
  dateSel: string;
}[] = [
  {
    lang: "en",
    h1: "BlueSkyz Labs makes software for everyday life.",
    cta: "Try YENLUME",
    dateSel: "time",
  },
  {
    lang: "vi",
    h1: "BlueSkyz Labs làm phần mềm cho việc đời thường.",
    cta: "Dùng thử YENLUME",
    dateSel: ".date-vi",
  },
  { lang: "zh", cta: "试用 YENLUME", dateSel: "time" },
  { lang: "zh-hant", cta: "試用 YENLUME", dateSel: "time" },
];

for (const { lang, h1, cta, dateSel } of homeLocales) {
  test(`/${lang}/ home renders the localized masthead and logbook`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/`);
    const h1Locator = page.getByRole("heading", { level: 1 });
    await expect(h1Locator).toHaveCount(1);
    if (h1) {
      await expect(h1Locator).toHaveText(h1);
    }
    await expect(page.locator("main a.btn")).toHaveAccessibleName(cta);
    await expect(
      page.locator("main section.logbook article.entry"),
    ).toHaveCount(4);
    await expect(page.locator(`article.entry--lead ${dateSel}`)).toHaveCount(1);
  });
}

test("homepage keeps the base layout landmarks", async ({ page }) => {
  await page.goto("/en/");
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("main")).toBeVisible();
  await expect(page.getByRole("contentinfo")).toBeVisible();
  await expect(page.locator("main section.masthead")).toBeVisible();
  await expect(page.locator("main section.logbook")).toBeVisible();
});

test("display headings use Noto Serif Display 300", async ({ page }) => {
  await page.goto("/en/");
  for (const selector of ["#hero-title", "#product-house-title"]) {
    const heading = page.locator(selector);
    await expect(heading).toBeVisible();
    expect(
      await heading.evaluate((node) => getComputedStyle(node).fontFamily),
    ).toContain("Noto Serif Display");
    expect(
      await heading.evaluate((node) => getComputedStyle(node).fontWeight),
    ).toBe("300");
  }
});

test("hero title is 24px at small widths and larger above 400px", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/en/");
  const small = await page
    .locator("#hero-title")
    .evaluate((node) => getComputedStyle(node).fontSize);
  expect(small).toBe("24px");
  await page.setViewportSize({ width: 1280, height: 720 });
  const large = await page
    .locator("#hero-title")
    .evaluate((node) => getComputedStyle(node).fontSize);
  expect(parseFloat(large)).toBeGreaterThan(24);
});

test("masthead keeps light text on its ink band in both themes", async ({
  page,
}) => {
  await page.goto("/en/");
  const title = page.locator("#hero-title");
  const read = () =>
    title.evaluate((node) => ({
      color: getComputedStyle(node).color,
      band: getComputedStyle(node.closest(".masthead")!).backgroundColor,
    }));
  await page.emulateMedia({ colorScheme: "light" });
  const light = await read();
  await page.emulateMedia({ colorScheme: "dark" });
  const dark = await read();
  await expect(title).toBeVisible();
  // The band is ink in both themes, so the porcelain text never changes.
  expect(light).toEqual({
    color: "rgb(247, 248, 250)",
    band: "rgb(11, 16, 32)",
  });
  expect(dark).toEqual(light);
});

test.describe("without JavaScript, with reduced motion", () => {
  test.use({ javaScriptEnabled: false, reducedMotion: "reduce" });

  test("homepage still renders the masthead and the logbook", async ({
    page,
  }) => {
    await page.goto("/en/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "BlueSkyz Labs makes software for everyday life.",
    );
    await expect(
      page.locator("main section.logbook article.entry"),
    ).toHaveCount(4);
    await expect(page.locator("main a.btn")).toBeVisible();
  });
});
