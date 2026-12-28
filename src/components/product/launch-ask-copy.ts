import type { Language } from "@/data/site";

/**
 * Words of the feedback door. The codes are the first question of the app page
 * `/gop-y` (Sotro `src/shared/house-feedback.ts`, HOUSE_OPTIONS.g1).
 */
export const ASK: Record<
  Language,
  { title: string; lede: string; jobs: [code: string, label: string][] }
> = {
  vi: {
    title: "Việc nào còn làm bạn mệt?",
    lede: "Bấm một ô cửa để bắt đầu. Thêm hai câu và email của bạn là xong. Chúng tôi đọc từng góp ý để sửa YENLUME.",
    jobs: [
      ["COLLECT", "Thu tiền"],
      ["METER", "Ghi điện nước"],
      ["CHASE", "Nhắc nợ"],
      ["TENANTS", "Khách ra, khách vào"],
      ["PAPERS", "Giấy tờ, tạm trú"],
      ["OTHER", "Việc khác"],
    ],
  },
  en: {
    title: "Which job still wears you out?",
    lede: "Pick a window to start. Two more questions and your email, and you are done. We read every reply and use it to fix YENLUME.",
    jobs: [
      ["COLLECT", "Collecting rent"],
      ["METER", "Reading meters"],
      ["CHASE", "Chasing late rent"],
      ["TENANTS", "Tenants moving in or out"],
      ["PAPERS", "Paperwork"],
      ["OTHER", "Something else"],
    ],
  },
  zh: {
    title: "哪件事还让你觉得累？",
    lede: "点一扇窗开始，再答两题，留个邮箱就好。我们会读每一条反馈，用来改进 YENLUME。",
    jobs: [
      ["COLLECT", "收房租"],
      ["METER", "抄水电表"],
      ["CHASE", "催欠租"],
      ["TENANTS", "租客入住和退房"],
      ["PAPERS", "证件、暂住登记"],
      ["OTHER", "其他事"],
    ],
  },
  "zh-hant": {
    title: "哪件事還讓你覺得累？",
    lede: "點一扇窗開始，再答兩題，留個電子郵件就好。我們會讀每一則回饋，用來改進 YENLUME。",
    jobs: [
      ["COLLECT", "收房租"],
      ["METER", "抄水電表"],
      ["CHASE", "催欠租"],
      ["TENANTS", "房客入住和退房"],
      ["PAPERS", "證件、暫住登記"],
      ["OTHER", "其他事"],
    ],
  },
};
