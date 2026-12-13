/**
 * Home "product logbook" copy (vi, en). Direction A, chosen by the Owner
 * 2026-12-13. Facts come from the product registry and the journal; this file
 * holds only wording. zh and zh-hant keep the previous home until native copy
 * exists (NOT VERIFIED).
 *
 * LIGHT_ON_IN_STORE gates the sentence about rooms that light up: keep false
 * until the app version on the store has that feature (NOT VERIFIED on
 * 2026-12-13). Flipping it adds the sentence and the matching image alt.
 */
export const LIGHT_ON_IN_STORE = false;

export type LogbookLang = "vi" | "en";

/** Journal post ids that carry each entry's date (frontmatter datePublished). */
export const LOGBOOK_JOURNAL_IDS = {
  sotro: "yenlume-so-tro-cho-chu-nha-tro",
  sotam: "so-tam-ban-demo",
  vungtaylai: "vung-tay-lai-ban-demo",
} as const;

export const HOME_LOGBOOK_COPY: Record<
  LogbookLang,
  {
    h1: string;
    tagline: string;
    label: string;
    leadTitle: string;
    lead: string;
    leadLight: string;
    meta: string;
    cta: string;
    profile: string;
    alt: string;
    altLight: string;
    caption: string;
    status: string;
    sotam: string;
    vungtaylai: string;
    seeProfile: string;
    verifyDate: string;
    verifyTitle: string;
    verifyStat: string;
    verifyLines: string[];
    verifyLink: string;
  }
> = {
  vi: {
    h1: "BlueSkyz Labs làm phần mềm cho việc đời thường.",
    tagline: "Mỗi sản phẩm ghi một dòng trong sổ, kèm ngày ra mắt.",
    label: "Nhật ký sản phẩm",
    leadTitle: "YENLUME mở cho chủ nhà",
    lead: "Sổ thu tiền phòng trọ trên điện thoại. Ghi số điện nước, app tự cộng tiền từng phòng.",
    leadLight: " Phòng nào thu đủ thì sáng đèn.",
    meta: "Miễn phí đến 15 phòng",
    cta: "Dùng thử YENLUME",
    profile: "Xem trang sản phẩm",
    alt: "Màn hình Phòng của app YENLUME, dữ liệu mẫu: danh sách phòng và tiền từng phòng",
    altLight:
      "Màn hình Phòng của app YENLUME, dữ liệu mẫu: phòng đã thu đủ sáng đèn",
    caption: "Màn hình app thật, dữ liệu mẫu. Tranh nền là tranh minh họa.",
    status: "đang phát triển",
    sotam: "Cuốn nhật ký riêng tư, ưu tiên lưu trên máy.",
    vungtaylai: "Ôn thi lý thuyết lái xe hạng B, mỗi bài có dẫn nguồn.",
    seeProfile: "Xem hồ sơ",
    verifyDate: "Luôn luôn",
    verifyTitle: "Bạn có thể tự kiểm chứng",
    verifyStat: "cookie do trang web này đặt",
    verifyLines: [
      "Trang web này không đặt cookie.",
      "Báo lỗi bảo mật qua kênh riêng trên GitHub.",
    ],
    verifyLink: "Xem các tuyên bố và nguồn",
  },
  en: {
    h1: "BlueSkyz Labs builds software for everyday work.",
    tagline: "Each product gets one line in the log, with its launch date.",
    label: "Product log",
    leadTitle: "YENLUME is open to landlords",
    lead: "A rent book for rental rooms, on your phone. Enter the meter readings and the app adds up each room's bill.",
    leadLight: " A room that has paid in full lights up.",
    meta: "Free for up to 15 rooms",
    cta: "Try YENLUME",
    profile: "See the product page",
    alt: "The Rooms screen of the YENLUME app, sample data: the room list with each room's amount",
    altLight:
      "The Rooms screen of the YENLUME app, sample data: a room that has paid in full lights up",
    caption:
      "A screen from the real app, with sample data. The background is an illustration.",
    status: "in development",
    sotam: "A private journal that keeps your entries on your device first.",
    vungtaylai:
      "Practice for the class B driving theory test, every lesson sourced.",
    seeProfile: "See the profile",
    verifyDate: "Always",
    verifyTitle: "You can check this yourself",
    verifyStat: "cookies set by this site",
    verifyLines: [
      "This site sets no cookies.",
      "Report a security issue through the private channel on GitHub.",
    ],
    verifyLink: "See the claims and their sources",
  },
};
