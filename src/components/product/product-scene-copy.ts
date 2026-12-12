import type { Language } from "@/data/site";

/**
 * Copy and art for the cinematic "scene" plate of a product profile.
 *
 * The plate is the illustrative scene already established by the maker
 * section and the launch post (`yenlume-so-tro-cho-chu-nha-tro`): a common
 * situation, not a specific customer, not a price, not a product claim beyond
 * the profile's own capabilities.
 *
 * `hook` is the owner-fixed line and must not be reworded per language beyond
 * the four approved translations below. `alt` and `disclosure` went through the public-copy pipeline (Mistral draft, Opus edit).
 *
 * The `Language` import is type-only, so it is erased at compile time and the
 * Node-run architecture tests can still load this module directly.
 */
export interface SceneCopy {
  hook: string;
  alt: string;
  disclosure: string;
}

export const PRODUCT_SCENE: Record<
  string,
  Partial<Record<Language, SceneCopy>>
> = {
  sotro: {
    en: {
      hook: "One room paid up, one window lit.",
      alt: "A two-storey row of rental rooms seen from the courtyard at night. Every window is dark except one upstairs, glowing warm gold.",
      disclosure:
        "The paintings were drawn with an AI image model (Nano Banana 3) and chosen by the BlueSkyz Labs team. App screens on this page are real captures with sample data.",
    },
    vi: {
      hook: "Một phòng thu đủ, một ô cửa sáng đèn.",
      alt: "Dãy phòng trọ hai tầng nhìn từ sân ban đêm. Mọi ô cửa đều tối, trừ một ô cửa trên lầu sáng đèn vàng ấm.",
      disclosure:
        "Tranh minh họa do mô hình AI (Nano Banana 3) vẽ, đội BlueSkyz Labs chọn. Màn hình app trên trang này là ảnh chụp thật, dùng dữ liệu mẫu.",
    },
    zh: {
      hook: "房租收齐一间，亮起一扇窗。",
      alt: "夜里从院子望去的两层出租排房，所有窗户都暗着，只有楼上一扇窗亮着暖黄的灯。",
      disclosure:
        "插画由 AI 图像模型（Nano Banana 3）绘制，由 BlueSkyz Labs 团队挑选。本页的应用界面是真实截图，使用示例数据。",
    },
    "zh-hant": {
      hook: "房租收齊一間，亮起一扇窗。",
      alt: "夜裡從院子望去的兩層出租排房，所有窗戶都暗著，只有樓上一扇窗亮著暖黃的燈。",
      disclosure:
        "插畫由 AI 影像模型（Nano Banana 3）繪製，由 BlueSkyz Labs 團隊挑選。本頁的應用介面是真實截圖，使用範例資料。",
    },
  },
  sotam: {
    en: {
      hook: "One page for yourself, one lamp lit.",
      alt: "A wooden desk by a window at night: an open notebook on a blank page, a cup of tea and a small plant, lit by a single desk lamp.",
      disclosure:
        "The paintings were drawn with an AI image model (Nano Banana 3) and chosen by the BlueSkyz Labs team. App screens on this page are real captures with sample data.",
    },
    vi: {
      hook: "Một trang viết cho riêng mình, một ngọn đèn bật sáng.",
      alt: "Góc bàn gỗ cạnh cửa sổ ban đêm: cuốn sổ mở trang trắng, tách trà và chậu cây nhỏ, chỉ một ngọn đèn bàn soi sáng.",
      disclosure:
        "Tranh minh họa do mô hình AI (Nano Banana 3) vẽ, đội BlueSkyz Labs chọn. Màn hình app trên trang này là ảnh chụp thật, dùng dữ liệu mẫu.",
    },
    zh: {
      hook: "一页只写给自己，一盏台灯亮起。",
      alt: "夜晚窗边的木桌：摊开的空白本子、一杯茶和一小盆绿植，只由一盏台灯照亮。",
      disclosure:
        "插画由 AI 图像模型（Nano Banana 3）绘制，由 BlueSkyz Labs 团队挑选。本页的应用界面是真实截图，使用示例数据。",
    },
    "zh-hant": {
      hook: "一頁只寫給自己，一盞檯燈亮起。",
      alt: "夜晚窗邊的木桌：攤開的空白本子、一杯茶和一小盆綠植，只由一盞檯燈照亮。",
      disclosure:
        "插畫由 AI 影像模型（Nano Banana 3）繪製，由 BlueSkyz Labs 團隊挑選。本頁的應用介面是真實截圖，使用範例資料。",
    },
  },
  vungtaylai: {
    en: {
      hook: "Wrong answers explained, the light turns green.",
      alt: "An empty Vietnamese street crossing before dawn. Shutters are down, the road is wet, and the traffic light turns from red to green.",
      disclosure:
        "The paintings were drawn with an AI image model (Nano Banana 3) and chosen by the BlueSkyz Labs team. App screens on this page are real captures with sample data.",
    },
    vi: {
      hook: "Chỗ sai được chỉ rõ, đèn chuyển xanh.",
      alt: "Ngã tư phố Việt Nam vắng lặng lúc rạng sáng: cửa cuốn đóng, mặt đường ướt, đèn tín hiệu chuyển từ đỏ sang xanh.",
      disclosure:
        "Tranh minh họa do mô hình AI (Nano Banana 3) vẽ, đội BlueSkyz Labs chọn. Màn hình app trên trang này là ảnh chụp thật, dùng dữ liệu mẫu.",
    },
    zh: {
      hook: "错题有讲解，绿灯亮起。",
      alt: "黎明前空无一人的越南街口：卷帘门紧闭，路面微湿，信号灯由红转绿。",
      disclosure:
        "插画由 AI 图像模型（Nano Banana 3）绘制，由 BlueSkyz Labs 团队挑选。本页的应用界面是真实截图，使用示例数据。",
    },
    "zh-hant": {
      hook: "錯題有講解，綠燈亮起。",
      alt: "黎明前空無一人的越南街口：鐵捲門緊閉，路面微濕，號誌燈由紅轉綠。",
      disclosure:
        "插畫由 AI 影像模型（Nano Banana 3）繪製，由 BlueSkyz Labs 團隊挑選。本頁的應用介面是真實截圖，使用範例資料。",
    },
  },
};

/**
 * Scene artwork bases (not localized). Every base ships as `<base>-2400.webp`
 * and `<base>-1200.webp` (2400x1350 / 1200x675); the `mobile` bases ship as
 * `<base>-1080.webp` and `<base>-720.webp` (1080x1350 / 720x900). The `night`
 * plate ships in two variants: `dark` (all lights off) and `lit` (one light
 * switches on — a window, a desk lamp, a traffic signal — depending on the
 * scene).
 */
export interface SceneArt {
  night: { lit: string; dark: string };
  day: string;
  mobile: { night: string; day: string };
}

export const SCENE_ART: Record<string, SceneArt> = {
  sotro: {
    night: {
      lit: "/products/sotro/scene/night-lit",
      dark: "/products/sotro/scene/night-dark",
    },
    day: "/products/sotro/scene/day",
    mobile: {
      night: "/products/sotro/scene/m-night-lit",
      day: "/products/sotro/scene/m-day",
    },
  },
  sotam: {
    night: {
      lit: "/products/sotam/scene/night-lit",
      dark: "/products/sotam/scene/night-dark",
    },
    day: "/products/sotam/scene/day",
    mobile: {
      night: "/products/sotam/scene/m-night-lit",
      day: "/products/sotam/scene/m-day",
    },
  },
  vungtaylai: {
    night: {
      lit: "/products/vungtaylai/scene/night-lit",
      dark: "/products/vungtaylai/scene/night-dark",
    },
    day: "/products/vungtaylai/scene/day",
    mobile: {
      night: "/products/vungtaylai/scene/m-night-lit",
      day: "/products/vungtaylai/scene/m-day",
    },
  },
};
