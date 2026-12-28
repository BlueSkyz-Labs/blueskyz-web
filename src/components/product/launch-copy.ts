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
  hero: { tryHere: string; watchFilm: string; note: string };
  /** The three dark rooms on the stage. `{n}` rooms paid, `{id}` room, `{amount}` money. */
  try: Record<
    | "heading"
    | "lede"
    | "sample"
    | "house"
    | "month"
    | "left"
    | "doors"
    | "room"
    | "owing"
    | "paid"
    | "received"
    | "ask"
    | "confirm"
    | "notYet"
    | "stamp"
    | "receipt"
    | "reset"
    | "done",
    string
  > & {
    /** The heading as windows light: none, one, two still dark. */
    darkLeft: readonly [string, string, string];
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
    watchFilm: "Xem phim",
    note: "Ngôi nhà là hình dựng 3D. Số liệu là dữ liệu mẫu.",
  },
  try: {
    heading: "Còn ba ô cửa tối. Bạn bấm thử đi.",
    lede: "Nhận tiền phòng nào thì bấm phòng đó. Đây là dữ liệu mẫu, trang không lưu gì.",
    sample: "Dữ liệu mẫu",
    house: "Nhà An Bình",
    month: "Tháng 12/2026",
    left: "Còn phải thu",
    doors: "{n}/11 phòng đã thu đủ",
    room: "Phòng {id}",
    owing: "Chưa thu",
    paid: "Đã thu",
    received: "Đã nhận tiền",
    ask: "Bạn đã nhận đủ {amount} của phòng {id}?",
    confirm: "Xác nhận",
    notYet: "Chưa",
    stamp: "ĐÃ\u00a0THU",
    receipt: "Đã ghi {amount}. Cửa phòng {id} sáng rồi.",
    reset: "Làm lại",
    done: "Tháng này thu xong.",
    darkLeft: ["Cả nhà sáng đèn.", "Còn một ô cửa tối.", "Còn hai ô cửa tối."],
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
        body: "Ghi số công tơ mới, sổ tính ra tiền điện nước của phòng. Hóa đơn kèm mã QR để người thuê chuyển khoản.",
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
    lede: "Chọn một việc. Mỗi việc ba bước.",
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
    watchFilm: "Watch the film",
    note: "The house is a 3D rendering. The figures are sample data.",
  },
  try: {
    heading: "Three windows are still dark. Try one.",
    lede: "When a room pays, tap that room. This is sample data and nothing is saved.",
    sample: "Sample data",
    house: "An Binh House",
    month: "December 2026",
    left: "Still to collect",
    doors: "{n} of 11 rooms paid in full",
    room: "Room {id}",
    owing: "Not paid",
    paid: "Paid",
    received: "Money received",
    ask: "Did you receive the full {amount} from room {id}?",
    confirm: "Confirm",
    notYet: "Not yet",
    stamp: "PAID",
    receipt: "{amount} recorded. The light in room {id} is on.",
    reset: "Start over",
    done: "This month is collected.",
    darkLeft: [
      "Every window is lit.",
      "One window is still dark.",
      "Two windows are still dark.",
    ],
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
    lede: "Pick a task. Each one is three steps.",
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
    watchFilm: "观看短片",
    note: "房子是 3D 效果图，数字为示例数据。",
  },
  try: {
    heading: "还有三扇窗没亮，点一下试试。",
    lede: "哪间房交了租，就点哪间。这里是示例数据，页面不会保存。",
    sample: "示例数据",
    house: "安平楼",
    month: "2026 年 12 月",
    left: "还需收取",
    doors: "11 间里已收齐 {n} 间",
    room: "{id} 号房",
    owing: "未收",
    paid: "已收",
    received: "已收到钱",
    ask: "你已收齐 {id} 号房的 {amount} 吗？",
    confirm: "确认",
    notYet: "还没有",
    stamp: "已收",
    receipt: "已记下 {amount}，{id} 号房的灯亮了。",
    reset: "重新开始",
    done: "这个月收完了。",
    darkLeft: ["整栋楼都亮了。", "还有一扇窗没亮。", "还有两扇窗没亮。"],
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
    lede: "选一件事。每件事三步。",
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
    watchFilm: "觀看短片",
    note: "房子是 3D 效果圖，數字為範例資料。",
  },
  try: {
    heading: "還有三扇窗沒亮，點一下試試。",
    lede: "哪間房交了租，就點哪間。這裡是範例資料，頁面不會儲存。",
    sample: "範例資料",
    house: "安平樓",
    month: "2026 年 12 月",
    left: "還需收取",
    doors: "11 間裡已收齊 {n} 間",
    room: "{id} 號房",
    owing: "未收",
    paid: "已收",
    received: "已收到錢",
    ask: "你已收齊 {id} 號房的 {amount} 嗎？",
    confirm: "確認",
    notYet: "還沒有",
    stamp: "已收",
    receipt: "已記下 {amount}，{id} 號房的燈亮了。",
    reset: "重新開始",
    done: "這個月收完了。",
    darkLeft: ["整棟樓都亮了。", "還有一扇窗沒亮。", "還有兩扇窗沒亮。"],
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
    lede: "選一件事。每件事三步。",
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
