/**
 * Art for "thue-cho-thue-tro-2026". Every fact and number below is taken from
 * the post body (src/content/journal/thue-cho-thue-tro-2026.{vi,en}.md); the
 * images add no claim the text does not make.
 */
import { COBALT, INK, page, paintedHero } from "../art-base.mjs";
import { stampHtml } from "../stamp.mjs";

const POST = "thue-cho-thue-tro-2026";
const YEAR = 2026;

const T = {
  vi: {
    threshold: "1 tỷ ₫",
    heroTitle: "Ngưỡng 1 tỷ đồng cho chủ trọ",
    kicker: "Tóm tắt bài viết",
    title: "Thuế cho thuê trọ năm 2026",
    bigNumber: "1 tỷ đồng/năm",
    bigNote:
      "Ngưỡng doanh thu không phải nộp thuế GTGT và TNCN của hộ, cá nhân kinh doanh, áp dụng từ 1/1/2026.",
    timeline: [
      [
        "10/12/2025",
        "Luật Thuế TNCN (sửa đổi) được thông qua: ngưỡng 500 triệu đồng/năm.",
      ],
      ["29/4/2026", "Nghị định 141/2026/NĐ-CP nâng ngưỡng lên 1 tỷ đồng/năm."],
      ["Từ 1/1/2026", "Mức 1 tỷ đồng được áp dụng."],
    ],
    belowHead: "Doanh thu đến 1 tỷ đồng/năm",
    below: [
      "Không phải nộp thuế GTGT và TNCN.",
      "Vẫn hỏi cơ quan thuế về việc kê khai hoặc thông báo doanh thu.",
    ],
    aboveHead: "Trên 1 tỷ đồng/năm, cho thuê dài hạn",
    above: [
      "Thuế TNCN: 5% trên phần doanh thu vượt ngưỡng.",
      "Thuế GTGT: 5% trên doanh thu.",
      "Lưu trú ngắn ngày được tính theo cách khác.",
    ],
    exampleHead: "Ví dụ thuế TNCN",
    example: [
      "Doanh thu 1,2 tỷ",
      "Vượt ngưỡng 200 triệu",
      "200 triệu × 5% = 10 triệu đồng",
    ],
    invoiceHead: "Hoá đơn điện tử",
    invoice:
      "Cho thuê bất động sản không thuộc diện bắt buộc dùng hoá đơn điện tử theo Nghị định 254/2026/NĐ-CP.",
    footer:
      "Tóm tắt thông tin công khai, không phải tư vấn thuế. Nguồn: baochinhphu.vn · xaydungchinhsach.chinhphu.vn · tuoitre.vn",
  },
  en: {
    threshold: "1 billion ₫",
    heroTitle: "The 1 billion dong threshold for landlords",
    kicker: "Article summary",
    title: "Renting out rooms in Vietnam in 2026",
    bigNumber: "1 billion dong a year",
    bigNote:
      "Annual revenue up to which household and individual businesses owe no VAT or personal income tax, from 1 January 2026.",
    timeline: [
      [
        "10 Dec 2025",
        "Amended Personal Income Tax Law passed: threshold of 500 million dong a year.",
      ],
      [
        "29 Apr 2026",
        "Decree 141/2026/NĐ-CP raises the threshold to 1 billion dong a year.",
      ],
      ["From 1 Jan 2026", "The 1 billion dong threshold applies."],
    ],
    belowHead: "Revenue up to 1 billion dong a year",
    below: [
      "No VAT and no personal income tax.",
      "Still ask your tax office which declaration or revenue notice applies.",
    ],
    aboveHead: "Above 1 billion dong a year, long-term rental",
    above: [
      "PIT: 5% of the revenue above the threshold.",
      "VAT: 5% of revenue.",
      "Short-stay accommodation is taxed differently.",
    ],
    exampleHead: "Worked PIT example",
    example: [
      "Revenue 1.2 billion",
      "200 million above the threshold",
      "200 million × 5% = 10 million dong",
    ],
    invoiceHead: "E-invoices",
    invoice:
      "Renting out property is not among the activities required to use e-invoices under Decree 254/2026/NĐ-CP.",
    footer:
      "A summary of public information, not tax advice. Sources: baochinhphu.vn · xaydungchinhsach.chinhphu.vn · tuoitre.vn",
  },
};

/** Lead image: the painted counter with the ledger, balance and room keys. */
function hero() {
  return paintedHero({
    paint: "thue",
    year: YEAR,
    position: "left: 6%; bottom: 8%;",
  });
}

/** End-of-article summary infographic. */
function infographic(lang) {
  const t = T[lang];
  const W = 1200,
    H = 1700;
  const li = (items) => items.map((s) => `<li>${s}</li>`).join("");
  const css = `
  .ig { position: absolute; inset: 0; padding: 72px 80px 200px; display: flex; flex-direction: column; gap: 34px; }
  .ig__kicker { font-size: 20px; font-weight: 700; letter-spacing: 0.16em; text-transform: uppercase; color: ${COBALT}; }
  .ig__title { font-size: 56px; font-weight: 750; letter-spacing: -0.025em; line-height: 1.08; margin-top: 10px; }
  .ig__rule { height: 4px; background: ${INK}; } .ig__hair { height: 1px; background: rgba(11,16,32,0.2); }
  .ig__big { display: grid; gap: 14px; }
  .ig__num { font-size: 88px; font-weight: 800; letter-spacing: -0.04em; color: ${COBALT}; line-height: 1; white-space: nowrap; }
  .ig__note { font-size: 24px; line-height: 1.4; color: #334155; max-width: 30em; }
  .ig__h { font-size: 22px; font-weight: 700; letter-spacing: 0.04em; text-transform: uppercase; margin-bottom: 14px; }
  .tl { display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; position: relative; }
  .tl::before { content: ""; position: absolute; left: 12px; right: 12px; top: 11px; height: 3px; background: repeating-linear-gradient(90deg, ${INK} 0 10px, transparent 10px 16px); }
  .tl__item { position: relative; padding-top: 38px; }
  .tl__dot { position: absolute; top: 0; left: 0; width: 25px; height: 25px; border-radius: 50%; background: #f7f8fa; border: 4px solid ${INK}; }
  .tl__item:last-child .tl__dot { background: ${COBALT}; border-color: ${COBALT}; }
  .tl__date { font-size: 26px; font-weight: 750; } .tl__text { font-size: 20px; line-height: 1.4; margin-top: 6px; color: #334155; }
  .cols { display: grid; grid-template-columns: 1fr 1fr; gap: 28px; }
  .card { border: 2px solid ${INK}; border-radius: 18px; padding: 26px 28px; background: #fff; }
  .card--above { border-color: ${COBALT}; box-shadow: inset 0 8px 0 ${COBALT}; }
  .card ul { list-style: none; display: grid; gap: 12px; } .card li { font-size: 21px; line-height: 1.4; padding-left: 26px; position: relative; }
  .card li::before { content: ""; position: absolute; left: 0; top: 11px; width: 12px; height: 3px; background: ${INK}; }
  .ex { display: grid; grid-template-columns: 1fr 1fr; gap: 0; }
  .ex__bar { grid-column: 1 / -1; display: grid; grid-template-columns: 5fr 1fr; height: 54px; border: 2px solid ${INK}; border-radius: 10px; overflow: hidden; }
  .ex__base { background: repeating-linear-gradient(0deg, rgba(11,16,32,0.55) 0 2px, transparent 2px 7px); }
  .ex__over { background: ${COBALT}; }
  .ex__labels { grid-column: 1 / -1; display: grid; grid-template-columns: 1fr auto; margin-top: 10px; font-size: 20px; }
  .ex__labels span:last-child { text-align: right; font-weight: 700; color: ${COBALT}; }
  .ex__result { grid-column: 1 / -1; margin-top: 14px; font-size: 30px; font-weight: 750; }
  .inv { display: grid; grid-template-columns: 64px 1fr; gap: 22px; align-items: center; font-size: 22px; line-height: 1.45; }
  .inv__icon { width: 64px; height: 76px; border: 3px solid ${INK}; border-radius: 8px; background: repeating-linear-gradient(0deg, transparent 0 12px, rgba(11,16,32,0.5) 12px 14px) content-box; padding: 14px 12px; }
  .ig__foot { margin-top: auto; font-size: 17px; line-height: 1.45; color: #475569; }
  `;
  const [exRev, exOver, exResult] = t.example;
  const body = `<div class="ig">
    <div><p class="ig__kicker">${t.kicker}</p><h1 class="ig__title">${t.title}</h1></div>
    <div class="ig__rule"></div>
    <div class="ig__big"><p class="ig__num">${t.bigNumber}</p><p class="ig__note">${t.bigNote}</p></div>
    <div class="tl">${t.timeline.map(([d, s]) => `<div class="tl__item"><span class="tl__dot"></span><p class="tl__date">${d}</p><p class="tl__text">${s}</p></div>`).join("")}</div>
    <div class="cols">
      <div class="card"><p class="ig__h">${t.belowHead}</p><ul>${li(t.below)}</ul></div>
      <div class="card card--above"><p class="ig__h">${t.aboveHead}</p><ul>${li(t.above)}</ul></div>
    </div>
    <div class="ex"><p class="ig__h">${t.exampleHead}</p><span></span>
      <div class="ex__bar"><span class="ex__base"></span><span class="ex__over"></span></div>
      <div class="ex__labels"><span>${exRev}</span><span>${exOver}</span></div>
      <p class="ex__result">${exResult}</p></div>
    <div class="ig__hair"></div>
    <div><p class="ig__h">${t.invoiceHead}</p><div class="inv"><span class="inv__icon"></span><p>${t.invoice}</p></div></div>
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
    quality: 72,
    html: () => hero(),
  },
  {
    post: POST,
    lang,
    name: "infographic",
    width: 1200,
    height: 1700,
    year: YEAR,
    title: T[lang].title,
    html: () => infographic(lang),
  },
]);
