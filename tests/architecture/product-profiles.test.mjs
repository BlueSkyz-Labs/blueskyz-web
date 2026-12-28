import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

test("product profile route is statically wired for public entries", () => {
  const path = "src/pages/products/[slug].astro";
  assert.equal(existsSync(path), true);
  const source = readFileSync(path, "utf8");
  assert.match(source, /export async function getStaticPaths/);
  assert.match(source, /getPublicProducts/);
  assert.match(source, /product\.data\.slug/);
  assert.match(source, /A BlueSkyz Labs product|endorsement/);
  assert.match(source, /primaryAction/);
});

test("localized product-profile primary CTAs come from the lifecycle mapper, never a sign-in link", () => {
  for (const lang of ["en", "vi", "zh", "zh-hant"]) {
    const source = readFileSync(
      `src/pages/${lang}/products/[slug].astro`,
      "utf8",
    );
    assert.doesNotMatch(source, /href=\{data\.primaryAction\.href\}/, lang);
    // Owner 2026-10-12: the public profile shows no app sign-in link.
    assert.doesNotMatch(source, /data-app-signin/, lang);
    assert.doesNotMatch(source, /href=\{data\.appAccess\.signInUrl\}/, lang);
    assert.match(source, /resolveLifecycleCta/, lang);
    assert.doesNotMatch(source, /data\.primaryAction\.label/, lang);
  }

  const card = readFileSync("src/components/product/ProductCard.astro", "utf8");
  assert.match(card, /resolveLifecycleCta/);
  assert.match(card, /data\.primaryAction\.href/);
  assert.match(card, /href=\{cta\.href\}/);
  assert.match(card, /data-product-cta=\{cta\.verb\}/);
});

test("lifecycle CTA verbs are authored once in src/lib/lifecycle-cta.ts", () => {
  const mapper = readFileSync("src/lib/lifecycle-cta.ts", "utf8");
  assert.match(mapper, /LIFECYCLE_CTA_VERB_LABELS/);
  assert.match(mapper, /isProductAppOriginUrl/);

  const surfaces = [
    ["ProductCard", "src/components/product/ProductCard.astro"],
    ["ProductTile", "src/components/product/ProductTile.astro"],
    ["FlagshipTheatre", "src/components/product/FlagshipTheatre.astro"],
    ...["en", "vi", "zh", "zh-hant"].map((lang) => [
      `${lang} profile`,
      `src/pages/${lang}/products/[slug].astro`,
    ]),
  ];
  for (const [name, path] of surfaces) {
    const source = readFileSync(path, "utf8");
    assert.match(source, /resolveLifecycleCta/, name);
    // No surface may re-author a Try verb inline; it comes from the mapper.
    assert.doesNotMatch(source, /"Try"|Dùng thử|试用/, name);
  }
});

test("product cards deep-link into locale-aware profile routes", () => {
  const card = readFileSync("src/components/product/ProductCard.astro", "utf8");
  const labels = readFileSync("src/data/site.ts", "utf8");
  assert.match(card, /getProductProfilePath\(lang, data\.slug\)/);
  assert.match(card, /SHARED_LABELS\.viewProfile/);
  assert.match(labels, /View profile/);
});

test("sitemap emits product profile URLs from data.slug", () => {
  const sitemap = readFileSync("src/pages/sitemap.xml.ts", "utf8");
  assert.match(sitemap, /product\.data\.slug/);
  assert.doesNotMatch(sitemap, /product\.id/);
});

test("public profiles do not offer private repository links as accessible proof", () => {
  for (const lang of ["en", "vi", "zh", "zh-hant"]) {
    const source = readFileSync(
      `src/pages/${lang}/products/[slug].astro`,
      "utf8",
    );
    assert.doesNotMatch(source, /href: data\.proof\.repositoryUrl/);
  }
});

test("brand identity art is never advertised as a screenshot of running software", () => {
  const labels = readFileSync("src/data/site.ts", "utf8");
  assert.match(
    labels,
    /Brand identity artwork — not a screenshot of the running application/,
  );
  assert.match(
    labels,
    /Hình ảnh nhận diện thương hiệu — không phải ảnh chụp giao diện ứng dụng/,
  );
  assert.match(labels, /品牌视觉素材，并非应用运行界面的截图/);
});
