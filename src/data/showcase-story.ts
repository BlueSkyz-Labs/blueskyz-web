import type { Language } from "../lib/i18n.ts";

/**
 * Showcase story (Owner 2026-11-10): one page that tells the three products
 * as three short stories, with the newest screens of each.
 *
 * Truth rules (PUBLIC_CONTENT_STANDARD C3/C4, showcase truth rules):
 * - Every screen is a real capture of the running application, with synthetic
 *   demo data only: no real tenant, journal text or account.
 * - YENLUME screens come from the product's own showcase record, so their
 *   date and revision are the record's. Sổ Tâm and Vững Tay Lái screens were
 *   taken on 2026-11-10 (GMT+7) from a local test build of the revisions in
 *   `CAPTURE`: 390 CSS px wide at 2x on a phone, 700 (Sổ Tâm) and 768 (Vững
 *   Tay Lái) unfolded. YENLUME has no current unfolded capture, so it shows
 *   none.
 * - The device frames (status strip, camera cut-out, hinge) are illustration
 *   drawn in CSS around the captures; they name no device maker or model.
 * - Each sentence describes only what its screen shows at that revision. The
 *   product stage shown beside each title comes from the product registry at
 *   render time, never from this file.
 * - The four languages say the same things. zh / zh-hant text is
 *   machine-assisted, pending native review.
 */
type Localized = Record<Language, string>;

interface ScreenText {
  title: Localized;
  body: Localized;
}

/**
 * A screen shown from the product's own showcase record
 * (`src/content/showcases/<slug>.yaml`): image, size, alt text and capture
 * date come from there, so this page cannot keep an older app than the
 * product page. Wording here names no figure that a new capture may change.
 */
export interface RecordScreen extends ScreenText {
  /** Screen id in the record. */
  capture: string;
}

export interface ShowcaseScreen extends ScreenText {
  /** File stem under /showcase/2026-11/ (`<stem>.webp`, `<stem>-480.webp`). */
  file: string;
  width: number;
  height: number;
  alt: Localized;
}

export interface ShowcaseAct {
  /** Product slug in the registry; also the section anchor. */
  slug: "yenlume" | "sotam" | "vungtaylai";
  title: Localized;
  intro: Localized;
  screens: (RecordScreen | ShowcaseScreen)[];
}

export const CAPTURE = {
  date: "2026-11-10",
  revisions: {
    sotam: "55ef986",
    vungtaylai: "920013c",
  },
} as const;

const PHONE_TALL = { width: 780, height: 1688 } as const;

export const SHOWCASE_META: Record<
  Language,
  { title: string; description: string }
> = {
  vi: {
    title: "Showcase: chuyện thường ngày, kể bằng ba ứng dụng",
    description:
      "Đi qua giao diện của YENLUME, Sổ Tâm và Vững Tay Lái trong ba câu chuyện ngắn. Ảnh là màn hình thật của từng ứng dụng, dùng dữ liệu mẫu.",
  },
  en: {
    title: "Showcase: three everyday stories, told in three apps",
    description:
      "Walk through YENLUME, Sổ Tâm and Vững Tay Lái in three short stories. The images are real screens of each app, shown with sample data.",
  },
  zh: {
    title: "展示：三款应用，讲三个日常故事",
    description:
      "通过三个小故事查看 YENLUME、Sổ Tâm 和 Vững Tay Lái 的界面。图片是各应用的真实界面，使用示例数据。",
  },
  "zh-hant": {
    title: "展示：三款應用，講三個日常故事",
    description:
      "透過三個小故事檢視 YENLUME、Sổ Tâm 和 Vững Tay Lái 的介面。圖片是各應用的真實介面，使用範例資料。",
  },
};

export const SHOWCASE_COPY: Record<
  Language,
  {
    eyebrow: string;
    title: string;
    lede: string;
    note: string;
    jump: string;
    readStory: string;
    chapter: string;
    screenOf: string;
    ownerDeskLabel: string;
    foldLabel: string;
    frameNote: string;
    openProduct: string;
    closingTitle: string;
    closingLede: string;
    provenanceTitle: string;
    provenanceBody: string;
    revisionLabel: string;
    productsLink: string;
  }
> = {
  vi: {
    eyebrow: "Showcase",
    title: "Chuyện thường ngày, kể bằng ba ứng dụng.",
    lede: "Một chủ nhà đi thu tiền đầu tháng. Một người ngồi lại viết vài dòng cho mình. Một người sắp thi bằng lái. Mời bạn đi cùng họ qua những màn hình mới nhất của ba ứng dụng chúng tôi đang làm.",
    note: "Ảnh chụp từ bản chạy thử, ngày chụp ghi ở cuối trang. Dữ liệu trong ảnh là dữ liệu mẫu.",
    jump: "Đi tới từng câu chuyện",
    readStory: "Đọc câu chuyện",
    chapter: "Chương",
    screenOf: "Màn hình",
    ownerDeskLabel: "Trên máy tính của chủ nhà",
    foldLabel: "Trên màn hình gập mở",
    frameNote: "Khung máy quanh ảnh chỉ là hình minh họa.",
    openProduct: "Xem trang",
    closingTitle: "Muốn xem kỹ hơn?",
    closingLede:
      "Trang riêng của mỗi ứng dụng nói rõ nó đang ở giai đoạn nào, và hôm nay bạn dùng được những gì.",
    provenanceTitle: "Về các ảnh trên trang này",
    provenanceBody:
      "Mọi ảnh là màn hình thật của ứng dụng đang chạy, chụp từ bản chạy thử vào ngày ghi bên dưới. Dữ liệu trong ảnh là dữ liệu mẫu: không có người thuê, bài viết hay tài khoản thật.",
    revisionLabel: "mã nguồn",
    productsLink: "Tất cả sản phẩm",
  },
  en: {
    eyebrow: "Showcase",
    title: "Three everyday stories, told in three apps.",
    lede: "A landlord doing the rounds at the start of the month. Someone sitting down to write a few lines for themselves. Someone with a driving test coming up. Walk with them through the newest screens of the three apps we are building.",
    note: "Captured from test builds; the dates are at the end of the page. The data in the images is sample data.",
    jump: "Go to each story",
    readStory: "Read the story",
    chapter: "Chapter",
    screenOf: "Screen",
    ownerDeskLabel: "On the owner's computer",
    foldLabel: "On an unfolded screen",
    frameNote: "The device frames around the screens are illustration only.",
    openProduct: "Open the page for",
    closingTitle: "Want a closer look?",
    closingLede:
      "Each app's own page says which stage it is in and what you can use today.",
    provenanceTitle: "About the images on this page",
    provenanceBody:
      "Every image is a real screen of the running app, captured from a test build on the date below. The data in the images is sample data: no real tenant, journal entry or account.",
    revisionLabel: "source",
    productsLink: "All products",
  },
  zh: {
    eyebrow: "展示",
    title: "三个日常故事，由三款应用来讲。",
    lede: "一位房东在月初挨间收租。一个人坐下来，为自己写几行字。一个人快要考驾照了。请跟着他们，看看我们正在开发的三款应用的最新界面。",
    note: "截图取自测试版本，截图日期写在页面末尾。图中的数据是示例数据。",
    jump: "前往各个故事",
    readStory: "阅读这个故事",
    chapter: "第",
    screenOf: "界面",
    ownerDeskLabel: "在房东的电脑上",
    foldLabel: "在展开的折叠屏上",
    frameNote: "截图外的设备边框仅为示意。",
    openProduct: "查看页面：",
    closingTitle: "想看得更仔细？",
    closingLede:
      "每款应用自己的页面都写明它处于哪个阶段，以及你今天能用到什么。",
    provenanceTitle: "关于本页的图片",
    provenanceBody:
      "每张图片都是应用运行时的真实界面，于下方日期取自测试版本。图片中的数据是示例数据：没有真实的租客、日记或账号。",
    revisionLabel: "源代码",
    productsLink: "全部产品",
  },
  "zh-hant": {
    eyebrow: "展示",
    title: "三個日常故事，由三款應用來講。",
    lede: "一位房東在月初挨間收租。一個人坐下來，為自己寫幾行字。一個人快要考駕照了。請跟著他們，看看我們正在開發的三款應用的最新介面。",
    note: "截圖取自測試版本，截圖日期寫在頁面末尾。圖中的資料是範例資料。",
    jump: "前往各個故事",
    readStory: "閱讀這個故事",
    chapter: "第",
    screenOf: "介面",
    ownerDeskLabel: "在房東的電腦上",
    foldLabel: "在展開的摺疊螢幕上",
    frameNote: "截圖外的裝置邊框僅為示意。",
    openProduct: "檢視頁面：",
    closingTitle: "想看得更仔細？",
    closingLede:
      "每款應用自己的頁面都寫明它處於哪個階段，以及你今天能用到什麼。",
    provenanceTitle: "關於本頁的圖片",
    provenanceBody:
      "每張圖片都是應用執行時的真實介面，於下方日期取自測試版本。圖片中的資料是範例資料：沒有真實的租客、日記或帳號。",
    revisionLabel: "原始碼",
    productsLink: "全部產品",
  },
};

/** The owner's desktop view that closes the YENLUME story (1440x900 CSS px). */
export const OWNER_DESK = {
  capture: "setup",
  body: {
    vi: "Về đến bàn, chủ nhà gặp lại đúng những con số ấy trên trang tổng quan: còn phải thu bao nhiêu, hôm nay làm gì trước.",
    en: "Back at the desk, the same numbers are waiting on the owner's overview: how much is still to collect, and what to do first today.",
    zh: "回到桌前，同样的数字已经在房东的总览页上等着：还有多少待收，今天先做哪件事。",
    "zh-hant":
      "回到桌前，同樣的數字已經在房東的總覽頁上等著：還有多少待收，今天先做哪件事。",
  },
} as const;

/**
 * One capture per story at an unfolded-screen width (same build, same data).
 * YENLUME has none: its current app has no capture at that width yet.
 * Shown in a book-style frame that opens as it scrolls into view.
 */
export const FOLD_SCREENS: Partial<
  Record<
    ShowcaseAct["slug"],
    {
      file: string;
      width: number;
      height: number;
      body: Localized;
      alt: Localized;
    }
  >
> = {
  sotam: {
    file: "sotam-fold",
    width: 1200,
    height: 1396,
    body: {
      vi: "Màn hình rộng hơn, trang vẫn vậy: một câu hỏi, và thật nhiều khoảng trống.",
      en: "On a wider screen the page stays the same: one question, and plenty of empty space.",
      zh: "屏幕更宽了，页面还是那样：一个问题，和大片留白。",
      "zh-hant": "螢幕更寬了，頁面還是那樣：一個問題，和大片留白。",
    },
    alt: {
      vi: "Trang hôm nay của Sổ Tâm ở chiều rộng 700 px, với câu hỏi “Hôm nay, bạn có thể dành một hơi thở chỉ cho riêng mình không?”.",
      en: "Sổ Tâm today page at 700 px wide, with the prompt “Hôm nay, bạn có thể dành một hơi thở chỉ cho riêng mình không?”.",
      zh: "700 像素宽的 Sổ Tâm 今日页面，提示语为“Hôm nay, bạn có thể dành một hơi thở chỉ cho riêng mình không?”。",
      "zh-hant":
        "700 像素寬的 Sổ Tâm 今日頁面，提示語為「Hôm nay, bạn có thể dành một hơi thở chỉ cho riêng mình không?」。",
    },
  },
  vungtaylai: {
    file: "vungtaylai-fold",
    width: 1200,
    height: 1396,
    body: {
      vi: "Một màn hình là đủ: thẻ việc hôm nay, cùng ba lối tắt Thi thử, Biển báo, Sa hình.",
      en: "One screen holds it all: today's task card and three shortcuts, to the mock test, road signs and the driving course.",
      zh: "一屏就够了：今日任务卡片，加上模拟考试、交通标志、场地驾驶三个快捷入口。",
      "zh-hant":
        "一個畫面就夠了：今日任務卡片，加上模擬考試、交通標誌、場地駕駛三個捷徑。",
    },
    alt: {
      vi: "Trang “Việc hôm nay” của Vững Tay Lái ở chiều rộng 768 px, với thẻ “Học một chủ đề chính thức mới” và ba lối tắt “Thi thử”, “Biển báo”, “Sa hình”.",
      en: "Vững Tay Lái page “Việc hôm nay” at 768 px wide, with the card “Học một chủ đề chính thức mới” and three shortcuts “Thi thử”, “Biển báo”, “Sa hình”.",
      zh: "768 像素宽的 Vững Tay Lái 页面“Việc hôm nay”，含卡片“Học một chủ đề chính thức mới”和三个快捷入口“Thi thử”“Biển báo”“Sa hình”。",
      "zh-hant":
        "768 像素寬的 Vững Tay Lái 頁面「Việc hôm nay」，含卡片「Học một chủ đề chính thức mới」和三個捷徑「Thi thử」「Biển báo」「Sa hình」。",
    },
  },
};

export const SHOWCASE_ACTS: ShowcaseAct[] = [
  {
    slug: "yenlume",
    title: {
      vi: "Đầu tháng, ở một ngôi nhà có phòng cho thuê.",
      en: "The start of the month, in a house of rented rooms.",
      zh: "月初，在一栋出租屋里。",
      "zh-hant": "月初，在一棟出租屋裡。",
    },
    intro: {
      vi: "Dãy nhà trong dữ liệu mẫu có 4 phòng. Việc của cả tháng nằm gọn trong vài màn hình, chữ to, nút lớn.",
      en: "The building in the sample data has 4 rooms. A month of work sits on a few screens, with large type and big buttons.",
      zh: "示例数据里的出租屋有 4 间房。一整个月的事，都收在几个大字、大按钮的界面里。",
      "zh-hant":
        "範例資料裡的出租屋有 4 間房。一整個月的事，都收在幾個大字、大按鈕的介面裡。",
    },
    screens: [
      {
        capture: "today",
        title: {
          vi: "Mở máy, thấy ngay còn phải thu bao nhiêu",
          en: "Open it and see what is still to collect",
          zh: "一打开，就看到还需收多少",
          "zh-hant": "一打開，就看到還需收多少",
        },
        body: {
          vi: "Dưới lời chào là số tiền còn phải thu trong tháng, số đã thu và nút “Đi thu tiền”.",
          en: "Below the greeting are the amount still to collect this month, the amount already collected and a “Collect rent” button.",
          zh: "问候语下面是本月还需收款的金额、已收的金额，和“去收款”按钮。",
          "zh-hant":
            "問候語下面是本月還需收款的金額、已收的金額，和「前往收款」按鈕。",
        },
      },
      {
        capture: "utilities",
        title: {
          vi: "Ghi điện nước, phòng này nối phòng kia",
          en: "Meter readings, one door after the next",
          zh: "抄水电表，一间接着一间",
          "zh-hant": "抄水電錶，一間接著一間",
        },
        body: {
          vi: "Danh sách “Chưa ghi” cho biết còn phòng nào. Bấm “Ghi phòng tiếp theo” để ghi lần lượt.",
          en: "The “Not recorded” list shows which rooms are left. Tap “Record the next room” to go through them in turn.",
          zh: "“未记录”列表告诉你还剩哪些房间。点“记录下一间房”，一间一间抄下去。",
          "zh-hant":
            "「未記錄」清單告訴你還剩哪些房間。點「記錄下一間房」，一間一間抄下去。",
        },
      },
      {
        capture: "collect",
        title: {
          vi: "Nhận tiền phòng nào, đánh dấu phòng đó",
          en: "Rent comes in, mark that room",
          zh: "收到哪间的钱，就标记哪间",
          "zh-hant": "收到哪間的錢，就標記哪間",
        },
        body: {
          vi: "Mục “Cần thu” ghi rõ từng phòng còn nợ bao nhiêu. Nhận tiền rồi thì bấm “Đã nhận tiền”.",
          en: "“To collect” shows how much each room still owes. Once the money is in, tap “Money received”.",
          zh: "“待收款”写明每间房还欠多少。收到钱后，点“已收到款项”。",
          "zh-hant":
            "「待收款」寫明每間房還欠多少。收到錢後，點「已收到款項」。",
        },
      },
      {
        capture: "candlelight",
        title: {
          vi: "Tối đến, màn hình dịu lại",
          en: "Come evening, the screen softens",
          zh: "到了晚上，屏幕柔和下来",
          "zh-hant": "到了晚上，螢幕柔和下來",
        },
        body: {
          vi: "Vẫn là màn hình Hôm nay, đổi sang nền tối và màu ấm.",
          en: "The same Today screen, on a dark background with warm colours.",
          zh: "还是今天的界面，换成深色背景和暖色。",
          "zh-hant": "還是今天的介面，換成深色背景和暖色。",
        },
      },
    ],
  },
  {
    slug: "sotam",
    title: {
      vi: "Một trang giấy cho riêng mình.",
      en: "A page that is only yours.",
      zh: "只属于自己的一页。",
      "zh-hant": "只屬於自己的一頁。",
    },
    intro: {
      vi: "Sổ Tâm là cuốn nhật ký riêng tư. Ở bản Web hiện nay, điều bạn viết nằm lại ngay trong trình duyệt, không cần tài khoản.",
      en: "Sổ Tâm is a private journal. In today's web version, what you write stays in your browser, and no account is needed.",
      zh: "Sổ Tâm 是一本私密日记。在目前的网页版里，你写下的内容就留在浏览器中，不需要账号。",
      "zh-hant":
        "Sổ Tâm 是一本私密日記。在目前的網頁版裡，你寫下的內容就留在瀏覽器中，不需要帳號。",
    },
    screens: [
      {
        file: "sotam-today",
        ...PHONE_TALL,
        title: {
          vi: "Bắt đầu từ một câu hỏi nhỏ",
          en: "It starts with a small question",
          zh: "从一个小问题开始",
          "zh-hant": "從一個小問題開始",
        },
        body: {
          vi: "Trang Hôm nay ghi ngày, ghi tiết khí, rồi khẽ hỏi một câu. Chưa hợp thì đổi câu khác, hoặc ẩn đi.",
          en: "The Today page gives the date and the solar term, then asks one quiet question. If it does not fit, ask for another, or hide it.",
          zh: "“今天”页写着日期和节气，然后轻轻问一个问题。不合适，就换一个，或者把它隐藏。",
          "zh-hant":
            "「今天」頁寫著日期和節氣，然後輕輕問一個問題。不合適，就換一個，或者把它隱藏。",
        },
        alt: {
          vi: "Trang Hôm nay của Sổ Tâm: “Thứ Ba, 10 tháng 11”, dòng “Tiết Lập Đông” và câu gợi ý “Ngay lúc này, điều gì đang ở gần bạn nhất?”.",
          en: "Sổ Tâm Today page: “Thứ Ba, 10 tháng 11”, the line “Tiết Lập Đông” and the prompt “Ngay lúc này, điều gì đang ở gần bạn nhất?”.",
          zh: "Sổ Tâm“今天”页：“Thứ Ba, 10 tháng 11”、“Tiết Lập Đông”一行，以及提示“Ngay lúc này, điều gì đang ở gần bạn nhất?”。",
          "zh-hant":
            "Sổ Tâm「今天」頁：「Thứ Ba, 10 tháng 11」、「Tiết Lập Đông」一行，以及提示「Ngay lúc này, điều gì đang ở gần bạn nhất?」。",
        },
      },
      {
        file: "sotam-write",
        ...PHONE_TALL,
        title: {
          vi: "Viết xuống, và thấy bài đã được lưu",
          en: "Write it down, and see that it is kept",
          zh: "写下来，并看到它已保存",
          "zh-hant": "寫下來，並看到它已儲存",
        },
        body: {
          vi: "Gõ vài dòng. Ngay bên dưới hiện nhãn “Đã lưu trên thiết bị” cùng số từ bạn vừa viết.",
          en: "Type a few lines. Just below, the label “Đã lưu trên thiết bị” (saved on this device) appears with your word count.",
          zh: "写几行字。下方随即出现“Đã lưu trên thiết bị”（已保存在此设备）标签和你刚写的字数。",
          "zh-hant":
            "寫幾行字。下方隨即出現「Đã lưu trên thiết bị」（已儲存在此裝置）標籤和你剛寫的字數。",
        },
        alt: {
          vi: "Trang Hôm nay của Sổ Tâm với một dòng viết mẫu, nhãn “Đã lưu trên thiết bị” và “11 từ”.",
          en: "Sổ Tâm Today page with one sample line of writing, the label “Đã lưu trên thiết bị” and “11 từ”.",
          zh: "Sổ Tâm“今天”页，有一行示例文字、“Đã lưu trên thiết bị”标签和“11 từ”。",
          "zh-hant":
            "Sổ Tâm「今天」頁，有一行範例文字、「Đã lưu trên thiết bị」標籤和「11 từ」。",
        },
      },
      {
        file: "sotam-mood",
        ...PHONE_TALL,
        title: {
          vi: "Gọi tên tâm trạng, khi bạn muốn",
          en: "Name the mood, when you want to",
          zh: "想说的时候，给心情起个名字",
          "zh-hant": "想說的時候，給心情起個名字",
        },
        body: {
          vi: "Phần này không bắt buộc. Chọn một từ, như “Nhẹ lòng”. Thêm một điểm chạm, như “Tri ân”.",
          en: "This part is optional. Choose a word, such as “Nhẹ lòng” (light-hearted). Add a touchpoint, such as “Tri ân” (gratitude).",
          zh: "这一部分不是必填。选一个词，比如“Nhẹ lòng”（轻松）。再加一个触点，比如“Tri ân”（感恩）。",
          "zh-hant":
            "這一部分不是必填。選一個詞，比如「Nhẹ lòng」（輕鬆）。再加一個觸點，比如「Tri ân」（感恩）。",
        },
        alt: {
          vi: "Sổ Tâm: hàng từ tâm trạng với “Nhẹ lòng” đang chọn và nhóm “Điểm chạm” với “Tri ân” đang chọn.",
          en: "Sổ Tâm: a row of mood words with “Nhẹ lòng” selected and a “Điểm chạm” group with “Tri ân” selected.",
          zh: "Sổ Tâm：一行心情词语，已选“Nhẹ lòng”；“Điểm chạm”一组，已选“Tri ân”。",
          "zh-hant":
            "Sổ Tâm：一行心情詞語，已選「Nhẹ lòng」；「Điểm chạm」一組，已選「Tri ân」。",
        },
      },
      {
        file: "sotam-memories",
        ...PHONE_TALL,
        title: {
          vi: "Rồi một ngày, lật lại",
          en: "And one day, turn back the pages",
          zh: "有一天，再翻回来看",
          "zh-hant": "有一天，再翻回來看",
        },
        body: {
          vi: "Tab Ký ức xếp những trang đã hoàn tất theo năm và tháng, chỉ trên thiết bị này. Tab hiện ở trạng thái xem trước.",
          en: "The Memories tab arranges finished pages by year and month, on this device only. The tab is still a preview.",
          zh: "“记忆”标签页按年和月排列已完成的页面，只在这台设备上。该标签页目前仍是预览状态。",
          "zh-hant":
            "「記憶」頁籤依年和月排列已完成的頁面，只在這台裝置上。該頁籤目前仍是預覽狀態。",
        },
        alt: {
          vi: "Tab “Ký ức” của Sổ Tâm với mục “Cây thời gian”, năm 2026, tháng 11 năm 2026 và “0 trang”.",
          en: "Sổ Tâm “Ký ức” tab with the “Cây thời gian” section, the year 2026, “tháng 11 năm 2026” and “0 trang”.",
          zh: "Sổ Tâm“Ký ức”页签，含“Cây thời gian”栏目、2026 年、“tháng 11 năm 2026”和“0 trang”。",
          "zh-hant":
            "Sổ Tâm「Ký ức」頁籤，含「Cây thời gian」欄目、2026 年、「tháng 11 năm 2026」和「0 trang」。",
        },
      },
    ],
  },
  {
    slug: "vungtaylai",
    title: {
      vi: "Từ câu hỏi đầu tiên đến ngày thi.",
      en: "From the first question to test day.",
      zh: "从第一道题到考试那天。",
      "zh-hant": "從第一道題到考試那天。",
    },
    intro: {
      vi: "Vững Tay Lái dành cho người đang học lái và ôn thi bằng lái xe. Bản Beta đã mở trên web, không cần tài khoản. Nội dung do ứng dụng tự biên soạn, có ghi nguồn. Đây không phải ứng dụng của cơ quan nhà nước.",
      en: "Vững Tay Lái is for people learning to drive and studying for the Vietnamese licence. The web Beta is open, with no account needed. The app writes its own learning content and names its sources. It is not a government app.",
      zh: "Vững Tay Lái 为正在学车、备考越南驾照的人而做。网页 Beta 版已开放，无需账号。学习内容由应用自行编写，并注明来源。它不是政府机关的应用。",
      "zh-hant":
        "Vững Tay Lái 為正在學車、備考越南駕照的人而做。網頁 Beta 版已開放，無需帳號。學習內容由應用自行編寫，並註明來源。它不是政府機關的應用。",
    },
    screens: [
      {
        file: "vungtaylai-today",
        ...PHONE_TALL,
        title: {
          vi: "Mỗi ngày, một việc vừa sức",
          en: "Each day, one task you can manage",
          zh: "每天，一件力所能及的事",
          "zh-hant": "每天，一件力所能及的事",
        },
        body: {
          vi: "Chọn xong giai đoạn, trang Hôm nay chỉ giao một việc. Lần này là một chủ đề mới: chừng 5 phút, 5 câu.",
          en: "Once you choose your stage, the Today page hands you a single task. This time it is a new topic: about 5 minutes, 5 questions.",
          zh: "选好阶段后，“今天”页只交给你一件事。这一次是一个新主题：大约 5 分钟，5 道题。",
          "zh-hant":
            "選好階段後，「今天」頁只交給你一件事。這一次是一個新主題：大約 5 分鐘，5 道題。",
        },
        alt: {
          vi: "Trang “Việc hôm nay” của Vững Tay Lái: giai đoạn 3/6, thẻ “Học một chủ đề chính thức mới”, khoảng 5 phút, 5 câu, và lối tắt Thi thử, Biển báo, Sa hình.",
          en: "Vững Tay Lái “Việc hôm nay” page: stage 3 of 6, the card “Học một chủ đề chính thức mới”, about 5 minutes and 5 questions, and shortcuts to Thi thử, Biển báo and Sa hình.",
          zh: "Vững Tay Lái“Việc hôm nay”页：阶段 3/6，“Học một chủ đề chính thức mới”卡片，约 5 分钟、5 道题，以及 Thi thử、Biển báo、Sa hình 快捷入口。",
          "zh-hant":
            "Vững Tay Lái「Việc hôm nay」頁：階段 3/6，「Học một chủ đề chính thức mới」卡片，約 5 分鐘、5 道題，以及 Thi thử、Biển báo、Sa hình 捷徑。",
        },
      },
      {
        file: "vungtaylai-question",
        ...PHONE_TALL,
        title: {
          vi: "Câu điểm liệt, nhìn là nhận ra",
          en: "A critical question is plain to see",
          zh: "否决题，一眼就能认出",
          "zh-hant": "否決題，一眼就能認出",
        },
        body: {
          vi: "Đề bài và đáp án bày rõ ràng. Câu điểm liệt mang nhãn riêng, để người học chậm lại một nhịp.",
          en: "The situation and the answers are laid out clearly. A critical question (“câu điểm liệt”) carries its own label, so the learner slows down for it.",
          zh: "题目和选项摆得清清楚楚。否决题（“câu điểm liệt”）带有专门的标签，提醒学习者放慢一步。",
          "zh-hant":
            "題目和選項擺得清清楚楚。否決題（「câu điểm liệt」）帶有專門的標籤，提醒學習者放慢一步。",
        },
        alt: {
          vi: "Màn hình “Luyện tập” của Vững Tay Lái, câu 1/5 có nhãn “Câu điểm liệt” về đồ uống có cồn, với ba đáp án A, B, C.",
          en: "Vững Tay Lái “Luyện tập” screen, question 1 of 5 labelled “Câu điểm liệt”, about alcohol and getting home, with answers A, B and C.",
          zh: "Vững Tay Lái“Luyện tập”界面，第 1/5 题带“Câu điểm liệt”标签，内容是饮酒后如何回家，有 A、B、C 三个选项。",
          "zh-hant":
            "Vững Tay Lái「Luyện tập」介面，第 1/5 題帶「Câu điểm liệt」標籤，內容是飲酒後如何回家，有 A、B、C 三個選項。",
        },
      },
      {
        file: "vungtaylai-feedback",
        ...PHONE_TALL,
        title: {
          vi: "Chọn trước, đáp án sau",
          en: "Answer first, result after",
          zh: "先作答，后看答案",
          "zh-hant": "先作答，後看答案",
        },
        body: {
          vi: "Người học chọn đáp án, tự chấm mức tự tin, rồi mới thấy kết quả. Phần “Hiểu nhanh” ghi rõ do Vững Tay Lái biên soạn, kèm nguồn tham chiếu.",
          en: "The learner picks an answer, rates how sure they are, and only then sees the result. The “Hiểu nhanh” (quick understanding) note says it is written by Vững Tay Lái and lists its reference sources.",
          zh: "学习者先选答案，给自己的把握程度打分，然后才看到结果。“Hiểu nhanh”（快速理解）注明由 Vững Tay Lái 编写，并附参考来源。",
          "zh-hant":
            "學習者先選答案，給自己的把握程度打分，然後才看到結果。「Hiểu nhanh」（快速理解）註明由 Vững Tay Lái 編寫，並附參考來源。",
        },
        alt: {
          vi: "Vững Tay Lái sau khi trả lời: kết quả “Chính xác”, “Đáp án đúng: B”, phần “Hiểu nhanh” và mục “Nguồn tham chiếu (3)”.",
          en: "Vững Tay Lái after answering: the result “Chính xác”, “Đáp án đúng: B”, the “Hiểu nhanh” note and “Nguồn tham chiếu (3)”.",
          zh: "Vững Tay Lái 作答后：结果“Chính xác”、“Đáp án đúng: B”、“Hiểu nhanh”说明和“Nguồn tham chiếu (3)”。",
          "zh-hant":
            "Vững Tay Lái 作答後：結果「Chính xác」、「Đáp án đúng: B」、「Hiểu nhanh」說明和「Nguồn tham chiếu (3)」。",
        },
      },
      {
        file: "vungtaylai-journey",
        ...PHONE_TALL,
        title: {
          vi: "Luôn biết mình đang ở đâu",
          en: "Always know where you are",
          zh: "随时知道自己走到哪一步",
          "zh-hant": "隨時知道自己走到哪一步",
        },
        body: {
          vi: "Trang Hành trình vẽ sáu chặng, từ lúc mới tìm hiểu đến khi cầm bằng, và đánh dấu chặng bạn đang đi.",
          en: "The Journey page draws six stages, from first finding out to holding the licence, and marks the one you are on.",
          zh: "“旅程”页画出六段路，从刚开始了解到拿到驾照，并标出你正在走的那一段。",
          "zh-hant":
            "「旅程」頁畫出六段路，從剛開始了解到拿到駕照，並標出你正在走的那一段。",
        },
        alt: {
          vi: "Trang “Hành trình” của Vững Tay Lái: nhãn “Bạn đang ở: Học & luyện tập” và đường sáu giai đoạn, giai đoạn 3 được đánh dấu.",
          en: "Vững Tay Lái “Hành trình” page: the label “Bạn đang ở: Học & luyện tập” and a path of six stages with stage 3 marked.",
          zh: "Vững Tay Lái“Hành trình”页：“Bạn đang ở: Học & luyện tập”标签，以及六个阶段的路线，其中第 3 阶段被标出。",
          "zh-hant":
            "Vững Tay Lái「Hành trình」頁：「Bạn đang ở: Học & luyện tập」標籤，以及六個階段的路線，其中第 3 階段被標出。",
        },
      },
    ],
  },
];
