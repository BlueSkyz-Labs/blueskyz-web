import { expect, test } from "@playwright/test";

// Hero primary-action pill test removed: the new home has no hero actions.

test("the search trigger adds a decorative icon without replacing its label", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/en/");

  const search = page.locator("[data-command-trigger]:visible").first();
  await expect(search).toHaveAccessibleName(/Search/);
  await expect(search.locator("svg[aria-hidden='true']")).toHaveCount(1);
});

test("the compact-menu search trigger keeps its localized text beside the icon", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/");
  await page.locator("header details > summary").click();

  const search = page.locator("[data-command-trigger]:visible").first();
  await expect(search).toHaveAccessibleName(/Search pages/);
  await expect(search.locator("svg[aria-hidden='true']")).toHaveCount(1);
});
