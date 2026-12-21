import type { Language } from "@/data/site";

/**
 * Copy and art for the cinematic "scene" plate of a product profile.
 *
 * The plate is the illustrative scene already established by the maker
 * section and the launch post (`yenlume-cho-chu-nha-tro`): a common
 * situation, not a specific customer, not a price, not a product claim beyond
 * the profile's own capabilities.
 *
 * `hook` is the owner-fixed line and must not be reworded per language beyond
 * the four approved translations below. `alt` went through the public-copy pipeline (Mistral draft, Opus edit).
 *
 * The `Language` import is type-only, so it is erased at compile time and the
 * Node-run architecture tests can still load this module directly.
 */
export interface SceneCopy {
  hook: string;
  alt: string;
}

export const PRODUCT_SCENE: Record<
  string,
  Partial<Record<Language, SceneCopy>>
> = {
  yenlume: {
    en: {
      hook: "One room paid up, one window lit.",
      alt: "A two-storey row of rental rooms seen from the courtyard. One upstairs window glows warm gold.",
    },
    vi: {
      hook: "Một phòng thu đủ, một ô cửa sáng đèn.",
      alt: "Dãy phòng trọ hai tầng nhìn từ sân. Một ô cửa trên lầu sáng đèn vàng ấm.",
    },
    zh: {
      hook: "房租收齐一间，亮起一扇窗。",
      alt: "从院子望去的两层出租房屋，楼上一扇窗亮着暖黄色的灯光。",
    },
    "zh-hant": {
      hook: "房租收齊一間，亮起一扇窗。",
      alt: "從院子望去的兩層出租房屋，樓上一扇窗亮著暖黃色的燈光。",
    },
  },
  sotam: {
    en: {
      hook: "One page for yourself, one lamp lit.",
      alt: "A wooden desk by a window: an open notebook with blank pages, a pen, a cup of tea and a small plant, lit by one desk lamp.",
    },
    vi: {
      hook: "Một trang viết cho riêng mình, một ngọn đèn bật sáng.",
      alt: "Bàn gỗ cạnh cửa sổ: cuốn sổ mở trang trắng, cây bút, tách trà và chậu cây nhỏ, một ngọn đèn bàn soi sáng.",
    },
    zh: {
      hook: "一页只写给自己，一盏台灯亮起。",
      alt: "窗边的木桌上：摊开的空白笔记本、一支笔、一杯茶和一小盆绿植，由一盏台灯照亮。",
    },
    "zh-hant": {
      hook: "一頁只寫給自己，一盞檯燈亮起。",
      alt: "窗邊的木桌上：攤開的空白筆記本、一支筆、一杯茶和一小盆綠植，由一盞檯燈照亮。",
    },
  },
  // No app screen on this page yet, so no capture sentence (truth).
  vungtaylai: {
    en: {
      hook: "Wrong answers explained, the light turns green.",
      alt: "An empty Vietnamese street crossing before dawn. Shutters are down, the road is wet, and the traffic light turns from red to green.",
    },
    vi: {
      hook: "Chỗ sai được chỉ rõ, đèn chuyển xanh.",
      alt: "Ngã tư phố Việt Nam vắng lặng lúc rạng sáng: cửa cuốn đóng, mặt đường ướt, đèn tín hiệu chuyển từ đỏ sang xanh.",
    },
    zh: {
      hook: "错题有讲解，绿灯亮起。",
      alt: "黎明前空无一人的越南街口：卷帘门紧闭，路面微湿，信号灯由红转绿。",
    },
    "zh-hant": {
      hook: "錯題有講解，綠燈亮起。",
      alt: "黎明前空無一人的越南街口：鐵捲門緊閉，路面微濕，號誌燈由紅轉綠。",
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
  yenlume: {
    night: {
      lit: "/products/yenlume/scene/night-lit",
      dark: "/products/yenlume/scene/night-dark",
    },
    day: "/products/yenlume/scene/day",
    mobile: {
      night: "/products/yenlume/scene/m-night-lit",
      day: "/products/yenlume/scene/m-day",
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
