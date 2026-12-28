import { expect, test } from "@playwright/test";
import { webPreviewOpen } from "../../src/components/product/product-page-copy";

/**
 * Preview 2026-10-15: Sổ Trọ's web app is open as a preview (lifecycle beta,
 * availability preview, label "Preview"). Sổ Tâm's web app is open too since
 * 2026-12-28 (beta). Every
 * preview surface derives from the registry through `webPreviewOpen`, and a
 * product that is not open keeps the closed wording.
 */
const LANGS = ["en", "vi", "zh", "zh-hant"] as const;

const HOME_LINE = {
  en: "Now open: YENLUME, a rent ledger for landlords, and Sổ Tâm, a private journal.",
  vi: "Đã mở: YENLUME, cuốn sổ thu tiền cho người có nhà cho thuê, và Sổ Tâm, cuốn nhật ký của riêng bạn.",
  zh: "已开放：YENLUME，给房东用的收租账本；还有 Sổ Tâm，只属于你的私密日记。",
  "zh-hant":
    "已開放：YENLUME，給房東用的收租帳本；還有 Sổ Tâm，只屬於你的私密日記。",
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
  test(`${lang}: both web apps show as open`, async ({ page }) => {
    await page.goto(`/${lang}/products/yenlume/`);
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
    // Launch page (2026-12-21, pending Owner approval on the PR): the try-it
    // section and the facts repeat that one action, so every link to the app
    // origin has the primary action's exact destination and there is still
    // one primary action.
    await expect(page.locator("main [data-primary-action]")).toHaveCount(1);
    // The feedback windows open /gop-y on the same origin; they are not sign-up.
    const appLinks = await page
      .locator('main a[href*="yenlume.blueskyzlabs.com"]:not([href*="/gop-y"])')
      .evaluateAll((links) => links.map((a) => a.getAttribute("href")));
    expect(appLinks.length).toBeGreaterThanOrEqual(1);
    expect(new Set(appLinks)).toEqual(
      new Set(["https://yenlume.blueskyzlabs.com/dung-thu"]),
    );
    await expect(page.locator("[data-app-signin]")).toHaveCount(0);

    await page.goto(`/${lang}/products/sotam/`);
    await expect(page.locator("[data-web-state]")).toHaveAttribute(
      "data-web-state",
      "open",
    );
    await expect(page.locator("[data-interim-note]")).toHaveAttribute(
      "data-interim-state",
      "web-preview",
    );
  });

  test(`${lang}: home names YENLUME and Sổ Tâm as open`, async ({ page }) => {
    await page.goto(`/${lang}/`);
    await expect(page.locator("main")).toContainText(HOME_LINE[lang]);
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
    await page.goto(`/${lang}/products/yenlume/`);
    const note = page.locator("[data-showcase-disclosure]").first();
    await expect(note).toContainText(SHOWCASE_NOTE[lang]);
    await expect(note).not.toContainText(OLD_SHOWCASE[lang]);

    await page.goto(`/${lang}/products/yenlume/guide/`);
    const status = page.locator(".guide__status");
    await expect(status).toHaveText(GUIDE_STATUS[lang]);
    await expect(status).not.toContainText(OLD_GUIDE_STATUS);
    await expect(page.locator(".guide__disclosure")).toContainText(
      GUIDE_NOTE[lang],
    );

    // Sổ Tâm's web app is open too, so its captures are not called a
    // development build, and they are never called YENLUME's.
    await page.goto(`/${lang}/products/sotam/`);
    const sotam = page.locator("[data-showcase-disclosure]").first();
    await expect(sotam).toContainText(/2026/);
    await expect(sotam).not.toContainText(OLD_SHOWCASE[lang]);
    await expect(sotam).not.toContainText("YENLUME");
  });
}
