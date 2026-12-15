import { test, expect } from "@playwright/test";

test.describe("Smoke — Astro foundation", () => {
  test("home page loads the BlueSkyz Labs proposition", async ({ page }) => {
    const response = await page.goto("/en/", { waitUntil: "domcontentloaded" });
    expect(response, "navigation response").not.toBeNull();
    expect(response!.status(), "HTTP status").toBeLessThan(400);
    // The masthead H1 is the brand proposition; the footer carries no slogan.
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "BlueSkyz Labs makes software for everyday life.",
    );
    await expect(page.getByRole("contentinfo")).toBeVisible();
    await expect(page.getByRole("contentinfo")).not.toContainText(
      "Intelligence. Elevated.",
    );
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
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "BlueSkyz Labs làm phần mềm cho việc đời thường.",
    );
    await expect(page.getByRole("contentinfo")).not.toContainText(/Trí tuệ/);
  });
});
