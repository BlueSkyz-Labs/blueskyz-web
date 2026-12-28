import type { Language } from "@/data/site";
import type { ProductEntry } from "@/lib/products";
import { productCopy } from "@/lib/product-copy";

/**
 * v8 W3: visible copy of a product profile page, from the v8 copy deck
 * (sro-*, stm-*). zh and zh-hant lines are deck suggestions and stay NOT
 * VERIFIED for native review.
 *
 * v12 S2: the Sổ Trọ lead is the customer outcome, built only from the
 * record's jobs and capabilities; the list below gives the detail and the
 * screens the proof. Preview 2026-10-15: every line is backed by shipped code
 * and tests in Sotro (vendored profile `_rationale.capabilities`); tiered
 * electricity billing, automatic sending and bank matching are not claimed.
 *
 * The record fields (`shortDescription`, `jobs`, `capabilities`) are canonical
 * claim/proof bindings; `jobs`/`capabilities` are mirrored against the vendored
 * upstream profile, so the five "What it does" lines live here for every
 * language instead of in the record.
 */
type ProductData = ProductEntry["data"];

const DECK: Record<
  string,
  Record<Language, { oneLiner: string; whatItDoes: string[] }>
> = {
  yenlume: {
    en: {
      oneLiner:
        "The landlord’s rent book, now on a phone. Each payment is recorded once, with a receipt to send the tenant on Zalo.",
      whatItDoes: [
        "See at a glance who still owes this month and what needs doing today",
        "Review, then confirm: each payment is recorded once",
        "A QR code for bank transfer, and a receipt image to copy into Zalo",
        "Large text and big buttons; a family helper joins by scanning a QR code",
        "Meter readings, monthly charges and a C06 residence export",
      ],
    },
    vi: {
      oneLiner:
        "Cuốn sổ thu tiền của chủ nhà, giờ nằm trong điện thoại. Mỗi khoản thu ghi một lần, có biên nhận để gửi người thuê qua Zalo.",
      whatItDoes: [
        "Nhìn một lần là biết tháng này phòng trọ, căn hộ nào còn nợ và hôm nay cần làm gì",
        "Xem lại rồi mới xác nhận: mỗi khoản thu chỉ ghi một lần",
        "Mã QR chuyển khoản ngân hàng, và ảnh biên nhận sao chép gửi qua Zalo",
        "Chữ to, nút lớn cho chủ nhà lớn tuổi; người nhà tham gia chỉ bằng cách quét mã QR",
        "Chỉ số điện nước, khoản thu hằng tháng của nhà trọ hay căn hộ, và bảng C06 tạm trú",
      ],
    },
    zh: {
      oneLiner:
        "房东的收租账本，现在放进了手机。每笔收款只记一次，收据可以在 Zalo 上发给租客。",
      whatItDoes: [
        "本月谁还欠租、今天要做什么",
        "先核对再确认：每笔收款只记一次",
        "转账二维码，收据可复制到 Zalo",
        "大字大按钮；家人扫码即可加入",
        "水电读数、每月费用和 C06 暂住表",
      ],
    },
    "zh-hant": {
      oneLiner:
        "房東的收租帳本，現在放進了手機。每筆收款只記一次，收據可以用 Zalo 傳給房客。",
      whatItDoes: [
        "本月誰還欠租、今天要做什麼",
        "先核對再確認：每筆收款只記一次",
        "轉帳 QR 碼，收據可複製到 Zalo",
        "大字大按鈕；家人掃碼即可加入",
        "水電度數、每月費用和 C06 暫住表",
      ],
    },
  },
  sotam: {
    en: {
      oneLiner:
        "A private journal that opens like a real book. Write a line, close the page, and meet it again next year.",
      whatItDoes: [
        "Write one line or many, at your own pace",
        "Close a page and it gains a painting of the season and a date seal",
        "Meet a page again on the same day a year later",
        "Write a letter to yourself and choose the day it opens",
        "Bind the whole year into one book to read or print",
      ],
    },
    vi: {
      oneLiner:
        "Cuốn nhật ký riêng tư, mở ra như một cuốn sổ thật. Viết một dòng, khép trang, năm sau gặp lại.",
      whatItDoes: [
        "Viết một dòng hay thật nhiều, theo nhịp của bạn",
        "Khép trang, trang có thêm tranh theo tiết trời và con dấu ghi ngày",
        "Đúng ngày này năm sau, gặp lại trang cũ",
        "Viết thư cho chính mình và chọn ngày mở",
        "Gom cả năm thành một cuốn để đọc hoặc in ra",
      ],
    },
    zh: {
      oneLiner:
        "一本像真正的本子那样的私密日记。写一行，合上这一页，来年再相遇。",
      whatItDoes: [
        "写一行或写很多，按自己的节奏",
        "合上一页，得到当季的画和日期印章",
        "来年的同一天，再遇见这一页",
        "给自己写一封信，选好哪天打开",
        "把一整年汇成一册，可以翻看或打印",
      ],
    },
    "zh-hant": {
      oneLiner:
        "一本像真正的本子那樣的私密日記。寫一行，合上這一頁，來年再相遇。",
      whatItDoes: [
        "寫一行或寫很多，按自己的節奏",
        "合上一頁，得到當季的畫和日期印章",
        "來年的同一天，再遇見這一頁",
        "給自己寫一封信，選好哪天打開",
        "把一整年匯成一冊，可以翻看或列印",
      ],
    },
  },
};

/** At most five plain statements, so the page never turns back into a data sheet. */
export const WHAT_IT_DOES_MAX = 5;

export function productPageCopy(data: ProductData, lang: Language) {
  const deck = DECK[data.slug]?.[lang];
  const copy = productCopy(data, lang);
  return {
    oneLiner: deck?.oneLiner ?? copy.shortDescription,
    whatItDoes: (
      deck?.whatItDoes ?? [...copy.jobs, ...copy.capabilities]
    ).slice(0, WHAT_IT_DOES_MAX),
  };
}

type Strings = Record<Language, string>;
const S = (en: string, vi: string, zh: string, zhHant: string): Strings => ({
  en,
  vi,
  zh,
  "zh-hant": zhHant,
});

export const PAGE_LABELS = {
  // sro-2
  seeScreens: S(
    "See the screens",
    "Xem các màn hình",
    "查看界面截图",
    "查看畫面截圖",
  ),
  // Owner 2026-10-24 (O-04): label of the app-language fact row.
  appLanguage: S(
    "App language",
    "Ngôn ngữ ứng dụng",
    "应用语言",
    "應用程式語言",
  ),
  // sro-8 / stm-8 heading
  whatItDoes: S("What it does", "Tính năng", "功能", "功能"),
  // sro-14
  artCaption: S(
    "Brand artwork, not an app screenshot.",
    "Hình ảnh thương hiệu, không phải ảnh chụp ứng dụng.",
    "品牌插图，并非应用截图。",
    "品牌視覺素材，並非應用程式截圖。",
  ),
  // Localized identity-artwork alt suffix (a11y: the record's media.alt is
  // English-only; callers compose `${productName} — ${artIdentity[lang]}`).
  artIdentity: S(
    "brand identity artwork",
    "hình ảnh nhận diện thương hiệu",
    "品牌标识图",
    "品牌標識圖",
  ),
  // sro-15 / stm-9
  privacy: S(
    "Website privacy",
    "Quyền riêng tư website",
    "网站隐私",
    "網站隱私權",
  ),
  privacyScope: S(
    "This notice covers blueskyzlabs.com only, not the product.",
    "Thông báo này chỉ áp dụng cho website blueskyzlabs.com, không áp dụng cho sản phẩm.",
    "此说明仅适用于网站 blueskyzlabs.com，不适用于该产品。",
    "此說明僅適用於網站 blueskyzlabs.com，不適用於該產品。",
  ),
  security: S("Security", "Bảo mật", "安全", "資訊安全"),
  support: S("Support", "Hỗ trợ", "帮助与支持", "協助與支援"),
} as const;

/** Availability line (sro-5 / stm-4 and the platform "Web" of sro-7). */
export const AVAILABILITY = {
  label: S("Availability", "Tình trạng", "可用情况", "可用情況"),
  web: S("Web", "Web", "网页", "網頁"),
  inDevelopment: S("in development", "đang phát triển", "开发中", "開發中"),
  // Preview 2026-10-15: the web app accepts new workspaces in limited numbers.
  preview: S(
    "open preview, limited places",
    "bản xem trước đã mở, số chỗ có hạn",
    "预览版已开放，名额有限",
    "預覽版已開放，名額有限",
  ),
  // Public availability (Owner 2026-11-23): the web app is open to everyone.
  open: S(
    "open to everyone",
    "đã mở cho mọi người",
    "已开放使用",
    "已開放使用",
  ),
  native: S(
    "Android and iOS",
    "Android và iOS",
    "Android 与 iOS",
    "Android 與 iOS",
  ),
  noStore: S(
    "no store release",
    "chưa có bản trên cửa hàng ứng dụng",
    "尚未上架应用商店",
    "尚未上架應用程式商店",
  ),
  colon: S(": ", ": ", "：", "："),
  sep: S(", ", ", ", "，", "，"),
} as const;

/**
 * The web app of this record is open to new users as a preview: an early
 * lifecycle (`beta`, or later) that is listed as `preview` or `public`.
 */
export function webPreviewOpen(data: ProductData): boolean {
  return (
    data.platforms.includes("web") &&
    ["beta", "active", "maintenance"].includes(data.lifecycle) &&
    ["preview", "public"].includes(data.availability)
  );
}

/** Web availability wording: `open` when public, `preview` while limited. */
export function webStateLabel(data: ProductData, lang: Language): string {
  return data.availability === "public"
    ? AVAILABILITY.open[lang]
    : AVAILABILITY.preview[lang];
}

/**
 * G6 / ACQ-03 / ACQ-11 (Owner 2026-10-20): the contact sentence that closes
 * the single Availability line while no native app is available. It is the
 * existing "Questions? Get in touch." clause of the preview note, split so the
 * link text is the last clause. No waitlist, date or promise. `join` is the
 * space (none in Chinese) between the line's full stop and the question.
 */
export const CONTACT_NOTE = {
  en: { join: " ", before: "Questions? ", link: "Get in touch", after: "." },
  vi: {
    join: " ",
    before: "Cần hỏi thêm? ",
    link: "Liên hệ với chúng tôi",
    after: ".",
  },
  zh: { join: "", before: "有疑问？", link: "与我们联系", after: "。" },
  "zh-hant": {
    join: "",
    before: "有疑問？",
    link: "與我們聯絡",
    after: "。",
  },
} as const;

/**
 * While no native app of the record is available (every declared Android/iOS
 * app is still in development) the profile offers the contact action, as a
 * secondary button beside the primary action. A store-listed app replaces it.
 */
export function showsContactAction(appAccess: ProductData["appAccess"]) {
  const apps = [appAccess?.android, appAccess?.ios].filter(
    (app): app is NonNullable<typeof app> => Boolean(app),
  );
  return (
    apps.length > 0 &&
    !apps.some((app) => app.state === "available" && app.storeUrl)
  );
}
