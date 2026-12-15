import { expect, test, type Locator, type Page } from "@playwright/test";

/**
 * UX-U5 (P1-7): Sổ Tâm is no longer under-served. The home logbook carries a
 * dedicated tap-sized entry for it with a link to its profile, and its profile
 * keeps a single primary action with no endorsed lockup.
 */
const LOCALES = ["en", "vi", "zh", "zh-hant"] as const;

/** A real entry: >= 44 px target, a box (not inline), and not inside a paragraph. */
async function isTapEntry(link: Locator): Promise<boolean> {
  return link.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const style = getComputedStyle(el);
    return (
      rect.height >= 44 &&
      rect.width >= 44 &&
      style.display !== "inline" &&
      !el.closest("p")
    );
  });
}

/** hrefs of the journey bar's primary buttons. */
async function journeyPrimaries(page: Page): Promise<(string | null)[]> {
  return page
    .locator("nav[data-journey-bar] a.btn--primary")
    .evaluateAll((els) => els.map((el) => el.getAttribute("href")));
}

for (const lang of LOCALES) {
  test.describe(`${lang}`, () => {
    test("Home: Sổ Tâm has a tap-sized logbook entry linking to its profile", async ({
      page,
    }) => {
      await page.goto(`/${lang}/`);
      const entry = page.locator(
        `main .logbook article.entry:has(a[href='/${lang}/products/sotam/'])`,
      );
      await expect(entry).toBeVisible();
      const link = entry.locator("a.link");
      await expect(link).toHaveAttribute("href", `/${lang}/products/sotam/`);
      expect((await link.textContent())?.trim().length).toBeGreaterThan(0);
      expect(await isTapEntry(entry)).toBe(true);
      // The entry sits alongside the other logbook entries, not alone.
      const siblings = await entry.evaluate(
        (el) => el.parentElement!.children.length,
      );
      expect(siblings).toBeGreaterThan(1);
    });

    test("profile: one primary step (the screens), no early row or lockup", async ({
      page,
    }) => {
      await page.goto(`/${lang}/products/sotam/`);
      await expect(page.locator("[data-profile-next-steps]")).toHaveCount(0);
      expect(await journeyPrimaries(page)).toEqual([]);
      await expect(page.locator("main a.btn--primary")).toHaveCount(1);
      await expect(page.locator("main a.btn--primary")).toHaveAttribute(
        "href",
        "#profile-showcase",
      );
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator(".profile-lockup")).toHaveCount(0);
      // Landmark names stay unique next to the closing journey bar.
      const labels = await page
        .locator("main nav[aria-label]")
        .evaluateAll((els) => els.map((el) => el.getAttribute("aria-label")));
      expect(new Set(labels).size).toBe(labels.length);
    });
  });
}

test("negative proofs: the guards detect the old shapes", async ({
  page,
}: {
  page: Page;
}) => {
  // A page with only an inline link in a paragraph fails the entry predicate.
  await page.setContent(
    `<p>In development: <a id="a" href="/x/">Sổ Tâm</a>, a journal.</p>`,
  );
  expect(await isTapEntry(page.locator("#a"))).toBe(false);
  // Sổ Trọ shows real screens, so its journey bar keeps no Contact primary:
  // the primary check is driven by the profile, not true everywhere.
  await page.goto("/en/products/sotro/");
  expect(await journeyPrimaries(page)).not.toContain("/en/contact/");
  // BB-03: no profile renders the small endorsed lockup. Prove the selector
  // measures something: a page that still had one is counted.
  await page.setContent(`<div class="profile-lockup"><img alt="" /></div>`);
  await expect(page.locator(".profile-lockup")).toHaveCount(1);
  await page.goto("/en/products/sotro/");
  await expect(page.locator(".profile-lockup")).toHaveCount(0);
});
