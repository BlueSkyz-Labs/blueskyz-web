import type { Language } from "@/data/site";

/**
 * Copy for the Vững Tay Lái page: the junction you can play, the driver's
 * seat, the wall of signs and the plain facts. A slug without an entry renders
 * none of them.
 *
 * vi and en follow the app's own /gioi-thieu page, so the site and the product
 * speak with one voice. Every number is on the product's public claims
 * register at the record's sourceRevision. Never written here: a promise of a
 * pass, a store link, a tie to the police or any agency. zh and zh-hant:
 * native review pending.
 */
export const STREET_ART = "/products/vungtaylai/street";

/** The places the app's 3D page opens at, as its `vao` parameter names them. */
export type Seat = "sa-hinh" | "duong-truong" | "mua-dem";

export interface StreetCopy {
  hero: {
    /** The slogan in two lines; the second is set in the accent. */
    hook: [string, string];
    open: string;
    note: string;
  };
  play: {
    scene: string;
    ask: string;
    hint: string;
    other: string;
    otherWay: string;
    own: string;
    ownWay: string;
    /** The tag on the visitor's own car. */
    you: string;
    driving: string;
    wrong: string;
    wrongWhy: string;
    showRight: string;
    retry: string;
    right: string;
    rightAfter: string;
    rightWhy: string;
    law: string;
    another: string;
  };
  seat: {
    title: string;
    lede: string;
    alt: string;
    places: { key: Seat; name: string; what: string }[];
    note: string;
  };
  signs: {
    title: string;
    lede: string;
    alt: string;
    look: string;
    exam: string;
  };
  facts: {
    title: string;
    items: { title: string; body: string }[];
    end: string;
    feedback: string;
  };
}

export const STREET: Record<string, Record<Language, StreetCopy>> = {
  vungtaylai: {
    vi: {
      hero: {
        hook: ["Cứ sai ở đây.", "Vững ngoài kia."],
        open: "Mở Vững Tay Lái",
        note: "Bản Beta trên web, miễn phí trong giai đoạn Beta. Không cần tài khoản.",
      },
      play: {
        scene:
          "Ngã tư nhìn từ trên cao: xe con màu xanh sắp rẽ trái theo đường ưu tiên, xe màu đỏ của bạn sắp đi thẳng.",
        ask: "Xe nào được đi trước?",
        hint: "Chọn thử một xe. Sai cũng được.",
        other: "Xe con màu xanh",
        otherWay: "rẽ trái",
        own: "Xe của bạn",
        ownWay: "đi thẳng",
        you: "Bạn",
        driving: "Hai xe đang chạy theo ý bạn.",
        wrong: "Rầm. May là ở đây.",
        wrongWhy:
          "Xe của bạn đi quá sớm. Đường ưu tiên ở ngã tư này rẽ theo xe màu xanh.",
        showRight: "Xem cách đi đúng",
        retry: "Thử lại",
        right: "Đúng rồi. Ai cũng qua an toàn.",
        rightAfter: "Nhường. Rồi qua.",
        rightWhy:
          "Biển phụ cho biết đường ưu tiên đổi hướng. Xe con đi theo đường ưu tiên nên bạn phải nhường.",
        law: "Điều 22 khoản 1, Luật 36/2024/QH15",
        another: "Thử ngã tư khác",
      },
      seat: {
        title: "Rồi ngồi vào ghế lái.",
        lede: "Đường phố 3D dựng theo bản đồ thật của TP. Hồ Chí Minh và Hà Nội. Chết máy, chạm vạch hay quên xi nhan ở đây thì chỉ cần làm lại.",
        alt: "Nhìn từ ghế lái trong phố lúc sáng sớm: vô lăng, đồng hồ, gương và ngã tư phía trước.",
        places: [
          {
            key: "sa-hinh",
            name: "Sân sa hình",
            what: "11 bài, trừ điểm theo quy định thi.",
          },
          {
            key: "duong-truong",
            name: "Đường trường",
            what: "Sát hạch viên ngồi bên cạnh và ra hiệu lệnh.",
          },
          {
            key: "mua-dem",
            name: "Trời mưa ban đêm",
            what: "Đường trơn, người băng qua khó thấy.",
          },
        ],
        note: "Dành cho hạng B. Lần đầu tải khoảng 3 MB, nên dùng Wi-Fi.",
      },
      signs: {
        title: "388 biển báo, đủ mặt.",
        lede: "Tra theo nhóm hoặc theo tên. Cùng với đó là bộ 600 câu lý thuyết và đề thi thử của cả 15 hạng bằng.",
        alt: "Một bức tường gồm 388 biển báo giao thông đường bộ Việt Nam.",
        look: "Xem biển báo",
        exam: "Thi thử lý thuyết",
      },
      facts: {
        title: "Nói trước cho rõ",
        items: [
          {
            title: "Miễn phí trong giai đoạn Beta.",
            body: "Không cần tài khoản, mở ra là học.",
          },
          {
            title: "Không quảng cáo.",
            body: "Tiến độ học nằm trên máy của bạn. Muốn xóa lúc nào cũng được.",
          },
          {
            title: "Mất mạng vẫn ôn được lý thuyết.",
            body: "Sau khi máy đã tải xong nội dung.",
          },
          {
            title: "Không hứa bạn sẽ đậu.",
            body: "Chỉ giúp bạn biết mình sai ở đâu và vì sao. Đây cũng không phải ứng dụng của cơ quan nhà nước.",
          },
        ],
        end: "Đi đến nơi, về đến chốn.",
        feedback: "Dùng rồi? Đến lượt bạn chấm điểm chúng tôi",
      },
    },
    en: {
      hero: {
        hook: ["Get it wrong here.", "Get it right out there."],
        open: "Open Vững Tay Lái",
        note: "A web Beta, free during the Beta. No account needed. The app is in Vietnamese.",
      },
      play: {
        scene:
          "A junction seen from above: the blue car is about to turn left along the priority road, and your red car is about to go straight.",
        ask: "Who goes first?",
        hint: "Pick a car. Wrong is fine.",
        other: "The blue car",
        otherWay: "turning left",
        own: "Your car",
        ownWay: "going straight",
        you: "You",
        driving: "The cars are driving the way you chose.",
        wrong: "Crash. Good thing it was here.",
        wrongWhy:
          "Your car went too early. The priority road at this junction bends with the blue car.",
        showRight: "See the right way",
        retry: "Try again",
        right: "Correct. Everyone gets through.",
        rightAfter: "Give way. Then go.",
        rightWhy:
          "The small plate shows that the priority road changes direction. The blue car follows it, so you give way.",
        law: "Article 22(1), Law 36/2024/QH15",
        another: "Try another junction",
      },
      seat: {
        title: "Then take the wheel.",
        lede: "3D streets built from real maps of Ho Chi Minh City and Hanoi. Stall, touch a line or forget to signal here, and you simply go again.",
        alt: "View from the driver’s seat on a city street in the early morning: wheel, dials, mirrors and a junction ahead.",
        places: [
          {
            key: "sa-hinh",
            name: "The driving yard",
            what: "11 exercises, marked by the exam rules.",
          },
          {
            key: "duong-truong",
            name: "The road test",
            what: "An examiner sits beside you and gives the orders.",
          },
          {
            key: "mua-dem",
            name: "Rain at night",
            what: "A slippery road and people who are hard to see.",
          },
        ],
        note: "For class B. The first load is about 3 MB, so use Wi-Fi.",
      },
      signs: {
        title: "388 road signs, all of them.",
        lede: "Look them up by group or by name. Next to them: the 600 theory questions and mock exams for all 15 licence classes.",
        alt: "A wall of 388 Vietnamese road signs.",
        look: "See the signs",
        exam: "Theory mock exam",
      },
      facts: {
        title: "To be clear",
        items: [
          {
            title: "Free during the Beta.",
            body: "No account: open it and learn.",
          },
          {
            title: "No ads.",
            body: "Your progress stays on your device, and you can erase it whenever you like.",
          },
          {
            title: "Theory works without a connection.",
            body: "Once the content has finished downloading.",
          },
          {
            title: "We do not promise a pass.",
            body: "We help you see what you got wrong, and why. This is not a government app either.",
          },
        ],
        end: "Leave safe, come home safe.",
        feedback: "Used it already? Your turn to mark us",
      },
    },
    zh: {
      hero: {
        hook: ["在这里，尽管出错。", "上了路，稳稳当当。"],
        open: "打开 Vững Tay Lái",
        note: "网页 Beta 版，Beta 期间免费，无需账号。应用界面为越南语。",
      },
      play: {
        scene:
          "俯瞰一个路口：蓝色小车准备沿优先道路左转，你的红色小车准备直行。",
        ask: "谁先走？",
        hint: "选一辆车试试，选错也没关系。",
        other: "蓝色小车",
        otherWay: "左转",
        own: "你的车",
        ownWay: "直行",
        you: "你",
        driving: "两辆车正按你的选择行驶。",
        wrong: "砰。还好是在这里。",
        wrongWhy:
          "你的车走得太早了。这个路口的优先道路，是跟着蓝色小车转弯的。",
        showRight: "看看正确走法",
        retry: "再试一次",
        right: "答对了，大家都平安通过。",
        rightAfter: "先让，再走。",
        rightWhy:
          "辅助标志说明优先道路在这里改变方向。蓝色小车沿优先道路行驶，所以你要让行。",
        law: "第 36/2024/QH15 号法第 22 条第 1 款",
        another: "换一个路口",
      },
      seat: {
        title: "然后，坐上驾驶座。",
        lede: "3D 街道依照胡志明市和河内的真实地图搭建。在这里熄火、压线、忘打转向灯，重来一次就好。",
        alt: "清晨街头，从驾驶座望出去：方向盘、仪表、后视镜和前方的路口。",
        places: [
          {
            key: "sa-hinh",
            name: "考试场地",
            what: "11 个项目，按考试规定扣分。",
          },
          {
            key: "duong-truong",
            name: "实际道路",
            what: "考官坐在旁边，发出指令。",
          },
          {
            key: "mua-dem",
            name: "雨夜",
            what: "路面湿滑，过街的人很难看清。",
          },
        ],
        note: "适用于 B 类。首次加载约 3 MB，建议使用 Wi-Fi。",
      },
      signs: {
        title: "388 个交通标志，一个不少。",
        lede: "可按类别或名称查找。旁边还有 600 道理论题，以及全部 15 种驾照类别的模拟考试。",
        alt: "由 388 个越南道路交通标志组成的一面墙。",
        look: "查看标志",
        exam: "理论模拟考试",
      },
      facts: {
        title: "先把话说清楚",
        items: [
          { title: "Beta 期间免费。", body: "无需账号，打开就能学。" },
          {
            title: "没有广告。",
            body: "学习进度保存在你的设备上，随时可以清除。",
          },
          { title: "断网也能复习理论。", body: "前提是内容已经下载完成。" },
          {
            title: "我们不承诺你能通过。",
            body: "只帮你弄清错在哪里、为什么错。这也不是政府机关的应用。",
          },
        ],
        end: "平安出门，平安到家。",
        feedback: "用过了？轮到你给我们打分",
      },
    },
    "zh-hant": {
      hero: {
        hook: ["在這裡，儘管出錯。", "上了路，穩穩當當。"],
        open: "打開 Vững Tay Lái",
        note: "網頁 Beta 版，Beta 期間免費，無需帳號。應用介面為越南語。",
      },
      play: {
        scene:
          "俯瞰一個路口：藍色小車準備沿優先道路左轉，你的紅色小車準備直行。",
        ask: "誰先走？",
        hint: "選一輛車試試，選錯也沒關係。",
        other: "藍色小車",
        otherWay: "左轉",
        own: "你的車",
        ownWay: "直行",
        you: "你",
        driving: "兩輛車正依你的選擇行駛。",
        wrong: "砰。還好是在這裡。",
        wrongWhy:
          "你的車走得太早了。這個路口的優先道路，是跟著藍色小車轉彎的。",
        showRight: "看看正確走法",
        retry: "再試一次",
        right: "答對了，大家都平安通過。",
        rightAfter: "先讓，再走。",
        rightWhy:
          "輔助標誌說明優先道路在這裡改變方向。藍色小車沿優先道路行駛，所以你要讓行。",
        law: "第 36/2024/QH15 號法第 22 條第 1 款",
        another: "換一個路口",
      },
      seat: {
        title: "然後，坐上駕駛座。",
        lede: "3D 街道依照胡志明市和河內的真實地圖搭建。在這裡熄火、壓線、忘打方向燈，重來一次就好。",
        alt: "清晨街頭，從駕駛座望出去：方向盤、儀表、後照鏡和前方的路口。",
        places: [
          {
            key: "sa-hinh",
            name: "考試場地",
            what: "11 個項目，按考試規定扣分。",
          },
          {
            key: "duong-truong",
            name: "實際道路",
            what: "考官坐在旁邊，發出指令。",
          },
          {
            key: "mua-dem",
            name: "雨夜",
            what: "路面濕滑，過街的人很難看清。",
          },
        ],
        note: "適用於 B 類。首次載入約 3 MB，建議使用 Wi-Fi。",
      },
      signs: {
        title: "388 個交通標誌，一個不少。",
        lede: "可依類別或名稱查找。旁邊還有 600 道理論題，以及全部 15 種駕照類別的模擬考試。",
        alt: "由 388 個越南道路交通標誌組成的一面牆。",
        look: "查看標誌",
        exam: "理論模擬考試",
      },
      facts: {
        title: "先把話說清楚",
        items: [
          { title: "Beta 期間免費。", body: "無需帳號，打開就能學。" },
          {
            title: "沒有廣告。",
            body: "學習進度保存在你的裝置上，隨時可以清除。",
          },
          { title: "斷網也能複習理論。", body: "前提是內容已經下載完成。" },
          {
            title: "我們不承諾你能通過。",
            body: "只幫你弄清錯在哪裡、為什麼錯。這也不是政府機關的應用。",
          },
        ],
        end: "平安出門，平安到家。",
        feedback: "用過了？輪到你給我們打分",
      },
    },
  },
};
