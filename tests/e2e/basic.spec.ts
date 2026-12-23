import { test, expect } from "@playwright/test";
import { hasPublicProducts } from "./product-helpers.ts";

test.describe("Smoke — Astro foundation", () => {
  test("home page loads the BlueSkyz Labs proposition", async ({ page }) => {
    const response = await page.goto("/en/", { waitUntil: "domcontentloaded" });
    expect(response, "navigation response").not.toBeNull();
    expect(response!.status(), "HTTP status").toBeLessThan(400);
    // Experience v6 S2: the H1 is the short headline, the site proposition sits under it; the
    // brand tagline is stated once, in the footer.
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      hasPublicProducts ? "One task done, one day lighter." : "Technology for",
    );
    await expect(page.locator("h1 + p")).toContainText(
      "We build intelligent products that empower people",
    );
    await expect(page.getByRole("contentinfo")).toContainText("Technology for");
    await expect(page.locator("main#main-content")).toBeVisible();
  });

  test("no console errors during load", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    await page.goto("/en/", { waitUntil: "networkidle" });
    expect(errors, `Unexpected console errors:\n${errors.join("\n")}`).toEqual(
      [],
    );
  });

  test("Vietnamese homepage renders correctly", async ({ page }) => {
    await page.goto("/vi/");
    await expect(page.locator("html")).toHaveAttribute("lang", "vi");
    // EX-13: the approved wording is unchanged; its two-word phrases carry a
    // no-break space, so the match treats any whitespace as a space.
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      hasPublicProducts
        ? "Gọn một việc, nhẹ một ngày."
        : /Công nghệ cho|việc đời thường/,
    );
    await expect(page.locator("h1 + p")).toContainText(
      /Chúng\s+tôi\s+làm\s+những\s+sản\s+phẩm\s+thông\s+minh,\s+giúp\s+mọi\s+người\s+làm\s+việc\s+nhẹ\s+nhàng/,
    );
    await expect(page.getByRole("contentinfo")).toContainText(/Công nghệ cho/);
  });
});
