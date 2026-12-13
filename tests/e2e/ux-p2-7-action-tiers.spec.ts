import { expect, test, type Page } from "@playwright/test";

/**
 * UX P2-7 (red-team 2026-10-12): links and actions keep two tiers. Off the
 * home page, boxed actions take one shape, the ButtonLink pill; a boxed link
 * is a card only when it carries a product image, and then it uses the card
 * radius. On the home page the single boxed action is the .btn in the lead
 * entry's .actions. Standalone action-colour text links are underlined at
 * rest (one link tier); hover-only underlines are gone.
 */
const PAGES = [
  "/products/",
  "/products/sotro/",
  "/products/sotam/",
  "/about/",
  "/contact/",
  "/security/",
  "/verify/",
  "/privacy/",
  "/support/",
];
const LANGS = ["en", "vi", "zh", "zh-hant"] as const;

const HOME_ACTION_LABEL = {
  en: "Try YENLUME",
  vi: "Dùng thử YENLUME",
  zh: "试用 YENLUME",
  "zh-hant": "試用 YENLUME",
} as const;

type Link = {
  boxed: boolean;
  radius: string;
  hasImage: boolean;
  action: boolean;
  underline: boolean;
  label: string;
  btn: boolean;
};

export const boxedOk = (l: Pick<Link, "radius" | "hasImage">, card: string) =>
  l.radius === "999px" || (l.hasImage && l.radius === card);
export const textOk = (l: Pick<Link, "action" | "underline">) =>
  !l.action || l.underline;

test("negative proof: the old looks fail the guards", () => {
  // 20px boxes without an image are not a valid boxed action.
  expect(boxedOk({ radius: "20px", hasImage: false }, "12px")).toBe(false);
  // A card radius on a plain button is not a card.
  expect(boxedOk({ radius: "12px", hasImage: false }, "12px")).toBe(false);
  // Action colour without an underline at rest is not a link tier.
  expect(textOk({ action: true, underline: false })).toBe(false);
  expect(boxedOk({ radius: "999px", hasImage: false }, "12px")).toBe(true);
  expect(textOk({ action: true, underline: true })).toBe(true);
});

async function collect(page: Page) {
  return page.evaluate(() => {
    const probe = document.createElement("span");
    probe.style.color = "var(--action-primary)";
    probe.style.borderRadius = "var(--radius-card)";
    document.body.append(probe);
    const action = getComputedStyle(probe).color;
    const card = getComputedStyle(probe).borderTopLeftRadius;
    probe.remove();
    const links = [
      ...document.querySelectorAll<HTMLAnchorElement>(
        "main a, [data-journey-bar] a, [data-home-next-steps] a",
      ),
    ]
      .filter((a) => a.getClientRects().length > 0)
      .filter((a) => !a.closest("[data-atlas], nav[aria-label] ol"))
      .map((a) => {
        const s = getComputedStyle(a);
        const boxed =
          ["Top", "Right", "Bottom", "Left"].every(
            (k) =>
              parseFloat(
                s.getPropertyValue(`border-${k.toLowerCase()}-width`),
              ) > 0,
          ) || s.backgroundColor !== "rgba(0, 0, 0, 0)";
        return {
          boxed,
          radius: s.borderTopLeftRadius,
          hasImage: a.querySelector("img") !== null,
          action:
            !boxed &&
            s.color === action &&
            parseFloat(s.fontWeight) >= 600 &&
            !a.classList.contains("btn"),
          underline: s.textDecorationLine.includes("underline"),
          label: a.textContent!.trim().slice(0, 40),
          btn: a.classList.contains("btn"),
        };
      });
    return { card, links };
  });
}

for (const lang of LANGS) {
  for (const path of PAGES) {
    test(`${lang}${path}: one pill tier and one link tier`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`/${lang}${path}`);
      const { card, links } = await collect(page);
      expect(links.length).toBeGreaterThan(0);
      for (const l of links.filter((x) => x.boxed))
        expect(boxedOk(l, card), JSON.stringify(l)).toBe(true);
      for (const l of links.filter((x) => !x.boxed))
        expect(textOk(l), JSON.stringify(l)).toBe(true);
    });
  }
}

for (const lang of LANGS) {
  test(`${lang}/: one button tier and one link tier`, async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/${lang}/`);
    const { links } = await collect(page);
    expect(links.length).toBeGreaterThan(0);
    const boxed = links.filter((x) => x.boxed);
    const btns = links.filter((x) => x.btn);
    expect(boxed.length).toBe(1);
    expect(btns.length).toBe(1);
    expect(boxed[0].btn, JSON.stringify(boxed[0])).toBe(true);
    expect(btns[0].label).toBe(HOME_ACTION_LABEL[lang]);
    for (const l of links.filter((x) => !x.boxed))
      expect(textOk(l), JSON.stringify(l)).toBe(true);
    const btn = page.locator("main .actions a.btn");
    await expect(btn).toHaveCount(1);
    await expect(btn).toHaveAttribute(
      "href",
      "https://yenlume.blueskyzlabs.com/dung-thu",
    );
    await expect(page.locator("main .actions a.link")).toHaveAttribute(
      "href",
      `/${lang}/products/sotro/`,
    );
  });
}
