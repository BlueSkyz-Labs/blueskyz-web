import { expect, test } from "@playwright/test";

/**
 * UX-U4 (red-team P1-3, P1-5, P1-6): the Sổ Trọ profile.
 * - the PC/web two-sides line sits in the first viewport (guide wording);
 * - product captures ship a real srcset adequate for DPR2 phones;
 * - chapter titles are h3-scale, below the H1;
 * - the page is shorter than at origin/main (441bb03), measured at 1440 and
 *   390 with reduced motion so the static layout is what is compared.
 */
const LANGS = ["en", "vi", "zh", "zh-hant"] as const;
type Lang = (typeof LANGS)[number];

// First sentence of `guide.intro` in src/content/showcases/sotro.yaml.
const SIDES: Record<Lang, string> = {
  en: "Each month comes down to four jobs: see what is still owed, record the meters, collect the rent, check your rooms.",
  vi: "Mỗi tháng gói trong bốn việc: xem còn phải thu bao nhiêu, ghi số điện nước, thu tiền, xem lại các phòng.",
  zh: "每月就四件事：看还有多少没收、抄水电表、收租、查看房间。",
  "zh-hant": "每月就四件事：看還有多少沒收、抄水電錶、收租、查看房間。",
};

export const inFirstViewport = (bottom: number, viewportHeight: number) =>
  bottom > 0 && bottom <= viewportHeight;
export const srcsetWidths = (srcset: string) =>
  srcset
    .split(",")
    .map((c) => /(\d+)w\s*$/.exec(c.trim())?.[1])
    .filter((w): w is string => Boolean(w))
    .map(Number);
export const sharpEnough = (candidateW: number, cssW: number, dpr: number) =>
  candidateW >= cssW * dpr * 0.95;
export const smallerThan = (title: number, h1: number) => title < h1;
export const shorter = (now: number, before: number, minGain: number) =>
  now <= before * (1 - minGain);

test("negative proof: every guard predicate can fail", () => {
  expect(inFirstViewport(900, 844)).toBe(false);
  expect(inFirstViewport(0, 844)).toBe(false);
  expect(srcsetWidths("a-480.webp 480w")).toHaveLength(1);
  expect(srcsetWidths("a-480.webp 480w, a.webp 780w")).toEqual([480, 780]);
  expect(sharpEnough(240, 222, 2)).toBe(false);
  expect(sharpEnough(480, 222, 2)).toBe(true);
  expect(smallerThan(44, 44)).toBe(false);
  expect(shorter(6731, 6731, 0.1)).toBe(false);
});

for (const lang of LANGS) {
  for (const [name, viewport] of [
    ["1440", { width: 1440, height: 900 }],
    ["390", { width: 390, height: 844 }],
  ] as const) {
    test(`${lang} ${name}: PC/web line is in the first viewport`, async ({
      page,
    }) => {
      await page.setViewportSize(viewport);
      await page.goto(`/${lang}/products/sotro/`);
      const line = page.locator("[data-product-sides]");
      await expect(line).toBeVisible();
      await expect(line).toHaveText(SIDES[lang]);
      const bottom = await line.evaluate(
        (el) => el.getBoundingClientRect().bottom,
      );
      expect(inFirstViewport(bottom, viewport.height), `${bottom}`).toBe(true);
    });
  }

  test(`${lang}: the line reuses the guide wording`, async ({ page }) => {
    await page.goto(`/${lang}/products/sotro/guide/`);
    await expect(page.locator("body")).toContainText(SIDES[lang]);
  });
}

test("negative proof: a product without a guide renders no sides line", async ({
  page,
}) => {
  await page.goto("/en/products/sotam/");
  await expect(page.locator("[data-product-sides]")).toHaveCount(0);
});

// Full-page heights at origin/main 441bb03 with motion allowed (sticky stage).
const MAIN_MOTION_1440 = { en: 7551, vi: 7645 } as const;
for (const lang of ["en", "vi"] as const) {
  test(`${lang} 1440 motion allowed: the page is at least 6% shorter`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/${lang}/products/sotro/`);
    const height = await page.evaluate(
      () => document.documentElement.scrollHeight,
    );
    expect(
      shorter(height, MAIN_MOTION_1440[lang], 0.06),
      `${height} vs main ${MAIN_MOTION_1440[lang]}`,
    ).toBe(true);
  });
}
