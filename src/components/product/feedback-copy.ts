import type { Language } from "@/data/site";

/** Words of the product feedback sheet. The sheet stores nothing: it opens the
 *  visitor's own mail app with the text filled in (see FeedbackSheet.astro). */
export interface FeedbackCopy {
  open: string;
  title: string;
  lede: string;
  kindLabel: string;
  kinds: [string, string, string];
  messageLabel: string;
  empty: string;
  send: string;
  sendNote: string;
  copy: string;
  copied: string;
  subject: string;
}

export const FEEDBACK: Record<Language, FeedbackCopy> = {
  vi: {
    open: "Góp ý",
    title: "Góp ý cho {name}",
    lede: "Viết vài dòng, chúng tôi đọc từng thư. Xin đừng ghi mật khẩu hay số tài khoản.",
    kindLabel: "Bạn muốn nói về điều gì?",
    kinds: ["Báo lỗi", "Đề xuất", "Điều khác"],
    messageLabel: "Nội dung",
    empty: "Bạn viết giúp vài chữ trước khi gửi.",
    send: "Mở thư để gửi",
    sendNote:
      "Nút này mở ứng dụng thư trên máy bạn, nội dung đã điền sẵn. Trang này không lưu gì.",
    copy: "Chép nội dung",
    copied: "Đã chép",
    subject: "Góp ý {name}",
  },
  en: {
    open: "Feedback",
    title: "Feedback for {name}",
    lede: "Write a few lines. We read every message. Please leave out passwords and account numbers.",
    kindLabel: "What is it about?",
    kinds: ["A problem", "A suggestion", "Something else"],
    messageLabel: "Your message",
    empty: "Please write a few words before sending.",
    send: "Open my mail app",
    sendNote:
      "This opens the mail app on your device with the text filled in. This page stores nothing.",
    copy: "Copy the text",
    copied: "Copied",
    subject: "{name} feedback",
  },
  zh: {
    open: "意见反馈",
    title: "给 {name} 提意见",
    lede: "写几句就好，每封信我们都会看。请不要填写密码或银行账号。",
    kindLabel: "你想说哪方面？",
    kinds: ["遇到问题", "提个建议", "其他"],
    messageLabel: "内容",
    empty: "发送前请先写几个字。",
    send: "打开邮件发送",
    sendNote:
      "此按钮会打开你设备上的邮件应用，内容已填好。本页面不保存任何内容。",
    copy: "复制内容",
    copied: "已复制",
    subject: "{name} 意见反馈",
  },
  "zh-hant": {
    open: "意見回饋",
    title: "給 {name} 提意見",
    lede: "寫幾句就好，每封信我們都會看。請不要填寫密碼或銀行帳號。",
    kindLabel: "你想說哪方面？",
    kinds: ["遇到問題", "提個建議", "其他"],
    messageLabel: "內容",
    empty: "傳送前請先寫幾個字。",
    send: "打開郵件傳送",
    sendNote:
      "此按鈕會打開你裝置上的郵件應用程式，內容已填好。本頁面不儲存任何內容。",
    copy: "複製內容",
    copied: "已複製",
    subject: "{name} 意見回饋",
  },
};
