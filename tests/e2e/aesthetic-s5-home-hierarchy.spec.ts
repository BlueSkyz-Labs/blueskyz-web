import { expect, test, type Page } from "@playwright/test";

/**
 * Aesthetic S5 (Home hierarchy). Rendered guards:
 *  - The main H1 (#hero-title) must be at least one step of the
 *    canonical nine‑step type scale larger than any secondary heading
 *    (h2.type-d2) on the home page, in every locale.
 *
 * Each guard has a negative proof: the invariant is broken in‑page and the
 * same check must report it.
 */
const LOCALES = ["en", "vi", "zh", "zh-hant"] as const;

/** Canonical nine‑step scale in px (src/styles/global.css --size-1..9). */
const SCALE_PX = [12, 14, 16, 18, 20, 24, 32, 44, 64];

const sizes = (page: Page) =>
  page.evaluate(() => {
    const px = (sel: string) =>
      parseFloat(getComputedStyle(document.querySelector(sel)!).fontSize);
    const flagship = px("#hero-title");
    const secondarySizes = Array.from(
      document.querySelectorAll("h2.type-d2"),
    ).map((el) => parseFloat(getComputedStyle(el).fontSize));
    const secondary = Math.max(...secondarySizes);
    return { flagship, secondary };
  });

const steps = (flagship: number, secondary: number) =>
  SCALE_PX.indexOf(flagship) - SCALE_PX.indexOf(secondary);

test.describe("S5 Home heading hierarchy", () => {
  for (const lang of LOCALES) {
    test(`${lang}: secondary heading is >= 1 scale step below the main H1`, async ({
      page,
    }) => {
      await page.goto(`/${lang}/`);
      const { flagship, secondary } = await sizes(page);
      expect(SCALE_PX, "main H1 on scale").toContain(flagship);
      expect(SCALE_PX, "secondary H2 on scale").toContain(secondary);
      expect(secondary).toBeLessThan(flagship);
      expect(steps(flagship, secondary)).toBeGreaterThanOrEqual(1);
    });
  }

  test("negative proof: equal heading sizes are caught", async ({ page }) => {
    await page.goto("/en/");
    // Force secondary headings to have the same size as the H1.
    await page.addStyleTag({
      content: "h2.type-d2{font-size:var(--size-8)!important}", // the H1 is --size-8 at 1280
    });
    const { flagship, secondary } = await sizes(page);
    expect(steps(flagship, secondary)).toBeLessThan(1);
  });
});
