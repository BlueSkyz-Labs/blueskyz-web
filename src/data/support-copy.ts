import type { Language } from "@/data/site";

export const SUPPORT_PATHS: Record<
  Language,
  {
    heading: string;
    items: {
      title: string;
      body: string;
      link: string;
      href: (lang: Language) => string;
    }[];
  }
> = {
  vi: {
    heading: "Đang dùng YENLUME?",
    items: [
      {
        title: "Hướng dẫn từng bước",
        body: "Một tháng dùng YENLUME gói trong năm bước, có ảnh màn hình: xem còn phải thu, ghi số điện nước, thu tiền, xem lại phòng, chỉnh cỡ chữ và giọng đọc.",
        link: "Mở hướng dẫn YENLUME",
        href: (lang) => `/${lang}/products/yenlume/guide/`,
      },
      {
        title: "Góp ý hoặc báo lỗi",
        body: "Chọn loại góp ý, viết vài dòng, rồi gửi bằng ứng dụng thư của bạn.",
        link: "Mở phiếu góp ý",
        href: (lang) => `/${lang}/products/yenlume/#product-feedback-panel`,
      },
    ],
  },
  en: {
    heading: "Using YENLUME?",
    items: [
      {
        title: "Step-by-step guide",
        body: "A month with YENLUME in five steps, with screenshots: see what is still owed, record meter readings, collect rent, review rooms, adjust text size and reading voice.",
        link: "Open the YENLUME guide",
        href: (lang) => `/${lang}/products/yenlume/guide/`,
      },
      {
        title: "Send feedback or report a problem",
        body: "Pick a kind of feedback, write a few lines, then send it from your own mail app.",
        link: "Open the feedback form",
        href: (lang) => `/${lang}/products/yenlume/#product-feedback-panel`,
      },
    ],
  },
  zh: {
    heading: "正在使用 YENLUME？",
    items: [
      {
        title: "分步指南",
        body: "用 YENLUME 过一个月，分五步，配有截图：查看待收金额、抄水电表、收租、查看房间、调整字号和朗读语音。",
        link: "打开 YENLUME 指南",
        href: (lang) => `/${lang}/products/yenlume/guide/`,
      },
      {
        title: "提意见或报告问题",
        body: "选择反馈类型，写几句话，然后用你自己的邮件应用发送。",
        link: "打开反馈表",
        href: (lang) => `/${lang}/products/yenlume/#product-feedback-panel`,
      },
    ],
  },
  "zh-hant": {
    heading: "正在使用 YENLUME？",
    items: [
      {
        title: "逐步指南",
        body: "用 YENLUME 過一個月，分五步，附有截圖：查看待收金額、抄水電表、收租、查看房間、調整字級和朗讀語音。",
        link: "開啟 YENLUME 指南",
        href: (lang) => `/${lang}/products/yenlume/guide/`,
      },
      {
        title: "提意見或回報問題",
        body: "選擇回饋類型，寫幾句話，然後用你自己的郵件應用程式寄出。",
        link: "開啟回饋表",
        href: (lang) => `/${lang}/products/yenlume/#product-feedback-panel`,
      },
    ],
  },
};
