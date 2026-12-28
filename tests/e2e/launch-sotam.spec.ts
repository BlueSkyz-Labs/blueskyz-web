import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

/** The Sổ Tâm page: a book to choose, a page to try, a year to walk. */
const LANGS = ["en", "vi", "zh", "zh-hant"] as const;
const url = (lang: string) => `/${lang}/products/sotam/`;
const LINE = "Chiều nay trời nhiều gió.";

for (const lang of LANGS) {
  test(`${lang}: the app opens from one primary action`, async ({ page }) => {
    await page.goto(url(lang));
    const primary = page.locator("[data-primary-action]");
    await expect(primary).toHaveCount(1);
    await expect(primary).toHaveAttribute(
      "href",
      "https://sotam.blueskyzlabs.com/",
    );
    await expect(page.locator("h1")).toHaveText("Sổ Tâm");
    await expect(page.locator("main")).not.toContainText(/\{term\}|undefined/);
    const width = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      document.documentElement.clientWidth,
    ]);
    expect(width[0]).toBeLessThanOrEqual(width[1] ?? 0);
  });
}

for (const [lang, app] of [
  ["en", "en"],
  ["vi", "vi"],
  ["zh", "zh-Hans"],
  ["zh-hant", "zh-Hant"],
] as const) {
  test(`${lang}: the sample year and the letter open in the reader's language`, async ({
    page,
  }) => {
    await page.goto(url(lang));
    const origin = "https://sotam.blueskyzlabs.com";
    await expect(
      page.locator(`article a[href="${origin}/demo/?lang=${app}"]`),
    ).toBeVisible();
    await expect(
      page.locator(`article a[href="${origin}/feedback/?lang=${app}"]`),
    ).toBeVisible();
    // Five craft covers, each with its own picture and the craft it follows.
    const covers = page.locator(".nb-craft img");
    await expect(covers).toHaveCount(5);
    for (const cover of await covers.all()) {
      await cover.scrollIntoViewIfNeeded();
      await expect
        .poll(() =>
          cover.evaluate((img) => (img as HTMLImageElement).naturalWidth),
        )
        .toBeGreaterThan(0);
    }
  });
}

test("another book is one key away and only the chosen cover shows", async ({
  page,
}) => {
  await page.goto(url("vi"));
  const covers = page.locator(".nb-cover img:visible");
  await expect(covers).toHaveCount(1);
  await expect(covers).toHaveAttribute("data-cover", "reu");
  await page.locator("#nb-reu").focus();
  await page.keyboard.press("ArrowRight");
  await expect(covers).toHaveAttribute("data-cover", "son");
  await expect(page.locator("[data-notebook-year]")).toHaveText(
    String(new Date().getFullYear()),
  );
});

test("a line becomes a closed page, and nothing is stored or sent", async ({
  page,
}) => {
  const sent: string[] = [];
  page.on("request", (request) => {
    const body = `${decodeURIComponent(request.url())} ${request.postData() ?? ""}`;
    if (body.includes("nhiều gió")) sent.push(request.url());
  });
  await page.goto(url("vi"));
  const root = page.locator("[data-notebook-try]");
  await root.scrollIntoViewIfNeeded();
  await expect(root).toHaveAttribute("data-state", "open");

  // An empty page does not close; it says why and gives the pen back.
  await root.locator("[data-try-close]").click();
  await expect(root.locator("[data-try-status]")).not.toBeEmpty();
  await expect(root.locator("[data-try-field]")).toBeFocused();

  await root.locator("[data-try-field]").fill(`${LINE} <b>x</b>`);
  await root.locator("[data-try-close]").click();
  await expect(root).toHaveAttribute("data-state", "closed");
  await expect(root.locator("[data-try-kept]")).toHaveText(`${LINE} <b>x</b>`);
  await expect(root.locator("[data-try-closed]")).toBeFocused();
  await expect(root.locator("[data-try-figures] path")).toHaveCount(4);
  await expect
    .poll(() =>
      root
        .locator("[data-try-scene]")
        .evaluate((img) => (img as HTMLImageElement).naturalWidth),
    )
    .toBeGreaterThan(0);
  const stored = await page.evaluate(
    () => JSON.stringify(localStorage) + JSON.stringify(sessionStorage),
  );
  expect(stored).not.toContain("nhiều gió");
  expect(sent).toEqual([]);

  await root.locator("[data-try-again]").click();
  await expect(root.locator("[data-try-field]")).toHaveValue("");
  await expect(root.locator("[data-try-field]")).toBeFocused();
});

test("the picture and the seal follow the visitor's own date", async ({
  page,
}) => {
  for (const [iso, term] of [
    ["2026-02-04T10:00:00", "lap-xuan"],
    ["2026-06-21T10:00:00", "ha-chi"],
    ["2026-12-28T10:00:00", "dong-chi"],
  ] as const) {
    await page.clock.setFixedTime(new Date(iso));
    await page.goto(url("vi"));
    await page.locator("[data-notebook-try]").scrollIntoViewIfNeeded();
    await expect(page.locator("[data-try-scene]")).toHaveAttribute(
      "src",
      new RegExp(`term-${term}-day\\.webp$`),
    );
  }
});

test("scrolling walks the year and turns ink to colour", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(url("vi"));
  const year = page.locator("[data-notebook-painting]");
  await expect(year).toHaveAttribute("data-motion", "true");
  const paint = () =>
    year.evaluate((el) => parseFloat(el.style.getPropertyValue("--paint")));
  const before = await paint();
  await year.evaluate((el) =>
    scrollTo(0, el.getBoundingClientRect().bottom + scrollY - innerHeight),
  );
  await expect.poll(paint).toBeGreaterThan(before + 40);
  await expect(year.locator("[data-year-month][data-on]")).toHaveCount(12);
});

test("reduced motion keeps the painting as a plain strip", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url("vi"));
  const year = page.locator("[data-notebook-painting]");
  await expect(year).not.toHaveAttribute("data-motion", "true");
  await expect(year.locator(".nb-window")).toHaveCSS("overflow-x", "auto");
});

test("without JavaScript the page still leads to the real book", async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(url("vi"));
  await expect(page.locator("[data-try-close]")).toBeHidden();
  await expect(page.locator("[data-try-field]")).toBeHidden();
  await expect(page.locator(".nb-btn--open")).toBeVisible();
  await context.close();
});

for (const colorScheme of ["light", "dark"] as const) {
  test(`no accessibility violations, ${colorScheme}, page open and closed`, async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
    await page.goto(url("vi"));
    const scan = async () =>
      (
        await new AxeBuilder({ page }).include("article").analyze()
      ).violations.map(
        (v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`,
      );
    expect(await scan()).toEqual([]);
    await page.locator("[data-try-field]").fill(LINE);
    await page.locator("[data-try-close]").click();
    expect(await scan()).toEqual([]);
  });
}
