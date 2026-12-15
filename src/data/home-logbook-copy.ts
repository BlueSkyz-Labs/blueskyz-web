/**
 * Home "product logbook" copy (vi, en, zh, zh-hant). Direction A, chosen by the
 * Owner 2026-12-13; wording locked by the GTM lane (WEB-A-CHU-CHOT, keys k1 to
 * k20: two-family red-team and humanizer). Facts come from the product
 * registry and the journal; this file holds only wording.
 *
 * LIGHT_ON_IN_STORE gates the sentence about rooms that light up and the
 * matching image alt: keep false until the app version on the store has that
 * feature (NOT VERIFIED on 2026-12-13).
 */
export const LIGHT_ON_IN_STORE = false;

export type LogbookLang = "vi" | "en" | "zh" | "zh-hant";

/** Journal post ids that carry each entry's date (frontmatter datePublished). */
export const LOGBOOK_JOURNAL_IDS = {
  sotro: "yenlume-so-tro-cho-chu-nha-tro",
  sotam: "so-tam-ban-demo",
  vungtaylai: "vung-tay-lai-ban-demo",
} as const;

export interface LogbookCopy {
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

export const HOME_LOGBOOK_COPY: Record<LogbookLang, LogbookCopy> = {
  vi: {
    h1: "BlueSkyz Labs làm phần mềm cho việc đời thường.",
    tagline: "Mỗi sản phẩm ghi một dòng trong nhật ký, kèm ngày ra mắt.",
    label: "Nhật ký sản phẩm",
    leadTitle: "YENLUME mở cho chủ nhà",
    lead: "Sổ thu tiền phòng trọ trên điện thoại. Ghi số điện nước, app tự tính tiền từng phòng.",
    leadLight: " Phòng nào thu đủ tiền tháng thì sáng đèn.",
    meta: "Miễn phí đến 15 phòng · có tiếng Việt, English, 中文",
    cta: "Dùng thử YENLUME",
    profile: "Xem trang sản phẩm",
    alt: "Màn hình Phòng của app YENLUME, dữ liệu mẫu: danh sách phòng và tiền từng phòng",
    altLight:
      "Màn hình Phòng của app YENLUME, dữ liệu mẫu: phòng đã thu đủ tiền tháng thì sáng đèn",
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
    h1: "BlueSkyz Labs makes software for everyday life.",
    tagline: "Each product gets a line in the log, with its launch date.",
    label: "Product log",
    leadTitle: "YENLUME opens to landlords",
    lead: "A rent book on your phone. Enter the meter readings and the app works out each room's bill.",
    leadLight: " A room paid in full for the month lights up.",
    meta: "Free up to 15 rooms · in Vietnamese, English and Chinese",
    cta: "Try YENLUME",
    profile: "See the product page",
    alt: "The Rooms screen of the YENLUME app with sample data: the room list with each room's amount",
    altLight:
      "The Rooms screen of the YENLUME app with sample data: a room paid in full for the month is lit",
    caption:
      "Real app screen with sample data. The painting behind it is an illustration.",
    status: "in development",
    sotam: "A private journal that keeps entries on your phone first.",
    vungtaylai:
      "Practice for the class B driving theory test, with a source for every lesson.",
    seeProfile: "See the profile",
    verifyDate: "Always",
    verifyTitle: "You can check for yourself",
    verifyStat: "cookies set by this site",
    verifyLines: [
      "This site sets no cookies.",
      "Report security issues privately through GitHub.",
    ],
    verifyLink: "See the claims and their sources",
  },
  zh: {
    h1: "BlueSkyz Labs 为日常生活做软件。",
    tagline: "每个产品在日志里记一行，附上发布日期。",
    label: "产品日志",
    leadTitle: "YENLUME 向房东开放",
    lead: "手机上的收租账本。录入水电读数，app 自动算出每个房间的费用。",
    leadLight: "当月租金收齐的房间会亮灯。",
    meta: "最多 15 间房免费 · 支持越南语、英语、中文",
    cta: "试用 YENLUME",
    profile: "查看产品页面",
    alt: "YENLUME app 的“房间”界面，示例数据：房间列表和每个房间的费用",
    altLight: "YENLUME app 的“房间”界面，示例数据：当月租金收齐的房间亮着灯",
    caption: "真实的 app 界面，示例数据。背景是插画。",
    status: "开发中",
    sotam: "私密日记，优先保存在本机。",
    vungtaylai: "B 类驾照理论考试练习，每课都注明出处。",
    seeProfile: "查看简介",
    verifyDate: "一直如此",
    verifyTitle: "你可以自己核对",
    verifyStat: "本网站设置的 Cookie",
    verifyLines: ["本网站不设置 Cookie。", "安全问题请通过 GitHub 私下报告。"],
    verifyLink: "查看声明及来源",
  },
  "zh-hant": {
    h1: "BlueSkyz Labs 為日常生活做軟體。",
    tagline: "每個產品在日誌裡記一行，附上發布日期。",
    label: "產品日誌",
    leadTitle: "YENLUME 向房東開放",
    lead: "手機上的收租帳本。輸入水電讀數，app 自動算出每個房間的費用。",
    leadLight: "當月租金收齊的房間會亮燈。",
    meta: "最多 15 間房免費 · 支援越南語、英語、中文",
    cta: "試用 YENLUME",
    profile: "查看產品頁面",
    alt: "YENLUME app 的「房間」畫面，範例資料：房間列表和每個房間的費用",
    altLight: "YENLUME app 的「房間」畫面，範例資料：當月租金收齊的房間亮著燈",
    caption: "真實的 app 畫面，範例資料。背景是插畫。",
    status: "開發中",
    sotam: "私密日記，優先儲存在本機。",
    vungtaylai: "B 類駕照理論考試練習，每課都註明出處。",
    seeProfile: "查看簡介",
    verifyDate: "一直如此",
    verifyTitle: "你可以自己核對",
    verifyStat: "本網站設定的 Cookie",
    verifyLines: ["本網站不設定 Cookie。", "安全問題請透過 GitHub 私下回報。"],
    verifyLink: "查看聲明及來源",
  },
};
