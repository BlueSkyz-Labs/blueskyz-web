import type { Language } from "@/data/site";

/**
 * The story paragraph on About. vi/en are the Owner-directed author bio
 * (`src/data/authors.ts`, long form) without its first sentence, which the
 * name, title and location lines above it already say. zh/zh-hant are
 * faithful translations of the same two sentences.
 */
export const ABOUT_FOUNDER_STORY: Record<Language, string> = {
  vi: "Là một người làm IT đam mê công nghệ, Tony tin rằng công nghệ tốt nhất là thứ khiến những việc thường ngày trở nên nhẹ nhàng hơn. BlueSkyz Labs ra đời từ niềm tin ấy: góp một phần nhỏ để biến những ý tưởng thiết thực thành sản phẩm giúp đời sống của mọi người dễ dàng hơn mỗi ngày.",
  en: "An IT professional who loves technology, Tony believes the best technology makes everyday tasks feel lighter. BlueSkyz Labs grew out of that belief: to play a small part in turning practical ideas into products that make people's daily lives a little easier.",
  zh: "Tony 做 IT 出身，热爱技术。他相信，最好的技术是让日常的事情变得更轻松的技术。BlueSkyz Labs 就源于这个信念：尽一份小小的力，把实用的想法做成产品，让大家每天的生活更容易一点。",
  "zh-hant":
    "Tony 做 IT 出身，熱愛技術。他相信，最好的技術是讓日常的事情變得更輕鬆的技術。BlueSkyz Labs 就源於這個信念：盡一份小小的力，把實用的想法做成產品，讓大家每天的生活更容易一點。",
};
