/**
 * Art for "so-tam-mo-ban-beta": the app's Moss book (illustration) beside three
 * real screens of the product page (captured 2026-12-28, sample data); the
 * infographic restates the post body.
 */
import { readFileSync } from "node:fs";
import { COBALT, INK, page } from "../art-base.mjs";
import { stampHtml } from "../stamp.mjs";

const POST = "so-tam-mo-ban-beta";
const YEAR = 2026;
const SHOTS = new URL(
  "../../../public/products/sotam/showcase/",
  import.meta.url,
).href;
const BOOK = new URL(
  "../../../public/products/sotam/notebook/book-reu-1080.webp",
  import.meta.url,
).href;
const MARK = readFileSync(
  new URL(
    "../../../public/brand/blueskyz/v4/products/sotam.svg",
    import.meta.url,
  ),
  "utf8",
).replace(/<svg /, '<svg class="ig__mark" ');

const PILL = { vi: "Bản Beta trên web", en: "Web Beta" };

const T = {
  vi: {
    heroTitle: "Sổ Tâm mở bản Beta trên web",
    kicker: "Tóm tắt bài viết",
    title: "Sổ Tâm mở bản Beta",
    deck: "Viết một dòng, khép trang lại.",
    points: [
      ["Viết một dòng", "Không cần tài khoản, không đếm chuỗi ngày."],
      [
        "Khép trang",
        "Trang có thêm tranh theo tiết trong năm và con dấu ghi ngày.",
      ],
      [
        "Cả năm lên màu",
        "Mỗi ngày khép trang, bức tranh năm thêm một chỗ có màu.",
      ],
      [
        "Gặp lại trang cũ",
        "Có thể vào ngày này năm sau, hoặc khi các trang gom thành một cuốn.",
      ],
    ],
    statusHead: "Đến hôm nay",
    status: [
      [
        "Web",
        "Beta, đã mở cho mọi người. Trang viết nằm trong trình duyệt; bạn nên tải bản sao lưu có mật khẩu.",
      ],
      ["Android, iOS", "Đang phát triển, chưa có trên cửa hàng ứng dụng."],
    ],
    footer: "Thông tin ngày 28/12/2026.",
  },
  en: {
    heroTitle: "Sổ Tâm opens its web Beta",
    kicker: "Article summary",
    title: "Sổ Tâm opens its Beta",
    deck: "Write a line, close the page.",
    points: [
      ["Write a line", "No account needed, and no streak is kept."],
      [
        "Close the page",
        "It gains a painting of the season and a seal with the date.",
      ],
      [
        "The year gains colour",
        "Each day you close a page, part of the year painting turns to colour.",
      ],
      [
        "Meet it again",
        "Perhaps on this day next year, or when the pages come together as one book.",
      ],
    ],
    statusHead: "Where it stands",
    status: [
      [
        "Web",
        "Beta, open to everyone. Pages stay in the browser; download a backup locked with a password.",
      ],
      ["Android, iOS", "In development, not in the app stores."],
    ],
    footer: "As of 28 December 2026.",
  },
};

const PILL_CSS = `
  .pill { position: absolute; z-index: 21; left: 56px; top: 48px; padding: 9px 18px; border-radius: 999px;
    background: rgba(247,248,250,0.9); box-shadow: 0 0 0 1px rgba(11,16,32,0.1);
    font: 600 17px/1 "Inter Variable", sans-serif; letter-spacing: 0.01em; color: #334155; }
  .pill::before { content: ""; display: inline-block; width: 8px; height: 8px; border-radius: 50%; background: ${COBALT}; margin-right: 10px; vertical-align: 1px; }
`;

function hero(lang) {
  const W = 1600,
    H = 900;
  const css = `
  .bg { position: absolute; inset: 0; background: linear-gradient(180deg, #f6f0e3 0 72%, #e9dfca 72%); }
  .book { position: absolute; left: 70px; top: 96px; height: 760px; }
  .phone { position: absolute; width: 262px; height: 566px; padding: 11px; border-radius: 42px; background: ${INK};
    box-shadow: 0 30px 50px rgba(42,37,30,0.24); }
  .phone img { display: block; width: 100%; height: 100%; object-fit: cover; object-position: top; border-radius: 32px; }
  ${PILL_CSS}
  `;
  const suffix = lang === "vi" ? "" : `-${lang}`;
  const phones = [
    ["sotam-01-write", 690, 170],
    ["sotam-02-closed", 975, 110],
    ["sotam-04-year", 1260, 170],
  ]
    .map(
      ([f, x, y]) =>
        `<div class="phone" style="left:${x}px;top:${y}px"><img src="${SHOTS}${f}${suffix}.webp" alt=""></div>`,
    )
    .join("");
  const body = `<div class="bg"></div>
  <img class="book" src="${BOOK}" alt="">
  <div class="pill">${PILL[lang]}</div>
  ${phones}
  ${stampHtml({ year: YEAR, position: "left: 50%; bottom: 3.4%; transform: translateX(-50%);" })}`;
  return page({ width: W, height: H, css, body });
}

function infographic(lang) {
  const t = T[lang];
  const W = 1200,
    H = 1260;
  const css = `
  .ig { position: absolute; inset: 0; padding: 72px 80px 200px; display: flex; flex-direction: column; gap: 34px; }
  .ig__top { display: grid; grid-template-columns: auto 1fr; gap: 28px; align-items: center; }
  .ig__mark { width: 104px; height: 104px; display: block; border-radius: 24px; }
  .ig__kicker { font-size: 20px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: ${COBALT}; }
  .ig__title { font-size: 56px; font-weight: 750; letter-spacing: -0.025em; line-height: 1.08; margin-top: 8px; }
  .ig__deck { font-size: 26px; color: #334155; margin-top: 8px; }
  .ig__rule { height: 4px; background: ${INK}; }
  .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 26px; }
  .pt { border: 2px solid ${INK}; border-radius: 18px; padding: 28px; background: #fff; display: grid; grid-template-columns: 56px 1fr; gap: 18px; }
  .pt__n { width: 56px; height: 56px; border-radius: 50%; display: grid; place-items: center; font-size: 26px; font-weight: 800; color: #fff; background: ${COBALT}; }
  .pt__h { font-size: 25px; font-weight: 750; line-height: 1.25; } .pt__t { font-size: 21px; line-height: 1.45; color: #334155; margin-top: 8px; }
  .st__h { font-size: 22px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; margin-bottom: 14px; }
  .st { display: grid; gap: 14px; } .st__row { display: grid; grid-template-columns: 200px 1fr; gap: 20px; align-items: baseline; padding: 18px 0; border-top: 1px solid rgba(11,16,32,0.2); }
  .st__k { font-size: 24px; font-weight: 750; } .st__v { font-size: 22px; line-height: 1.45; color: #334155; }
  .ig__foot { margin-top: auto; font-size: 17px; line-height: 1.45; color: #475569; }
  `;
  const body = `<div class="ig">
    <div class="ig__top">${MARK}<div><p class="ig__kicker">${t.kicker}</p><h1 class="ig__title">${t.title}</h1><p class="ig__deck">${t.deck}</p></div></div>
    <div class="ig__rule"></div>
    <div class="grid">${t.points.map(([h, s], i) => `<div class="pt"><span class="pt__n">${i + 1}</span><div><p class="pt__h">${h}</p><p class="pt__t">${s}</p></div></div>`).join("")}</div>
    <div><p class="st__h">${t.statusHead}</p><div class="st">${t.status.map(([k, v]) => `<div class="st__row"><span class="st__k">${k}</span><span class="st__v">${v}</span></div>`).join("")}</div></div>
    <p class="ig__foot">${t.footer}</p>
  </div>${stampHtml({ year: YEAR, position: "left: 50%; bottom: 64px; transform: translateX(-50%);" })}`;
  return page({ width: W, height: H, css, body });
}

export const FIGURES = ["vi", "en"].flatMap((lang) => [
  {
    post: POST,
    lang,
    name: "hero",
    width: 1600,
    height: 900,
    year: YEAR,
    title: T[lang].heroTitle,
    html: () => hero(lang),
  },
  {
    post: POST,
    lang,
    name: "infographic",
    width: 1200,
    height: 1260,
    year: YEAR,
    title: T[lang].title,
    html: () => infographic(lang),
  },
]);
