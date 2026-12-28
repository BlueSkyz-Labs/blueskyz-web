import type { Language } from "@/data/site";

/**
 * Plain question and answer block for a product profile (SEO/AEO review
 * 2026-12-21). Every answer restates something the product already does
 * (claims in the product repo's `docs/gtm/PUBLIC_CLAIMS.json`:
 * `sample-ledger-no-signup`, `reminder-zalo-text`, `invoice-transfer-qr`,
 * `receipt-image-zalo`, `pair-no-password`, `id-card-last4`,
 * `utilities-auto-calc`, `meter-spike-warning`). No price, no plan name.
 * The `Language` import is type-only so Node-run tests can load this module.
 */
export interface FaqItem {
  q: string;
  a: string;
}

export interface FaqCopy {
  eyebrow: string;
  heading: string;
  items: FaqItem[];
}

const vi: FaqCopy = {
  eyebrow: "Câu hỏi thường gặp",
  heading: "Hỏi nhanh, đáp thẳng",
  items: [
    {
      q: "YENLUME dùng để làm gì?",
      a: "Để chủ nhà cho thuê tại Việt Nam theo dõi tiền thuê, ghi số điện nước và ghi nhận từng khoản đã thu.",
    },
    {
      q: "Tôi thử được ngay không, có phải đăng ký không?",
      a: "Được. Bạn thử trên sổ mẫu trước, chưa cần đăng ký.",
    },
    {
      q: "Nhắc người thuê trả tiền thế nào?",
      a: "YENLUME soạn sẵn tin nhắc, ghi rõ số tiền và cách chuyển khoản. Bạn chọn người nhận và tự gửi qua Zalo. Mỗi hóa đơn còn nợ có mã QR để chuyển khoản vào tài khoản của bạn; người thuê trả ngoài ứng dụng.",
    },
    {
      q: "Có ảnh phiếu thu để gửi không?",
      a: "Có. Trên web bạn tạo ảnh phiếu thu để gửi qua Zalo.",
    },
    {
      q: "Cha mẹ lớn tuổi không nhớ mật khẩu thì sao?",
      a: "Con ghép điện thoại cho cha mẹ một lần, cha mẹ không cần nhớ mật khẩu.",
    },
    {
      q: "Số căn cước của người thuê có bị lộ không?",
      a: "Trên danh sách chỉ hiện 4 số cuối. Số đầy đủ chỉ có trong tệp báo lưu trú, dành cho chủ nhà.",
    },
    {
      q: "Tiền điện nước tính thế nào?",
      a: "Trên web, tiền điện nước tính ngay khi bạn ghi số. Web cảnh báo khi điện tăng từ gấp 2 lần hoặc nước từ gấp 1,5 lần tháng trước.",
    },
  ],
};

const en: FaqCopy = {
  eyebrow: "Common questions",
  heading: "Quick questions, straight answers",
  items: [
    {
      q: "What is YENLUME for?",
      a: "It helps a landlord in Vietnam keep track of rent, record the meter readings, and record each payment collected.",
    },
    {
      q: "Can I try it right away? Do I have to sign up?",
      a: "Yes. Try the sample ledger first; no sign-up needed.",
    },
    {
      q: "How do I remind a tenant to pay?",
      a: "YENLUME drafts the reminder with the amount and how to transfer. You pick the tenant and send it yourself on Zalo. Each unpaid invoice has a QR code for a bank transfer to your account; the tenant pays outside the app.",
    },
    {
      q: "Is there a receipt image I can send?",
      a: "Yes. On the web you make a receipt image to send on Zalo.",
    },
    {
      q: "My elderly parents can't remember a password. What then?",
      a: "You pair your parents' phone once; they don't need to remember a password.",
    },
    {
      q: "Is a tenant's ID number exposed?",
      a: "The list shows only the last 4 digits. The full number appears only in the residence report file, for the landlord.",
    },
    {
      q: "How are electricity and water charges worked out?",
      a: "On the web, the charge is worked out as you enter the reading. You get a warning when electricity use reaches twice last month's, or water reaches 1.5 times.",
    },
  ],
};

const zh: FaqCopy = {
  eyebrow: "常见问题",
  heading: "简短提问，直接回答",
  items: [
    {
      q: "YENLUME 是用来做什么的？",
      a: "让在越南出租房屋的房东跟进房租，记录水电读数，并记录每一笔已收款项。",
    },
    {
      q: "我可以马上试用吗，需要注册吗？",
      a: "可以。你先在示例账本上试用，暂时不需要注册。",
    },
    {
      q: "怎么提醒租客交钱？",
      a: "YENLUME 预先拟好提醒消息，写清楚金额和转账方式。你选择收件人，自己通过 Zalo 发送。每张未付账单都有转账到你账户的 QR 码；租客在应用外付款。",
    },
    {
      q: "有收据图片可以发送吗？",
      a: "有。在网页上你生成收据图片，通过 Zalo 发送。",
    },
    {
      q: "爸妈年纪大了记不住密码怎么办？",
      a: "你帮爸妈配对一次手机，爸妈不用记密码。",
    },
    {
      q: "租客的身份证号码会泄露吗？",
      a: "名单上只显示后 4 位。完整号码只出现在暂住报告文件里，供房东使用。",
    },
    {
      q: "水电费怎么算？",
      a: "在网页上，你一记录读数，水电费就立即算好。用电量达到上个月的 2 倍或用水量达到 1.5 倍时，网页会提醒你。",
    },
  ],
};

const zhHant: FaqCopy = {
  eyebrow: "常見問題",
  heading: "簡短提問，直接回答",
  items: [
    {
      q: "YENLUME 是用來做什麼的？",
      a: "讓在越南出租房屋的房東跟進房租，記錄水電讀數，並記錄每一筆已收款項。",
    },
    {
      q: "我可以馬上試用嗎，需要註冊嗎？",
      a: "可以。你先在範例帳本上試用，暫時不需要註冊。",
    },
    {
      q: "怎麼提醒租客交錢？",
      a: "YENLUME 預先擬好提醒訊息，寫清楚金額和轉帳方式。你選擇收件人，自己透過 Zalo 發送。每張未付帳單都有轉帳到你帳戶的 QR 碼；租客在應用程式外付款。",
    },
    {
      q: "有收據圖片可以發送嗎？",
      a: "有。在網頁上你產生收據圖片，透過 Zalo 發送。",
    },
    {
      q: "爸媽年紀大了記不住密碼怎麼辦？",
      a: "你幫爸媽配對一次手機，爸媽不用記密碼。",
    },
    {
      q: "租客的身分證號碼會洩漏嗎？",
      a: "名單上只顯示後 4 位。完整號碼只出現在暫住報告檔案裡，供房東使用。",
    },
    {
      q: "水電費怎麼算？",
      a: "在網頁上，你一記錄讀數，水電費就立即算好。用電量達到上個月的 2 倍或用水量達到 1.5 倍時，網頁會提醒你。",
    },
  ],
};

export const FAQ: Record<string, Partial<Record<Language, FaqCopy>>> = {
  yenlume: { vi, en, zh, "zh-hant": zhHant },
};
