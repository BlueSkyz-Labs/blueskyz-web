import { expect, test } from "@playwright/test";
import { hasPublicProducts } from "./product-helpers.ts";

test("404 page recovers without atelier copy", async ({ page }) => {
  const response = await page.goto("/en/404/", {
    waitUntil: "domcontentloaded",
  });
  expect(response, "404 page response").not.toBeNull();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    /not found/i,
  );
  await expect(
    page
      .getByRole("link", {
        name: /Go home|About BlueSkyz|Contact|Explore products/i,
      })
      .first(),
  ).toBeVisible();
  await expect(
    page.getByText(/Quiet luxury|digital atelier|Savile Row/i),
  ).toHaveCount(0);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("404 page renders in Vietnamese", async ({ page }) => {
  await page.goto("/vi/404/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    /không tìm thấy/i,
  );
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
});

test("homepage renders masthead proposition and logbook", async ({ page }) => {
  await page.goto("/en/");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator("main#main-content")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "BlueSkyz Labs makes software for everyday life.",
  );
  await expect(
    page.getByRole("heading", { level: 2, name: /YENLUME/ }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Try YENLUME" })).toHaveAttribute(
    "href",
    "https://yenlume.blueskyzlabs.com/dung-thu",
  );
  await expect(
    page.locator('main a[href="/en/products/sotro/"]'),
  ).toBeVisible();
  await expect(page.locator('main a[href="/en/verify/"]')).toBeVisible();
});

test("products page empty registry omits hollow featured shelf", async ({
  page,
}) => {
  test.skip(
    hasPublicProducts,
    "Public products are published; empty shelf test only applies to empty registry",
  );
  await page.goto("/en/products/");
  await expect(page.locator("[data-product-card]")).toHaveCount(0);
  await expect(page.locator("[data-proof-first-empty-state]")).toBeVisible();
});

test("contact publishes business email alongside working security path", async ({
  page,
}) => {
  await page.goto("/en/contact/");
  const businessEmail = page.locator(
    'main [data-public-email-role="contact"] a',
  );
  await expect(businessEmail).toHaveCount(1);
  await expect(businessEmail).toHaveAttribute(
    "href",
    /^mailto:(?:hello|tony)@blueskyzlabs\.com$/,
  );
  await expect(
    page.getByRole("link", { name: /private vulnerability reporting/i }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Security" }).first(),
  ).toBeVisible();
});

test("unknown paths serve a real branded 404 page", async ({ page }) => {
  const response = await page.goto("/en/this-route-does-not-exist/");
  expect(response?.status()).toBe(404);
  // The served 404 document must be a real page, never a blank stub.
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    /not found/i,
  );
  await expect(page.getByRole("link", { name: "Go home" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Trang chủ/i })).toBeVisible();
});

test("unknown paths under /vi/ also serve the branded 404", async ({
  page,
}) => {
  const response = await page.goto("/vi/khong-ton-tai/");
  expect(response?.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    /not found/i,
  );
});
