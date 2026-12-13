export type ShowcaseLang = "vi" | "en" | "zh" | "zh-hant";

export interface ShowcaseCopy {
  title: string;
  description: string;
  eyebrow: string;
  h1: string;
  heroLead: string;
  tryCta: string;
  heroNote: string;
  priceFree: string;
  pricePaid: string;
  priceLink: string;
  threeTitle: string;
  h1NoLight: string;
  threeTitleNoLight: string;
  f1Title: string;
  f1Body: string;
  f2Title: string;
  f2Body: string;
  f3Title: string;
  f3Body: string;
  /** Sample-data note under the screens (same wording as the product showcase). */
  disclosure: (capturedOn: string) => string;
  calmTitle: string;
  calm: [string, string, string];
  makerTitle: string;
  makerP1: string;
  makerP2: string;
  makerP3: string;
  makerTimeline: string;
  bandTitle: string;
  bandOpen: string;
  bandPrice: string;
  bandSmall: string;
  altToday: string;
  altWeb: string;
  altMeters: string;
  altCollect: string;
  altLit: string;
  altPainting: string;
  browserUrl: string;
  frameLabel: string;
}

export const SHOWCASE_COPY: Record<ShowcaseLang, ShowcaseCopy> = {
  vi: {
    title: "YENLUME, sổ thu tiền phòng trọ",
    description:
      "Sổ thu tiền phòng trọ trên điện thoại và máy tính. Ghi số điện nước là app tự tính tiền, người thuê quét mã để chuyển khoản.",
    eyebrow: "YENLUME",
    h1: "Một phòng thu đủ, một ô cửa sáng đèn.",
    heroLead: "Sổ thu tiền phòng trọ trên điện thoại và máy tính.",
    tryCta: "Dùng thử YENLUME",
    heroNote: "Thử trên sổ mẫu, chưa cần đăng ký.",
    priceFree: "Gói Hiên miễn phí đến 15 phòng.",
    pricePaid: "Nhiều phòng hơn: gói Sân 99.000đ/tháng, giá sáng lập.",
    priceLink: "Xem bảng giá",
    h1NoLight: "Mở ra là biết tháng này còn ai chưa đóng tiền.",
    threeTitleNoLight: "Hai việc làm được ngay",
    threeTitle: "Ba việc làm được ngay",
    f1Title: "Ghi số là ra tiền",
    f1Body: "Ghi số điện nước từng phòng, YENLUME tự tính tiền vào phiếu.",
    f2Title: "Người thuê quét mã để chuyển khoản",
    f2Body:
      "Mỗi hóa đơn chưa thu đủ có mã QR. Tiền vào thẳng tài khoản của bạn, không đi qua app.",
    f3Title: "Nhìn là biết phòng nào thu đủ",
    f3Body: "Phòng thu đủ tiền tháng thì ô phòng sáng lên.",
    disclosure: (d) =>
      `Ảnh chụp ngày ${d} từ app YENLUME bản thử. Chỉ dùng dữ liệu mẫu: không có người thuê, thanh toán hay dữ liệu cá nhân thật.`,
    calmTitle: "Yên tâm khi dùng",
    calm: [
      "Chữ to, nút lớn. Ghép máy một lần, sau đó mở app không cần mật khẩu.",
      "Số căn cước chỉ hiện 4 số cuối.",
      "Gửi phiếu thu cho người thuê qua tin nhắn: trên web là ảnh, trên app là tệp PDF.",
    ],
    makerTitle: "Người làm ra YENLUME",
    makerP1:
      "Tối cuối tháng, ở nhiều nhà có phòng cho thuê, đèn bàn sáng lâu hơn thường lệ. Trên bàn là cuốn tập học trò đã quăn mép, chiếc máy tính bỏ túi và mấy tấm ảnh đồng hồ điện chụp vội. Chủ nhà cộng từng khoản cho từng phòng, rồi nhắn từng người thuê. Lệch một số điện là sáng mai có một cuộc gọi khó nói.",
    makerP2:
      "YENLUME bắt đầu từ chiếc bàn ấy. Cuốn sổ vẫn còn đó, giờ nằm trong điện thoại: mở ra là thấy ai đã đóng, ai chưa. Phép cộng để máy làm. Con ghép máy một lần, sau đó ba mẹ tự mở, tự ghi.",
    makerP3: "Xong việc, đèn tắt sớm hơn một chút.",
    makerTimeline: "Từ 22/11/2026, YENLUME mở cho chủ nhà",
    bandTitle: "Thử trên sổ mẫu trước, đăng ký sau.",
    bandOpen: "Mở sổ mẫu",
    bandPrice: "Xem bảng giá",
    bandSmall: "Miễn phí đến 15 phòng. Thêm phòng thì lên gói Sân.",
    altToday: "Màn hình Hôm nay của YENLUME, dữ liệu mẫu",
    altWeb: "Bản dùng thử YENLUME trên máy tính, dữ liệu mẫu",
    altMeters: "Màn hình Ghi số, dữ liệu mẫu",
    altCollect: "Màn hình Thu tiền, dữ liệu mẫu",
    altLit: "Màn hình Phòng, dữ liệu mẫu: phòng đã thu đủ sáng lên",
    altPainting: "Tranh màu nước: bàn làm sổ cuối tháng dưới ánh đèn",
    browserUrl: "yenlume.blueskyzlabs.com/dung-thu",
    frameLabel: "Bản dùng thử trên trình duyệt",
  },
  en: {
    title: "YENLUME, a rent ledger for rental rooms",
    description:
      "A rent ledger for rental rooms, on phone and computer. Log the meter readings and the app works out the charges; tenants scan a QR code to pay by bank transfer.",
    eyebrow: "YENLUME",
    h1: "One room paid in full, one window lit.",
    heroLead: "A rent ledger for rental rooms, on your phone and computer.",
    tryCta: "Try YENLUME",
    heroNote: "Try it on a sample ledger, no sign-up needed.",
    priceFree: "The Hiên plan is free for up to 15 rooms.",
    pricePaid: "More rooms: the Sân plan, at the founding price.",
    priceLink: "See pricing",
    h1NoLight: "Open it and see who still owes rent this month.",
    threeTitleNoLight: "Two things you can do right away",
    threeTitle: "Three things you can do right away",
    f1Title: "Log the readings, get the amount",
    f1Body:
      "Log the electricity and water readings for each room and YENLUME calculates the charges for the bill.",
    f2Title: "Tenants scan to pay",
    f2Body:
      "Every bill that isn't fully paid yet has a QR code. The money goes straight to your account, not through the app.",
    f3Title: "See at a glance which rooms are paid",
    f3Body: "When a room is paid in full for the month, its tile lights up.",
    disclosure: (d) =>
      `Captured ${d} from the YENLUME app on a test build. Sample data only: no real tenants, payments or personal data.`,
    calmTitle: "Peace of mind",
    calm: [
      "Large text, big buttons. Pair the phone once, then open the app without a password.",
      "Only the last 4 digits of ID numbers are shown.",
      "Send the payment slip to tenants in a message: an image on the web, a PDF file in the app.",
    ],
    makerTitle: "The person behind YENLUME",
    makerP1:
      "On the last evening of the month, in many houses with rooms for rent, the desk lamp stays on longer than usual. On the desk: a dog-eared school notebook, a pocket calculator, and a few hastily snapped photos of the electricity meter. The landlord adds up every charge for every room, then messages each tenant. One wrong meter reading means an awkward phone call the next morning.",
    makerP2:
      "YENLUME began at that desk. The notebook is still there, now inside the phone: open it and you see who has paid and who hasn't. The machine does the adding up. A son or daughter pairs the phone once; after that, the parents open it and keep the book themselves.",
    makerP3: "When the work is done, the lamp goes out a little earlier.",
    makerTimeline: "From November 22, 2026, YENLUME is open to landlords",
    bandTitle: "Try the sample ledger first, sign up later.",
    bandOpen: "Open the sample ledger",
    bandPrice: "See pricing",
    bandSmall:
      "Free for up to 15 rooms. For more rooms, move up to the Sân plan.",
    altToday: "YENLUME's Today screen, sample data",
    altWeb: "The YENLUME trial on a computer, sample data",
    altMeters: "The meter-logging screen, sample data",
    altCollect: "The payment-collection screen, sample data",
    altLit: "The Rooms screen, sample data: fully paid rooms light up",
    altPainting:
      "Watercolor painting: the end-of-month ledger desk under a lamp",
    browserUrl: "yenlume.blueskyzlabs.com/dung-thu",
    frameLabel: "The browser trial",
  },
  zh: {
    title: "YENLUME，出租房收租账本",
    description:
      "在手机和电脑上管理出租房收租。录入水电表读数，App 自动算出费用；租客扫码即可转账。",
    eyebrow: "YENLUME",
    h1: "收齐一间，亮起一扇窗。",
    heroLead: "出租房收租账本，手机和电脑都能用。",
    tryCta: "试用 YENLUME",
    heroNote: "先在示例账本上试试，无需注册。",
    priceFree: "Hiên 套餐免费，最多 15 间房。",
    pricePaid: "房间更多：Sân 套餐，享创始价。",
    priceLink: "查看价格",
    h1NoLight: "打开就知道本月还有谁没交租。",
    threeTitleNoLight: "两件马上能做的事",
    threeTitle: "三件马上能做的事",
    f1Title: "录入读数，金额自动算出",
    f1Body: "逐间录入水电表读数，YENLUME 会自动把费用算进账单。",
    f2Title: "租客扫码转账",
    f2Body: "每张尚未收齐的账单都带二维码。钱直接转到你的账户，不经过 App。",
    f3Title: "一眼看出哪间房已收齐",
    f3Body: "哪间房当月费用收齐了，哪间房就会亮起。",
    disclosure: (d) =>
      `于 ${d} 在 YENLUME 应用测试版本上截取。仅使用示例数据：没有真实租客、付款或个人数据。`,
    calmTitle: "用得安心",
    calm: [
      "大字体、大按钮。手机配对一次，之后打开 App 不用输密码。",
      "身份证号只显示最后 4 位。",
      "通过消息把收款单发给租客：网页上是图片，App 里是 PDF 文件。",
    ],
    makerTitle: "YENLUME 的开发者",
    makerP1:
      "月底的晚上，许多有房出租的人家，台灯亮得比平时更久。桌上放着一本边角卷起的练习本、一台计算器，还有几张匆忙拍下的电表照片。房东逐间算出每笔费用，再逐个给租客发消息。电表读数错一个数，第二天早上就有一通难开口的电话。",
    makerP2:
      "YENLUME 就从那张桌子开始。那本账本还在，只是如今躺在手机里：打开就能看到谁交了、谁没交。加法交给机器来做。孩子把手机配对一次，之后父母自己打开、自己记。",
    makerP3: "事情做完，灯熄得早了一些。",
    makerTimeline: "自 2026 年 11 月 22 日起，YENLUME 向房东开放",
    bandTitle: "先试示例账本，再注册。",
    bandOpen: "打开示例账本",
    bandPrice: "查看价格",
    bandSmall: "15 间房以内免费。房间再多就升级到 Sân 套餐。",
    altToday: "YENLUME 的「今日」界面，示例数据",
    altWeb: "电脑上的 YENLUME 试用版，示例数据",
    altMeters: "抄表界面，示例数据",
    altCollect: "收款界面，示例数据",
    altLit: "房间界面，示例数据：已收齐的房间会亮起",
    altPainting: "水彩画：灯光下月底记账的书桌",
    browserUrl: "yenlume.blueskyzlabs.com/dung-thu",
    frameLabel: "浏览器试用版",
  },
  "zh-hant": {
    title: "YENLUME，出租房收租帳本",
    description:
      "在手機和電腦上管理出租房收租。輸入水電錶讀數，App 自動算出費用；租客掃碼即可轉帳。",
    eyebrow: "YENLUME",
    h1: "收齊一間，亮起一扇窗。",
    heroLead: "出租房收租帳本，手機和電腦都能用。",
    tryCta: "試用 YENLUME",
    heroNote: "先在示範帳本上試試，無需註冊。",
    priceFree: "Hiên 方案免費，最多 15 間房。",
    pricePaid: "房間更多：Sân 方案，享創始價。",
    priceLink: "查看價格",
    h1NoLight: "打開就知道本月還有誰沒交租。",
    threeTitleNoLight: "兩件馬上能做的事",
    threeTitle: "三件馬上能做的事",
    f1Title: "輸入讀數，金額自動算出",
    f1Body: "逐間輸入水電錶讀數，YENLUME 會自動把費用算進帳單。",
    f2Title: "租客掃碼轉帳",
    f2Body: "每張尚未收齊的帳單都附 QR 碼。錢直接轉進你的帳戶，不經過 App。",
    f3Title: "一眼看出哪間房已收齊",
    f3Body: "哪間房當月費用收齊了，哪間房就會亮起。",
    disclosure: (d) =>
      `於 ${d} 在 YENLUME 應用測試版本上擷取。僅使用範例資料：沒有真實房客、付款或個人資料。`,
    calmTitle: "用得安心",
    calm: [
      "大字體、大按鈕。手機配對一次，之後打開 App 不用輸密碼。",
      "身分證字號只顯示最後 4 碼。",
      "透過訊息把收款單發給租客：網頁上是圖片，App 裡是 PDF 檔案。",
    ],
    makerTitle: "YENLUME 的開發者",
    makerP1:
      "月底的晚上，許多有房出租的人家，檯燈亮得比平時更久。桌上放著一本邊角捲起的練習本、一台計算機，還有幾張匆忙拍下的電錶照片。房東逐間算出每筆費用，再逐個發訊息給租客。電錶讀數錯一個數，隔天早上就有一通難開口的電話。",
    makerP2:
      "YENLUME 就從那張桌子開始。那本帳本還在，只是如今躺在手機裡：打開就能看到誰繳了、誰還沒繳。加法交給機器來做。孩子把手機配對一次，之後父母自己打開、自己記。",
    makerP3: "事情做完，燈熄得早了一些。",
    makerTimeline: "自 2026 年 11 月 22 日起，YENLUME 向房東開放",
    bandTitle: "先試示範帳本，再註冊。",
    bandOpen: "打開示範帳本",
    bandPrice: "查看價格",
    bandSmall: "15 間房以內免費。房間再多就升級到 Sân 方案。",
    altToday: "YENLUME 的「今日」畫面，示範資料",
    altWeb: "電腦上的 YENLUME 試用版，示範資料",
    altMeters: "抄表畫面，示範資料",
    altCollect: "收款畫面，示範資料",
    altLit: "房間畫面，示範資料：已收齊的房間會亮起",
    altPainting: "水彩畫：燈光下月底記帳的書桌",
    browserUrl: "yenlume.blueskyzlabs.com/dung-thu",
    frameLabel: "瀏覽器試用版",
  },
};
