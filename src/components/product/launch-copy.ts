import type { Language } from "@/data/site";

/**
 * Copy for the launch surfaces of a product profile: the "try it here" mini
 * ledger, the launch film, the four facts, the task guide and the closing
 * band. A slug without an entry renders none of them.
 *
 * Every sentence states something the product already does (YENLUME claims:
 * `sample-ledger-no-signup`, `rooms-light-up`, `receipt-image-zalo`,
 * `pair-no-password`, `utilities-auto-calc`, `invoice-transfer-qr` in the
 * product repo's `docs/gtm/PUBLIC_CLAIMS.json`). No price, no plan name.
 *
 * The `Language` import is type-only, so Node-run tests can load this module.
 */
export interface LaunchTask {
  title: string;
  steps: [string, string, string];
  /** Showcase capture base name, e.g. "op-02-payments". */
  shot: string;
}

export interface LaunchCopy {
  hero: { tryHere: string; watchFilm: string; chips: string[]; note: string };
  try: {
    eyebrow: string;
    heading: string;
    lede: string;
    sample: string;
    house: string;
    month: string;
    left: string;
    /** `{n}` is the number of rooms paid. */
    doors: string;
    /** `{id}` is the room code. */
    room: string;
    owing: string;
    paid: string;
    received: string;
    /** `{amount}` and `{id}`. */
    ask: string;
    confirm: string;
    notYet: string;
    stamp: string;
    slipTitle: string;
    /** `{amount}`. */
    slipBody: string;
    slipNote: string;
    copyReceipt: string;
    copied: string;
    vacant: string;
    reset: string;
    /** Plate caption after 1, 2 and 3 rooms paid. */
    say: [string, string, string];
    done: string;
    steps: { title: string; body: string }[];
    plateAlt: string;
  };
  film: {
    eyebrow: string;
    title: string;
    lede: string;
    play: string;
    meta: string;
  };
  facts: {
    eyebrow: string;
    heading: string;
    items: { title: string; body: string }[];
  };
  guide: {
    eyebrow: string;
    heading: string;
    lede: string;
    pick: string;
    shotAlt: string;
    full: string;
    tasks: LaunchTask[];
  };
  end: { heading: string };
}

const vi: LaunchCopy = {
  hero: {
    tryHere: "Thử ngay tại đây",
    watchFilm: "Xem phim 60 giây",
    chips: [
      "Thử không cần đăng ký",
      "Biên nhận gửi qua Zalo",
      "Ứng dụng có tiếng Việt, Anh, Trung",
    ],
    note: "Tranh minh họa, ứng dụng không có cảnh này. Màn hình ứng dụng bên dưới là ảnh thật, dữ liệu mẫu.",
  },
  try: {
    eyebrow: "Thử ngay tại đây",
    heading: "Thu tiền một phòng, bấm vài cái là xong.",
    lede: "Đây là bản thu nhỏ của màn Thu tiền, dùng dữ liệu mẫu. Cứ bấm thử, trang này không lưu lại gì.",
    sample: "Dữ liệu mẫu",
    house: "Dãy An Bình",
    month: "Tháng 12/2026",
    left: "Còn phải thu",
    doors: "{n}/3 phòng đã thu đủ",
    room: "Phòng {id}",
    owing: "Còn nợ",
    paid: "Đã thu",
    received: "Đã nhận tiền",
    ask: "Bạn đã nhận đủ {amount} của phòng {id}?",
    confirm: "Xác nhận",
    notYet: "Chưa",
    stamp: "ĐÃ\u00a0THU",
    slipTitle: "Biên nhận mẫu · Phòng {id}",
    slipBody: "Đã nhận đủ {amount} tiền tháng 12/2026.",
    slipNote: "Trong ứng dụng, biên nhận là một tấm ảnh để gửi qua Zalo.",
    copyReceipt: "Chép biên nhận",
    copied: "Đã chép",
    vacant: "Phòng A03 đang trống",
    reset: "Làm lại",
    say: ["Một ô cửa đã sáng.", "Thêm một ô cửa sáng.", "Cả dãy đã sáng đèn."],
    done: "Hết việc thu tiền tháng này. Sổ mẫu còn có phần ghi số điện nước và hóa đơn.",
    steps: [
      { title: "Bấm “Đã nhận tiền”", body: "ở phòng vừa trả tiền cho bạn." },
      {
        title: "Xem lại rồi xác nhận",
        body: "Số tiền hiện lại một lần nữa để bạn khỏi bấm nhầm.",
      },
      {
        title: "Ô cửa sáng lên, biên nhận có sẵn",
        body: "Phòng thu đủ thì ô cửa của phòng đó sáng. Biên nhận soạn sẵn để bạn gửi người thuê qua Zalo.",
      },
    ],
    plateAlt:
      "Tranh dãy nhà cho thuê ban đêm. Mỗi phòng thu đủ là một ô cửa sáng đèn.",
  },
  film: {
    eyebrow: "Phim ra mắt",
    title: "Lên đèn.",
    lede: "Cuối tháng ở một dãy nhà cho thuê, kể trong sáu mươi giây.",
    play: "Xem phim",
    meta: "60 giây · chữ tiếng Việt trên hình",
  },
  facts: {
    eyebrow: "Trước khi bạn quyết định",
    heading: "Bốn điều nên biết.",
    items: [
      {
        title: "Thử trước, chưa cần đăng ký.",
        body: "Sổ mẫu mở ngay trên web, không cần cài, không cần tài khoản.",
      },
      {
        title: "Điện nước tự tính.",
        body: "Ghi số công tơ mới là có tiền điện nước của phòng. Hóa đơn kèm mã QR để người thuê chuyển khoản.",
      },
      {
        title: "Người nhà ghép máy một lần.",
        body: "Quét một mã QR là điện thoại người nhà vào cùng sổ, không cần nhớ mật khẩu.",
      },
      {
        title: "Tiền không đi qua YENLUME.",
        body: "Người thuê chuyển thẳng vào tài khoản của chủ nhà. Sổ chỉ ghi lại và soạn biên nhận.",
      },
    ],
  },
  guide: {
    eyebrow: "Hướng dẫn",
    heading: "Bạn muốn làm việc gì?",
    lede: "Chọn một việc. Mỗi việc ba bước, có ảnh màn hình thật.",
    pick: "Chọn việc",
    shotAlt: "Ảnh màn hình",
    full: "Xem hướng dẫn đầy đủ",
    tasks: [
      {
        title: "Thu tiền một phòng",
        shot: "op-02-payments",
        steps: [
          "Mở “Thu tiền” ở thanh dưới cùng.",
          "Bấm “Đã nhận tiền” ở phòng vừa trả, xem lại số tiền rồi xác nhận.",
          "Gửi biên nhận cho người thuê qua Zalo.",
        ],
      },
      {
        title: "Ghi số điện nước",
        shot: "op-03-utilities",
        steps: [
          "Mở “Ghi số”, chọn một phòng.",
          "Nhập số điện và số nước mới trên công tơ.",
          "Xong phòng này, bấm sang phòng kế tiếp.",
        ],
      },
      {
        title: "Xem còn ai nợ",
        shot: "op-01-home",
        steps: [
          "Mở “Hôm nay”. Số to nhất là số còn phải thu.",
          "Ngay bên dưới là số đã thu và số phòng chưa thu.",
          "Bấm “Đi thu tiền” để tới danh sách phòng còn nợ.",
        ],
      },
      {
        title: "Thêm người nhà cùng làm",
        shot: "op-00-pair",
        steps: [
          "Trên máy của bạn, mở “Cài đặt” và chọn ghép thiết bị.",
          "Người nhà dùng máy của họ quét mã QR hiện ra.",
          "Từ đó người nhà vào cùng sổ, không cần mật khẩu.",
        ],
      },
    ],
  },
  end: { heading: "Tháng này, để sổ lo phần ghi nhớ." },
};

const en: LaunchCopy = {
  hero: {
    tryHere: "Try it right here",
    watchFilm: "Watch the 60-second film",
    chips: [
      "Try it without signing up",
      "Receipts to send on Zalo",
      "App in Vietnamese, English, Chinese",
    ],
    note: "Illustration; the app has no such scene. The app screens below are real captures with sample data.",
  },
  try: {
    eyebrow: "Try it right here",
    heading: "Collect rent for one room in a few taps.",
    lede: "This is a small version of the Collect screen, with sample data. Tap around. Nothing you tap here is saved.",
    sample: "Sample data",
    house: "An Binh Row",
    month: "December 2026",
    left: "Still to collect",
    doors: "{n}/3 rooms paid in full",
    room: "Room {id}",
    owing: "Owing",
    paid: "Paid",
    received: "Money received",
    ask: "Did you receive the full {amount} from room {id}?",
    confirm: "Confirm",
    notYet: "Not yet",
    stamp: "PAID",
    slipTitle: "Sample receipt · Room {id}",
    slipBody: "Received {amount} in full for December 2026.",
    slipNote: "In the app, the receipt is an image you send on Zalo.",
    copyReceipt: "Copy the receipt",
    copied: "Copied",
    vacant: "Room A03 is vacant",
    reset: "Start over",
    say: [
      "One window is lit.",
      "One more window lit.",
      "The whole row is lit.",
    ],
    done: "Rent collection is done for this month. The sample ledger also has meter readings and invoices.",
    steps: [
      {
        title: "Tap “Money received”",
        body: "on the room that just paid you.",
      },
      {
        title: "Check, then confirm",
        body: "The amount is shown once more so you do not tap by mistake.",
      },
      {
        title: "The window lights up, the receipt is ready",
        body: "A room paid in full lights its window. The receipt is drafted for you to send to the tenant on Zalo.",
      },
    ],
    plateAlt:
      "A painting of a row of rental rooms at night. Each room paid in full is one lit window.",
  },
  film: {
    eyebrow: "Launch film",
    title: "Lights on.",
    lede: "The end of the month at a row of rental rooms, told in sixty seconds.",
    play: "Watch the film",
    meta: "60 seconds · on-screen text in Vietnamese",
  },
  facts: {
    eyebrow: "Before you decide",
    heading: "Four things worth knowing.",
    items: [
      {
        title: "Try first, no sign-up.",
        body: "The sample ledger opens on the web. Nothing to install, no account needed.",
      },
      {
        title: "Utilities work themselves out.",
        body: "Enter the new meter readings and the room's power and water charges are there. Each invoice carries a QR code for the tenant's bank transfer.",
      },
      {
        title: "Pair a family member's phone once.",
        body: "Scan one QR code and a family member's phone joins the same ledger. No password to remember.",
      },
      {
        title: "Money does not pass through YENLUME.",
        body: "Tenants pay straight into the owner's bank account. The ledger records it and drafts the receipt.",
      },
    ],
  },
  guide: {
    eyebrow: "Guide",
    heading: "What do you want to do?",
    lede: "Pick a task. Each one is three steps, with a real screen.",
    pick: "Pick a task",
    shotAlt: "Screen capture",
    full: "Read the full guide",
    tasks: [
      {
        title: "Collect rent for a room",
        shot: "op-02-payments",
        steps: [
          "Open “Collect” in the bottom bar.",
          "Tap “Money received” on the room that paid, check the amount, then confirm.",
          "Send the receipt to the tenant on Zalo.",
        ],
      },
      {
        title: "Record meter readings",
        shot: "op-03-utilities",
        steps: [
          "Open “Meters” and pick a room.",
          "Enter the new electricity and water readings.",
          "When this room is done, move to the next one.",
        ],
      },
      {
        title: "See who still owes",
        shot: "op-01-home",
        steps: [
          "Open “Today”. The largest number is what is still to collect.",
          "Just below are the amount collected and the number of rooms not yet collected.",
          "Tap “Collect rent” for the list of rooms that owe.",
        ],
      },
      {
        title: "Add a family member",
        shot: "op-00-pair",
        steps: [
          "On your phone, open “Settings” and choose to pair a device.",
          "The family member scans the QR code with their phone.",
          "Both phones now see the same ledger. No password needed.",
        ],
      },
    ],
  },
  end: { heading: "This month, let the ledger do the remembering." },
};

const zh: LaunchCopy = {
  hero: {
    tryHere: "在这里马上试",
    watchFilm: "观看 60 秒短片",
    chips: [
      "试用无需注册",
      "收据可通过 Zalo 发送",
      "应用支持越南语、英语、中文",
    ],
    note: "插画仅为示意，应用里没有这个场景。下方应用画面为真实截图，使用示例数据。",
  },
  try: {
    eyebrow: "在这里马上试",
    heading: "收一间房的租金，点几下就好。",
    lede: "这是“收款”页面的缩小版，使用示例数据。随便点，你在这里点的内容不会被保存。",
    sample: "示例数据",
    house: "安平排屋",
    month: "2026 年 12 月",
    left: "还需收取",
    doors: "{n}/3 间已收齐",
    room: "{id} 号房",
    owing: "未付清",
    paid: "已收",
    received: "已收到钱",
    ask: "你已收齐 {id} 号房的 {amount} 吗？",
    confirm: "确认",
    notYet: "还没有",
    stamp: "已收",
    slipTitle: "示例收据 · {id} 号房",
    slipBody: "已收齐 2026 年 12 月款项 {amount}。",
    slipNote: "在应用里，收据是一张图片，可通过 Zalo 发送。",
    copyReceipt: "复制收据",
    copied: "已复制",
    vacant: "A03 号房空置",
    reset: "重新开始",
    say: ["一扇窗亮了。", "又亮了一扇窗。", "整排都亮了。"],
    done: "本月收款完成。示例账本里还有抄表和账单。",
    steps: [
      { title: "点“已收到钱”", body: "在刚交钱的那间房上点。" },
      { title: "核对后确认", body: "金额会再显示一次，避免点错。" },
      {
        title: "窗亮起，收据已备好",
        body: "收齐的房间，对应的窗就亮。收据已写好，可通过 Zalo 发给租客。",
      },
    ],
    plateAlt: "夜晚一排出租房的插画。每收齐一间，就亮起一扇窗。",
  },
  film: {
    eyebrow: "发布短片",
    title: "亮灯。",
    lede: "一排出租房的月底，用六十秒讲完。",
    play: "观看短片",
    meta: "60 秒 · 画面文字为越南语",
  },
  facts: {
    eyebrow: "决定之前",
    heading: "四件值得知道的事。",
    items: [
      {
        title: "先试用，无需注册。",
        body: "示例账本直接在网页上打开，不用安装，也不用账号。",
      },
      {
        title: "水电费自动算好。",
        body: "填入新的表读数，这间房的水电费就出来了。每张账单附转账二维码，租客扫码付款。",
      },
      {
        title: "家人配对一次即可。",
        body: "扫一个二维码，家人的手机就进入同一本账，不用记密码。",
      },
      {
        title: "钱不经过 YENLUME。",
        body: "租客直接转到房东的银行账户。账本只做记录并写好收据。",
      },
    ],
  },
  guide: {
    eyebrow: "使用指南",
    heading: "你想做哪件事？",
    lede: "选一件事。每件事三步，配真实截图。",
    pick: "选择任务",
    shotAlt: "屏幕截图",
    full: "查看完整指南",
    tasks: [
      {
        title: "收一间房的租金",
        shot: "op-02-payments",
        steps: [
          "在底部栏打开“收款”。",
          "在已交钱的房间点“已收到钱”，核对金额后确认。",
          "通过 Zalo 把收据发给租客。",
        ],
      },
      {
        title: "抄水电表",
        shot: "op-03-utilities",
        steps: [
          "打开“抄表”，选一间房。",
          "输入电表和水表的新读数。",
          "这间做完，再到下一间。",
        ],
      },
      {
        title: "看谁还没付",
        shot: "op-01-home",
        steps: [
          "打开“今天”。最大的数字就是还需收取的金额。",
          "下面是已收金额和未收的房间数。",
          "点“去收款”查看未付清的房间。",
        ],
      },
      {
        title: "添加家人一起管",
        shot: "op-00-pair",
        steps: [
          "在你的手机上打开“设置”，选择配对设备。",
          "家人用自己的手机扫描显示的二维码。",
          "之后两部手机看同一本账，无需密码。",
        ],
      },
    ],
  },
  end: { heading: "这个月，让账本替你记着。" },
};

const zhHant: LaunchCopy = {
  hero: {
    tryHere: "在這裡馬上試",
    watchFilm: "觀看 60 秒短片",
    chips: [
      "試用無需註冊",
      "收據可透過 Zalo 傳送",
      "應用程式支援越南語、英語、中文",
    ],
    note: "插畫僅為示意，應用程式裡沒有這個場景。下方應用程式畫面為真實截圖，使用範例資料。",
  },
  try: {
    eyebrow: "在這裡馬上試",
    heading: "收一間房的租金，點幾下就好。",
    lede: "這是「收款」頁面的縮小版，使用範例資料。隨便點，你在這裡點的內容不會被儲存。",
    sample: "範例資料",
    house: "安平排屋",
    month: "2026 年 12 月",
    left: "還需收取",
    doors: "{n}/3 間已收齊",
    room: "{id} 號房",
    owing: "未付清",
    paid: "已收",
    received: "已收到錢",
    ask: "你已收齊 {id} 號房的 {amount} 嗎？",
    confirm: "確認",
    notYet: "還沒有",
    stamp: "已收",
    slipTitle: "範例收據 · {id} 號房",
    slipBody: "已收齊 2026 年 12 月款項 {amount}。",
    slipNote: "在應用程式裡，收據是一張圖片，可透過 Zalo 傳送。",
    copyReceipt: "複製收據",
    copied: "已複製",
    vacant: "A03 號房空置",
    reset: "重新開始",
    say: ["一扇窗亮了。", "又亮了一扇窗。", "整排都亮了。"],
    done: "本月收款完成。範例帳本裡還有抄表和帳單。",
    steps: [
      { title: "點「已收到錢」", body: "在剛交錢的那間房上點。" },
      { title: "核對後確認", body: "金額會再顯示一次，避免點錯。" },
      {
        title: "窗亮起，收據已備好",
        body: "收齊的房間，對應的窗就亮。收據已寫好，可透過 Zalo 傳給租客。",
      },
    ],
    plateAlt: "夜晚一排出租房的插畫。每收齊一間，就亮起一扇窗。",
  },
  film: {
    eyebrow: "發佈短片",
    title: "亮燈。",
    lede: "一排出租房的月底，用六十秒講完。",
    play: "觀看短片",
    meta: "60 秒 · 畫面文字為越南語",
  },
  facts: {
    eyebrow: "決定之前",
    heading: "四件值得知道的事。",
    items: [
      {
        title: "先試用，無需註冊。",
        body: "範例帳本直接在網頁上打開，不用安裝，也不用帳號。",
      },
      {
        title: "水電費自動算好。",
        body: "填入新的錶讀數，這間房的水電費就出來了。每張帳單附轉帳 QR 碼，租客掃碼付款。",
      },
      {
        title: "家人配對一次即可。",
        body: "掃一個 QR 碼，家人的手機就進入同一本帳，不用記密碼。",
      },
      {
        title: "錢不經過 YENLUME。",
        body: "租客直接轉到房東的銀行帳戶。帳本只做記錄並寫好收據。",
      },
    ],
  },
  guide: {
    eyebrow: "使用指南",
    heading: "你想做哪件事？",
    lede: "選一件事。每件事三步，配真實截圖。",
    pick: "選擇任務",
    shotAlt: "螢幕截圖",
    full: "查看完整指南",
    tasks: [
      {
        title: "收一間房的租金",
        shot: "op-02-payments",
        steps: [
          "在底部列打開「收款」。",
          "在已交錢的房間點「已收到錢」，核對金額後確認。",
          "透過 Zalo 把收據傳給租客。",
        ],
      },
      {
        title: "抄水電錶",
        shot: "op-03-utilities",
        steps: [
          "打開「抄表」，選一間房。",
          "輸入電錶和水錶的新讀數。",
          "這間做完，再到下一間。",
        ],
      },
      {
        title: "看誰還沒付",
        shot: "op-01-home",
        steps: [
          "打開「今天」。最大的數字就是還需收取的金額。",
          "下面是已收金額和未收的房間數。",
          "點「前往收款」查看未付清的房間。",
        ],
      },
      {
        title: "新增家人一起管",
        shot: "op-00-pair",
        steps: [
          "在你的手機上打開「設定」，選擇配對裝置。",
          "家人用自己的手機掃描顯示的 QR 碼。",
          "之後兩部手機看同一本帳，無需密碼。",
        ],
      },
    ],
  },
  end: { heading: "這個月，讓帳本替你記著。" },
};

export const LAUNCH: Record<string, Partial<Record<Language, LaunchCopy>>> = {
  yenlume: { vi, en, zh, "zh-hant": zhHant },
};
