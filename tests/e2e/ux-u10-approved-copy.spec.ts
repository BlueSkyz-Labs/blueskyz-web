import { expect, test } from "@playwright/test";

/**
 * UX-U10: Owner-approved copy. Asserts the current home H1 and logbook
 * entries render. zh/zh-hant lines are NOT VERIFIED pending native review.
 */
const NEW_H1 =
  "Chúng tôi làm những sản phẩm thông minh, giúp mọi người làm việc nhẹ nhàng và hiệu quả hơn.";

test.describe("U10 home H1 and logbook copy", () => {
  test("VI home: approved H1, lead YENLUME entry, entries, verify link", async ({
    page,
  }) => {
    await page.goto("/vi/");
    await expect(page.locator("h1")).toHaveCount(1);
    const hero = page.locator("h1#hero-title");
    await expect(hero).toHaveText(
      "BlueSkyz Labs làm phần mềm cho việc đời thường.",
    );
    await expect(hero).toHaveClass(/type-d1/);
    await expect(page.locator("main section.masthead p.tagline")).toBeVisible();
    const logbook = page.locator("main section.logbook");
    await expect(logbook.locator("#logbook-label")).toBeVisible();
    // The lead product name comes from the registry, so it is matched, not pinned.
    const lead = logbook.locator("article.entry--lead");
    await expect(lead.locator("h2#product-house-title")).toContainText(
      /YENLUME/,
    );
    await expect(
      lead.getByRole("link", { name: "Dùng thử YENLUME" }),
    ).toHaveAttribute("href", "https://yenlume.blueskyzlabs.com/dung-thu");
    await expect(lead.locator('a[href="/vi/products/sotro/"]')).toBeVisible();
    await expect(lead.locator(".band-wrap img")).toHaveAttribute(
      "src",
      "/images/home/phong-sang-480.webp",
    );
    await expect(
      logbook.getByRole("heading", { name: /Sổ Tâm/ }),
    ).toBeVisible();
    await expect(
      logbook.getByRole("heading", { name: /Vững Tay Lái/ }),
    ).toBeVisible();
    await expect(logbook.locator("article.entry span.status")).toHaveCount(2);
    await expect(logbook.locator('a[href="/vi/verify/"]')).toHaveCount(1);
    // The footer carries no slogan.
    await expect(page.getByRole("contentinfo")).not.toContainText(
      "Trí tuệ. Tầm nhìn. Tác động.",
    );
    const nav = page.getByRole("navigation");
    await expect(
      nav.getByRole("link", { name: "Kiểm chứng" }).first(),
    ).toBeVisible();
  });

  test("EN home: approved H1 with exactly one heading", async ({ page }) => {
    await page.goto("/en/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("h1#hero-title")).toHaveText(
      "BlueSkyz Labs makes software for everyday life.",
    );
  });

  for (const lang of ["en", "vi", "zh", "zh-hant"] as const) {
    test(`/${lang}/ home renders masthead and logbook with one H1`, async ({
      page,
    }) => {
      await page.goto(`/${lang}/`);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1#hero-title")).toBeVisible();
      await expect(page.locator("main section.masthead")).toBeVisible();
      await expect(page.locator("main section.logbook")).toBeVisible();
    });
  }
});

test("VI about lede agrees with the home H1", async ({ page }) => {
  await page.goto("/vi/about/");
  await expect(page.locator("main")).toContainText(NEW_H1);
  await expect(page.locator("main")).not.toContainText("làm chủ");
});

test("VI verify page is titled Kiểm chứng", async ({ page }) => {
  await page.goto("/vi/verify/");
  await expect(page).toHaveTitle(/^Kiểm chứng/);
  await expect(page.locator("h1")).toHaveText("Kiểm chứng");
  await expect(page.locator("body")).not.toContainText("Xác minh");
});

// G6 (Owner 2026-10-20): the separate prose paragraph is gone; both profiles
// keep their single Availability line. Experience wave E (EX-01): the contact
// clause of the 2026-10-15 preview note ("Get in touch") is now the secondary
// button beside the primary action, with the same text and destination.
const OLD_PROSE = {
  en: "Not yet open for sign-up or download. Check this page for updates, or get in touch.",
  vi: "Chưa mở đăng ký hoặc tải về. Bạn có thể theo dõi trang này, hoặc liên hệ với chúng tôi.",
  zh: "目前尚未开放注册或下载。请关注本页更新，或与我们联系。",
  "zh-hant": "目前尚未開放註冊或下載。歡迎持續關注本頁，或與我們聯絡。",
} as const;
const CONTACT = {
  en: "Get in touch",
  vi: "Liên hệ với chúng tôi",
  zh: "与我们联系",
  "zh-hant": "與我們聯絡",
} as const;

for (const lang of Object.keys(CONTACT) as (keyof typeof CONTACT)[]) {
  for (const [slug, text, state] of [
    ["sotro", CONTACT[lang], "web-preview"],
    ["sotam", CONTACT[lang], "closed"],
  ] as const) {
    test(`/${lang}/products/${slug}/ shows its ${state} note linking to Contact`, async ({
      page,
    }) => {
      await page.goto(`/${lang}/products/${slug}/`);
      const note = page.locator("[data-interim-note]");
      await expect(note).toHaveCount(1);
      await expect(note).toHaveText(text);
      await expect(note).toHaveAttribute("data-interim-state", state);
      await expect(note).toHaveAttribute("href", `/${lang}/contact/`);
      await expect(note).toHaveAttribute("data-button-variant", "secondary");
      await expect(page.locator("[data-app-access] a")).toHaveCount(0);
      await expect(page.locator("main")).not.toContainText(
        /waitlist|danh sách chờ|候補|等候名單/i,
      );
      // The old prose paragraph is gone; an open preview must not say it is
      // closed for sign-up.
      await expect(page.locator("main")).not.toContainText(OLD_PROSE[lang]);
    });
  }
}

test("zh-hant support uses 電子郵件信箱, not 郵箱", async ({ page }) => {
  await page.goto("/zh-hant/support/");
  await expect(page.locator("main")).not.toContainText("郵箱");
});
