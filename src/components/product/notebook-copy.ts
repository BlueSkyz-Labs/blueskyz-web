import type { Language } from "@/data/site";

/**
 * Copy for the launch surfaces of Sổ Tâm: the book you can pick, the page you
 * can try, the year painting and the plain facts. A slug without an entry
 * renders none of them.
 *
 * Every sentence states something the web Beta already does (sotam repo:
 * ten books OD-40, year painting, closed page, seal). No price, no vendor or
 * cipher name (sotam OD-53), no sync, no open sign-up. Slogan and tagline are
 * the Owner's (sotam OD-44) and are never reworded. zh and zh-hant follow the
 * app's own published strings where one exists; native review is pending.
 */
export const BOOKS = [
  "reu",
  "son",
  "cham",
  "lua",
  "mun",
  "dong",
  "diep",
  "phap",
  "lam",
  "lanh",
] as const;
export type Book = (typeof BOOKS)[number];

/** Picture names of the 24 solar terms, from Lập Xuân (315°) onward. */
export const TERMS = [
  "lap-xuan",
  "vu-thuy",
  "kinh-trap",
  "xuan-phan",
  "thanh-minh",
  "coc-vu",
  "lap-ha",
  "tieu-man",
  "mang-chung",
  "ha-chi",
  "tieu-thu",
  "dai-thu",
  "lap-thu",
  "xu-thu",
  "bach-lo",
  "thu-phan",
  "han-lo",
  "suong-giang",
  "lap-dong",
  "tieu-tuyet",
  "dai-tuyet",
  "dong-chi",
  "tieu-han",
  "dai-han",
] as const;

export interface NotebookCopy {
  hero: {
    /** The slogan in two lines; the second is set in the accent. */
    hook: [string, string];
    tagline: string;
    open: string;
    tryHere: string;
    note: string;
    pick: string;
    names: Record<Book, string>;
  };
  try: {
    heading: string;
    lede: string;
    ask: string;
    label: string;
    placeholder: string;
    close: string;
    empty: string;
    closed: string;
    /** `{term}` is the solar term of the visitor's day. */
    closedBody: string;
    again: string;
    open: string;
    /** Names of the 24 terms, same order as TERMS. */
    terms: string[];
  };
  year: { heading: string; lede: string; alt: string };
  facts: {
    heading: string;
    items: { title: string; body: string }[];
    end: string;
  };
}

const list = (value: string) => value.split("|");

const vi: NotebookCopy = {
  hero: {
    hook: ["Rồi hôm nay", "cũng thành ngày xưa."],
    tagline: "Giữ điều có ý nghĩa.",
    open: "Mở cuốn sổ",
    tryHere: "Viết thử một dòng",
    note: "Không cần tài khoản. Điều bạn viết nằm lại trong trình duyệt này.",
    pick: "Chọn cuốn sổ của bạn",
    names: {
      reu: "Rêu",
      son: "Son",
      cham: "Chàm",
      lua: "Lụa",
      mun: "Mun",
      dong: "Trống Đồng",
      diep: "Điệp",
      phap: "Pháp Lam",
      lam: "Men Lam",
      lanh: "Lãnh Mỹ\u00a0A",
    },
  },
  try: {
    heading: "Viết một dòng cho hôm nay, rồi khép trang lại.",
    lede: "Đây là trang giấy thử. Trang web này không lưu và không gửi dòng chữ của bạn đi đâu cả.",
    ask: "Hôm nay có gì đáng giữ lại?",
    label: "Dòng viết thử của bạn",
    placeholder: "Chiều nay trời nhiều gió…",
    close: "Khép trang",
    empty: "Trang còn trắng. Bạn viết một dòng trước nhé.",
    closed: "Trang đã khép.",
    closedBody:
      "Bức tranh là tiết {term}, con dấu là ngày hôm nay. Trong cuốn sổ thật, ngày này năm sau bạn có thể gặp lại trang này.",
    again: "Viết dòng khác",
    open: "Viết trong cuốn sổ thật",
    terms: list(
      "Lập Xuân|Vũ Thủy|Kinh Trập|Xuân Phân|Thanh Minh|Cốc Vũ|Lập Hạ|Tiểu Mãn|Mang Chủng|Hạ Chí|Tiểu Thử|Đại Thử|Lập Thu|Xử Thử|Bạch Lộ|Thu Phân|Hàn Lộ|Sương Giáng|Lập Đông|Tiểu Tuyết|Đại Tuyết|Đông Chí|Tiểu Hàn|Đại Hàn",
    ),
  },
  year: {
    heading: "Khép một trang, bức tranh năm thêm một nét màu.",
    lede: "Cả năm là một bức tranh dài đã vẽ sẵn bằng mực. Ngày nào bạn viết, chỗ ấy lên màu. Ngày nào bỏ trống thì vẫn là tranh mực, không ai nhắc, không ai đếm.",
    alt: "Bức tranh dài vẽ một năm trong nhà Việt: ấm nước trên bếp than, cành đào, chiếc ô vàng, chum nước mưa, chiếc võng, quạt và dưa hấu, chú mèo ngủ trên tường, nải chuối và cốm, chùm hồng, dây phơi áo, ô cửa bếp sáng đèn.",
  },
  facts: {
    heading: "Bốn điều nên biết trước khi viết.",
    items: [
      {
        title: "Mở ra là viết.",
        body: "Không cần tài khoản, không cần cài đặt. Dùng được trên điện thoại và máy tính, với sáu ngôn ngữ.",
      },
      {
        title: "Chữ nằm lại trong trình duyệt.",
        body: "Xóa dữ liệu trình duyệt là mất các trang đã viết. Riêng Safari có thể tự xóa nếu bạn không mở sổ trong bảy ngày. Thỉnh thoảng, bạn nên tải một bản sao lưu có mật khẩu về máy.",
      },
      {
        title: "Không điểm, không chuỗi ngày.",
        body: "Bỏ vài hôm rồi quay lại cũng được. Sổ không chấm điểm tâm trạng và không dùng điều bạn viết để quảng cáo.",
      },
      {
        title: "Đây là bản Beta.",
        body: "Bản web đã mở. Ứng dụng Android và iOS còn đang phát triển.",
      },
    ],
    end: "Hôm nay, bạn muốn giữ lại điều gì?",
  },
};

const en: NotebookCopy = {
  hero: {
    hook: ["One day, this", "will be long ago."],
    tagline: "Keep what matters.",
    open: "Open the book",
    tryHere: "Try writing a line",
    note: "No account needed. What you write stays in this browser.",
    pick: "Choose your book",
    names: {
      reu: "Moss",
      son: "Vermilion",
      cham: "Indigo",
      lua: "Silk",
      mun: "Ebony",
      dong: "Bronze Drum",
      diep: "Shell Paper",
      phap: "Enamel",
      lam: "Blue Glaze",
      lanh: "Black Silk",
    },
  },
  try: {
    heading: "Write one line for today, then close the page.",
    lede: "This is a practice page. This website does not save your line or send it anywhere.",
    ask: "What from today is worth keeping?",
    label: "Your practice line",
    placeholder: "Windy this afternoon…",
    close: "Close the page",
    empty: "The page is still blank. Write a line first.",
    closed: "The page is closed.",
    closedBody:
      "The picture is the season of {term}; the seal is today’s date. In the real book, you may meet this page again a year from now.",
    again: "Write another line",
    open: "Write in the real book",
    terms: list(
      "Beginning of Spring|Rain Water|Awakening of Insects|Spring Equinox|Clear and Bright|Grain Rain|Beginning of Summer|Lesser Fullness|Grain in Ear|Summer Solstice|Lesser Heat|Great Heat|Beginning of Autumn|End of Heat|White Dew|Autumn Equinox|Cold Dew|Frost Descent|Beginning of Winter|Lesser Snow|Great Snow|Winter Solstice|Lesser Cold|Great Cold",
    ),
  },
  year: {
    heading: "Close a page, and the year gains a stroke of colour.",
    lede: "The whole year is one long painting, already drawn in ink. The days you write turn to colour. The days you skip stay as ink. Nobody reminds you and nobody counts.",
    alt: "A long painting of a year in a Vietnamese home: a kettle on a charcoal stove, peach blossom, a yellow umbrella, a rainwater jar, a hammock, a fan and watermelon, a cat asleep on a wall, bananas and young rice, persimmons, a washing line, a lit kitchen window.",
  },
  facts: {
    heading: "Four things to know before you write.",
    items: [
      {
        title: "Open it and write.",
        body: "No account and nothing to install. It works on a phone or a computer, in six languages.",
      },
      {
        title: "Your words stay in the browser.",
        body: "Clearing browser data deletes your pages. Safari may also delete them if you do not open the book for seven days. Now and then, download a backup locked with a password.",
      },
      {
        title: "No scores, no streaks.",
        body: "Miss a few days and come back. The book does not grade your mood, and what you write is never used for ads.",
      },
      {
        title: "This is a Beta.",
        body: "The web version is open. The Android and iOS apps are still in development.",
      },
    ],
    end: "What would you keep from today?",
  },
};

const zh: NotebookCopy = {
  hero: {
    hook: ["今天，", "也会成为从前。"],
    tagline: "留住有意义的事。",
    open: "打开本子",
    tryHere: "试写一行",
    note: "无需账号。你写下的内容留在这个浏览器里。",
    pick: "选一本属于你的",
    names: {
      reu: "苔",
      son: "朱",
      cham: "靛",
      lua: "绢",
      mun: "乌木",
      dong: "铜鼓",
      diep: "蚌纸",
      phap: "珐蓝",
      lam: "青花",
      lanh: "黑绸",
    },
  },
  try: {
    heading: "为今天写一行，然后合上这一页。",
    lede: "这是一页试写纸。本网站不会保存你写的字，也不会把它发送到任何地方。",
    ask: "今天有什么值得留下？",
    label: "你的试写",
    placeholder: "今天下午风很大……",
    close: "合上这一页",
    empty: "纸上还是空白。先写一行吧。",
    closed: "这一页已合上。",
    closedBody:
      "画的是{term}，印章是今天的日期。在真正的本子里，明年的今天，你也许会再遇见这一页。",
    again: "再写一行",
    open: "写进真正的本子",
    terms: list(
      "立春|雨水|惊蛰|春分|清明|谷雨|立夏|小满|芒种|夏至|小暑|大暑|立秋|处暑|白露|秋分|寒露|霜降|立冬|小雪|大雪|冬至|小寒|大寒",
    ),
  },
  year: {
    heading: "每合上一页，就添一笔颜色。",
    lede: "一整年是一幅长画，早已用墨线画好。写过的日子会染上颜色，空着的日子仍是水墨。没有人催，也没有人数。",
    alt: "一幅长画，画着越南家中的一年：炭炉上的水壶、桃枝、黄伞、接雨水的陶缸、吊床、电扇与西瓜、墙头睡着的猫、香蕉与扁米、柿子、晾衣绳、亮着灯的厨房窗。",
  },
  facts: {
    heading: "先说四件事。",
    items: [
      {
        title: "打开就能写。",
        body: "无需账号，也无需安装。手机和电脑都能用，支持六种语言。",
      },
      {
        title: "文字留在浏览器里。",
        body: "清除浏览器数据，页面也会消失。若七天没有打开本子，Safari 也可能自动删除页面。有值得留下的内容，请下载一份带密码的备份。",
      },
      {
        title: "不打分，不计天数。",
        body: "停几天再回来也没关系。本子不评判你的心情，也不会用你写的内容投放广告。",
      },
      {
        title: "现在是测试版（Beta）。",
        body: "网页版已开放。Android 与 iOS 应用仍在开发中。",
      },
    ],
    end: "今天，你想留下什么？",
  },
};

const zhHant: NotebookCopy = {
  hero: {
    hook: ["今天，", "也會成為從前。"],
    tagline: "留住有意義的事。",
    open: "打開本子",
    tryHere: "試寫一行",
    note: "無需帳號。你寫下的內容留在這個瀏覽器裡。",
    pick: "選一本屬於你的",
    names: {
      reu: "苔",
      son: "朱",
      cham: "靛",
      lua: "絹",
      mun: "烏木",
      dong: "銅鼓",
      diep: "蚌紙",
      phap: "琺藍",
      lam: "青花",
      lanh: "黑綢",
    },
  },
  try: {
    heading: "為今天寫一行，然後合上這一頁。",
    lede: "這是一頁試寫紙。本網站不會儲存你寫的字，也不會把它傳送到任何地方。",
    ask: "今天有什麼值得留下？",
    label: "你的試寫",
    placeholder: "今天下午風很大……",
    close: "合上這一頁",
    empty: "紙上還是空白。先寫一行吧。",
    closed: "這一頁已合上。",
    closedBody:
      "畫的是{term}，印章是今天的日期。在真正的本子裡，明年的今天，你也許會再遇見這一頁。",
    again: "再寫一行",
    open: "寫進真正的本子",
    terms: list(
      "立春|雨水|驚蟄|春分|清明|穀雨|立夏|小滿|芒種|夏至|小暑|大暑|立秋|處暑|白露|秋分|寒露|霜降|立冬|小雪|大雪|冬至|小寒|大寒",
    ),
  },
  year: {
    heading: "每合上一頁，就添一筆顏色。",
    lede: "一整年是一幅長畫，早已用墨線畫好。寫過的日子會染上顏色，空著的日子仍是水墨。沒有人催，也沒有人數。",
    alt: "一幅長畫，畫著越南家中的一年：炭爐上的水壺、桃枝、黃傘、接雨水的陶缸、吊床、電扇與西瓜、牆頭睡著的貓、香蕉與扁米、柿子、曬衣繩、亮著燈的廚房窗。",
  },
  facts: {
    heading: "先說四件事。",
    items: [
      {
        title: "打開就能寫。",
        body: "無需帳號，也無需安裝。手機和電腦都能用，支援六種語言。",
      },
      {
        title: "文字留在瀏覽器裡。",
        body: "清除瀏覽器資料，頁面也會消失。若七天沒有打開本子，Safari 也可能自動刪除頁面。有值得留下的內容，請下載一份有密碼的備份。",
      },
      {
        title: "不打分，不計天數。",
        body: "停幾天再回來也沒關係。本子不評判你的心情，也不會用你寫的內容投放廣告。",
      },
      {
        title: "現在是測試版（Beta）。",
        body: "網頁版已開放。Android 與 iOS 應用程式仍在開發中。",
      },
    ],
    end: "今天，你想留下什麼？",
  },
};

export const NOTEBOOK: Record<
  string,
  Record<Language, NotebookCopy> | undefined
> = {
  sotam: { vi, en, zh, "zh-hant": zhHant },
};

/** Where the notebook's own pictures live (copied from the sotam repo). */
export const NOTEBOOK_ART = "/products/sotam/notebook";
