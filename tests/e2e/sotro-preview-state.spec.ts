import { expect, test } from "@playwright/test";
import { webPreviewOpen } from "../../src/components/product/product-page-copy";

/**
 * Preview 2026-10-15: Sổ Trọ's web app is open as a preview (lifecycle beta,
 * availability preview, label "Preview"); Sổ Tâm stays in development. Every
 * preview surface derives from the registry through `webPreviewOpen`, and a
 * product that is not open keeps the closed wording.
 */
const LANGS = ["en", "vi", "zh", "zh-hant"] as const;

// Home logbook lead entry: the primary action to the live YENLUME app.
const TRY_LABEL = {
  en: "Try YENLUME",
  vi: "Dùng thử YENLUME",
  zh: "试用 YENLUME",
  "zh-hant": "試用 YENLUME",
} as const;

const OPEN_LABEL = {
  en: "open to everyone",
  vi: "đã mở cho mọi người",
  zh: "已开放使用",
  "zh-hant": "已開放使用",
} as const;
const PREVIEW_LABEL = {
  en: "open preview, limited places",
  vi: "bản xem trước đã mở, số chỗ có hạn",
  zh: "预览版已开放，名额有限",
  "zh-hant": "預覽版已開放，名額有限",
} as const;

test("negative proof: webPreviewOpen needs web, an early-or-later lifecycle and a listing", () => {
  const base = {
    platforms: ["web"],
    lifecycle: "beta",
    availability: "preview",
  };
  // The cast keeps the probe to the three fields the predicate reads.
  const open = (over: Record<string, unknown>) =>
    webPreviewOpen({ ...base, ...over } as never);
  expect(open({})).toBe(true);
  expect(open({ lifecycle: "development" })).toBe(false);
  expect(open({ availability: "private" })).toBe(false);
  expect(open({ platforms: ["android"] })).toBe(false);
});

for (const lang of LANGS) {
  test(`${lang}: Sổ Trọ shows the open web preview, Sổ Tâm stays closed`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/products/sotro/`);
    await expect(page.locator("[data-web-state]")).toHaveAttribute(
      "data-web-state",
      "open",
    );
    // Public availability: the line says "open to everyone" and never the
    // preview wording (Lead bug 2026-11-23).
    const line = page.locator("[data-app-access]");
    await expect(line).toContainText(OPEN_LABEL[lang]);
    await expect(line).not.toContainText(PREVIEW_LABEL[lang]);
    await expect(page.locator("[data-interim-note]")).toHaveAttribute(
      "data-interim-state",
      "web-preview",
    );
    // Public launch (Owner 2026-11-22): publicSignup opens exactly one link to
    // the app origin, the primary action. No separate sign-in link (#575).
    // The product page for YENLUME replaced the Feature Story (owner/GTM
    // 2026-12-13): the only links to the app origin are the free-trial page
    // and the pricing page, and the hero holds the one primary action.
    const appLinks = await page
      .locator('main a[href*="https://yenlume.blueskyzlabs.com"]')
      .evaluateAll((els) =>
        els.map((el) => (el as HTMLAnchorElement).getAttribute("href")),
      );
    expect(appLinks.length).toBeGreaterThan(0);
    for (const href of appLinks) {
      expect([
        "https://yenlume.blueskyzlabs.com/dung-thu",
        "https://yenlume.blueskyzlabs.com/bang-gia",
      ]).toContain(href);
    }

    await expect(page.locator("[data-app-signin]")).toHaveCount(0);

    await page.goto(`/${lang}/products/sotam/`);
    await expect(page.locator("[data-web-state]")).toHaveAttribute(
      "data-web-state",
      "in-development",
    );
    await expect(page.locator("[data-interim-note]")).toHaveAttribute(
      "data-interim-state",
      "closed",
    );
  });

  test(`${lang}: home logbook leads with YENLUME and marks Sổ Tâm in development`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/`);
    const logbook = page.locator("main .logbook");

    // The lead entry presents YENLUME as live: a primary button to the app
    // plus a link to its product profile.
    const lead = logbook.locator(".entry").first();
    await expect(lead).toHaveClass(/entry--lead/);
    await expect(lead.locator("#product-house-title")).toContainText("YENLUME");
    await expect(
      lead.locator('a.btn[href="https://yenlume.blueskyzlabs.com/dung-thu"]'),
    ).toHaveText(TRY_LABEL[lang]);
    await expect(
      lead.locator(`a.link[href="/${lang}/products/sotro/"]`),
    ).toBeVisible();

    // Sổ Tâm's entry carries the in-development status badge and links to its
    // own product profile.
    const sotam = logbook
      .locator(".entry")
      .filter({ hasText: "Sổ Tâm" })
      .first();
    await expect(sotam.locator(".status")).toBeVisible();
    await expect(sotam.locator(".status")).not.toBeEmpty();
    await expect(
      sotam.locator(`a.link[href="/${lang}/products/sotam/"]`),
    ).toBeVisible();
  });
}

// Open product: captures are described as the YENLUME app on a test build; the
// other products keep the development-build wording (Lead 2026-11-23).
const SHOWCASE_NOTE = {
  en: "from the YENLUME app on a test build. Sample data only",
  vi: "từ app YENLUME bản thử. Chỉ dùng dữ liệu mẫu",
  zh: "在 YENLUME 应用测试版本上截取。仅使用示例数据",
  "zh-hant": "在 YENLUME 應用測試版本上擷取。僅使用範例資料",
} as const;
const OLD_SHOWCASE = {
  en: "Screens from the development build",
  vi: "Giao diện của bản đang phát triển",
  zh: "开发版本的界面",
  "zh-hant": "開發版本的畫面",
} as const;
const GUIDE_STATUS = {
  en: "Steps may change in later updates.",
  vi: "Các bước có thể thay đổi ở những bản cập nhật sau.",
  zh: "步骤可能会在后续更新中调整。",
  "zh-hant": "步驟可能會在後續更新中調整。",
} as const;
const GUIDE_NOTE = {
  en: "from the YENLUME app on a test build, with sample data.",
  vi: "từ app YENLUME bản thử, dùng dữ liệu mẫu.",
  zh: "来自 YENLUME 应用测试版本，使用示例数据。",
  "zh-hant": "來自 YENLUME 應用測試版本，使用範例資料。",
} as const;
const OLD_GUIDE_STATUS = /Preview\.|Bản xem trước|预览版|預覽版/;

for (const lang of LANGS) {
  test(`${lang}: YENLUME screens and guide say the captures predate the rename`, async ({
    page,
  }) => {
    await page.goto(`/${lang}/products/sotro/`);
    const note = page.locator("[data-showcase-disclosure]").first();
    await expect(note).toContainText(SHOWCASE_NOTE[lang]);
    await expect(note).not.toContainText(OLD_SHOWCASE[lang]);

    await page.goto(`/${lang}/products/sotro/guide/`);
    const status = page.locator(".guide__status");
    await expect(status).toHaveText(GUIDE_STATUS[lang]);
    await expect(status).not.toContainText(OLD_GUIDE_STATUS);
    await expect(page.locator(".guide__disclosure")).toContainText(
      GUIDE_NOTE[lang],
    );

    // Sổ Tâm is still in development: its wording does not change.
    await page.goto(`/${lang}/products/sotam/`);
    await expect(
      page.locator("[data-showcase-disclosure]").first(),
    ).toContainText(OLD_SHOWCASE[lang]);
  });
}
