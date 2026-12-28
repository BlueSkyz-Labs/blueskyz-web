import { expect, test } from "@playwright/test";

export type Box = { x: number; y: number; width: number; height: number };

export function overlap(a: Box, b: Box): number {
  const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return Math.max(0, width) * Math.max(0, height);
}

const phones = [
  { width: 320, height: 568 },
  { width: 344, height: 660 },
  { width: 360, height: 640 },
];

const desktops = [
  { width: 1366, height: 768 },
  { width: 1440, height: 900 },
  { width: 1536, height: 864 },
  { width: 1920, height: 1080 },
];

test("negative proof: overlapping boxes are caught", () => {
  const a = { x: 0, y: 0, width: 10, height: 10 };

  expect(overlap(a, { ...a, y: 9 })).toBe(10);
  expect(overlap(a, { ...a, y: 10 })).toBe(0);
});

for (const { width, height } of phones) {
  test(`intro sentence clears the ledger heading at ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/vi/products/yenlume/");

    const sentence = page.locator(".lh .phero__intro > p").last();
    const heading = page.locator("[data-try-ledger] h2");

    await expect(sentence).toBeVisible();

    const a = (await sentence.boundingBox())!;
    const b = (await heading.boundingBox())!;
    expect(overlap(a, b)).toBe(0);
  });
}

for (const { width, height } of desktops) {
  test(`light and room 201 never overlap at ${width}x${height}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    // No animation, so boxes are final when measured.
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/vi/products/yenlume/");

    const lit = page.locator('[data-light="201"]');
    const slip = page.locator('[data-room="201"]');

    const shared = async () => {
      const a = (await lit.boundingBox())!;
      const b = (await slip.boundingBox())!;
      return overlap(a, b);
    };

    expect(await shared()).toBe(0);

    await slip.locator("[data-act]").click();
    expect(await shared()).toBe(0);

    await slip.locator("[data-yes]").click();
    expect(await shared()).toBe(0);
  });
}

for (const lang of ["en", "zh"]) {
  test(`${lang} 1440x900: shorter words still leave window 201 clear`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(`/${lang}/products/yenlume/`);
    const lit = page.locator('[data-light="201"]');
    const slip = page.locator('[data-room="201"]');
    expect(
      overlap((await lit.boundingBox())!, (await slip.boundingBox())!),
    ).toBe(0);
  });
}

test("vi 1024x768: after a room is paid the next button stays on screen", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("/vi/products/yenlume/");
  const slip = page.locator('[data-room="201"]');
  await slip.locator("[data-act]").click();
  await slip.locator("[data-yes]").click();
  await expect(page.locator('[data-room="302"] [data-act]')).toBeInViewport({
    ratio: 1,
  });
});

test("en 390x844: the slip buttons hold their words", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en/products/yenlume/");
  const clipped = await page
    .locator(".tl-slip [data-act]")
    .evaluateAll(
      (els) => els.filter((el) => el.scrollWidth > el.clientWidth).length,
    );
  expect(clipped).toBe(0);
});
