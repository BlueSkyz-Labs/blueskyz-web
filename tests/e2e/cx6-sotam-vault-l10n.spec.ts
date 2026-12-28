import { expect, test } from "@playwright/test";

/**
 * CX6 (CX audit finding M3): "Personal Vault" is translated in the vi, zh
 * and zh-hant So Tam pages (Owner decision 2026-10-12).
 * Since 2026-12-28 those pages speak of "the notebook" and no longer name a
 * vault, so the guard is that the English token never comes back.
 */

const BOOK = {
  vi: "cuốn sổ",
  zh: "本子",
  "zh-hant": "本子",
} as const;

const VAULT_TOKEN = /\bvault\b/i;

for (const [locale, book] of Object.entries(BOOK)) {
  test(`${locale} Sổ Tâm page speaks of the notebook and has no "Vault" token`, async ({
    page,
  }) => {
    await page.goto(`/${locale}/products/sotam/`);
    const text = await page.locator("main").innerText();
    expect(text.toLocaleLowerCase()).toContain(book);
    expect(text).not.toMatch(VAULT_TOKEN);
  });
}

test("negative proof: the guard fails when the English token is restored", async ({
  page,
}) => {
  await page.goto("/vi/products/sotam/");
  const main = page.locator("main");
  expect(await main.innerText()).not.toMatch(VAULT_TOKEN);
  await main.evaluate((el) => {
    const p = document.createElement("p");
    p.textContent = "Viết nhật ký trong Personal Vault riêng tư";
    el.prepend(p);
  });
  expect(await main.innerText()).toMatch(VAULT_TOKEN);
});
