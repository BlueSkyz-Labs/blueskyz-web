import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const seo = await import("../../src/lib/seo.ts");
const i18n = await import("../../src/lib/i18n.ts");
const layout = readFileSync("src/layouts/BaseLayout.astro", "utf8");
const sitemap = readFileSync("src/pages/sitemap.xml.ts", "utf8");

test("published locale paths have reciprocal hreflang targets", () => {
  const supported = new Set(i18n.SUPPORTED_LANGUAGES);
  assert.deepEqual([...supported], ["en", "vi", "zh", "zh-hant"]);

  for (const path of seo.PUBLIC_STATIC_PATHS) {
    const links = seo.hreflangLinks(path, "https://blueskyzlabs.com");
    assert.equal(
      links.length,
      supported.size,
      `${path} must cover each locale`,
    );
    assert.deepEqual(
      links.map((link) => link.hreflang),
      ["en", "vi", "zh-Hans", "zh-Hant"],
      `${path} must expose one stable hreflang per locale`,
    );
    assert.equal(
      new Set(links.map((link) => link.href)).size,
      links.length,
      `${path} must not duplicate hreflang URLs`,
    );
    assert.equal(
      new Set(links.map((link) => new URL(link.href).pathname)).size,
      links.length,
      `${path} must not emit duplicate localized paths`,
    );
  }
});

test("BaseLayout emits complete locale-safe SEO metadata", () => {
  assert.match(layout, /<html lang=\{htmlLang\} dir="ltr">/);
  assert.match(
    layout,
    /currentLang === "zh-hant"\s*\?\s*"zh-Hant"\s*:\s*currentLang === "zh"\s*\?\s*"zh-Hans"\s*:\s*currentLang/,
    "Chinese pages must declare their script subtag (zh-Hans / zh-Hant)",
  );
  assert.match(layout, /"zh-hant": "zh_TW"/);
  assert.match(layout, /rel="canonical"/);
  assert.match(layout, /hreflang="x-default"/);
  assert.match(layout, /og:url/);
  assert.match(layout, /twitter:card/);
  assert.match(layout, /organizationJsonLd/);
  assert.match(layout, /websiteJsonLd/);
  assert.match(layout, /breadcrumbJsonLd/);
  assert.doesNotMatch(layout, /href="https?:\/\/[^"{]+"/);
});

test("sitemap enumerates canonical localized surfaces and all three evidence locales", () => {
  assert.match(sitemap, /PUBLIC_STATIC_PATHS/);
  assert.match(sitemap, /SUPPORTED_LANGUAGES/);
  assert.doesNotMatch(sitemap, /\["en",\s*"vi"\]/);
  assert.doesNotMatch(sitemap, /`\/products\/\$\{product\.data\.slug\}\/`/);
  assert.doesNotMatch(sitemap, /workers\.dev|pages\.dev|tonydemo/i);
});

test("SEO helpers keep absolute URLs and Organization JSON-LD truthful", async () => {
  assert.equal(
    seo.absoluteUrl("https://example.com", "/products/"),
    "https://example.com/products/",
  );
  assert.equal(
    seo.absoluteUrl("https://example.com/", "about/"),
    "https://example.com/about/",
  );

  const org = seo.organizationJsonLd("https://example.com/");
  assert.equal(org["@type"], "Organization");
  assert.equal(org.name, "BlueSkyz Labs");
  assert.equal(org.url, "https://example.com/");

  assert.equal(
    seo.safeJsonLd({ name: "</script><script>alert(1)" }),
    '{"name":"\\u003c/script>\\u003cscript>alert(1)"}',
  );
});

test("BaseLayout wires canonical, OG, and structured data via shared non-prod helper", () => {
  assert.match(layout, /rel="canonical"/);
  assert.match(layout, /og:image/);
  assert.match(layout, /application\/ld\+json/);
  assert.match(layout, /organizationJsonLd/);
  assert.match(layout, /websiteJsonLd/);
  assert.match(layout, /safeJsonLd/);
  assert.match(layout, /isNonProductionSiteUrl/);
  assert.doesNotMatch(layout, /portfolio\.tonydemo\.com/);
  assert.doesNotMatch(layout, /isLocalFallback/);
});

test("robots and sitemap endpoints exist and reference public routes only", () => {
  assert.equal(existsSync("src/pages/robots.txt.ts"), true);
  assert.equal(existsSync("src/pages/sitemap.xml.ts"), true);
  const robots = readFileSync("src/pages/robots.txt.ts", "utf8");
  assert.match(robots, /isNonProductionSiteUrl/);
  assert.match(robots, /Disallow: \//);
  assert.match(sitemap, /getPublicProducts/);
  assert.match(sitemap, /PUBLIC_STATIC_PATHS/);
  assert.match(sitemap, /getEvidencePassportIds/);
  assert.doesNotMatch(sitemap, /portfolio\.tonydemo\.com/);
});

test("production robots.txt carries the D-7 Content-Signal in every Allow group", () => {
  const robots = readFileSync("src/pages/robots.txt.ts", "utf8");
  assert.match(
    robots,
    /CONTENT_SIGNAL =\s*"Content-Signal: search=yes, ai-input=yes, ai-train=no";/,
  );
  // Production branch: signal sits directly after the wildcard User-agent line.
  assert.match(robots, /"User-agent: \*",\s*CONTENT_SIGNAL,\s*"Allow: \/",/);
  // Search and user-initiated agents read only their own group, so each repeats it.
  assert.match(
    robots,
    /AI_SEARCH_AGENTS\.flatMap[\s\S]*?`User-agent: \$\{bot\}`,\s*CONTENT_SIGNAL,\s*"Allow: \/",/,
  );
  // ai-train=no is enforced, not only stated: training crawlers are disallowed.
  assert.match(
    robots,
    /AI_TRAINING_CRAWLERS\.flatMap[\s\S]*?`User-agent: \$\{bot\}`,\s*"Disallow: \/",/,
  );
  for (const bot of [
    "GPTBot",
    "ClaudeBot",
    "OAI-SearchBot",
    "Claude-SearchBot",
  ]) {
    assert.match(robots, new RegExp(`"${bot}"`));
  }
  // Vendor docs name model training for these too (read 2026-12-22), and no
  // training crawler may also sit in the allowed search list.
  const list = (name) =>
    robots.match(new RegExp(`const ${name} = \\[([^\\]]*)\\]`))[1];
  for (const bot of ["Amazonbot", "meta-externalagent", "MistralAI-Training"]) {
    assert.match(list("AI_TRAINING_CRAWLERS"), new RegExp(`"${bot}"`));
    assert.doesNotMatch(list("AI_SEARCH_AGENTS"), new RegExp(`"${bot}"`));
  }
  // Non-production branch stays byte-identical fail-closed (no signal).
  assert.match(robots, /\["User-agent: \*", "Disallow: \/", ""\]/);
});

test("default OG asset is committed masterbrand art", () => {
  assert.equal(existsSync("public/social/og-default.png"), true);
});

test("sitemap.xml.ts gates non-production identity like robots.txt", () => {
  assert.match(sitemap, /isNonProductionSiteUrl/);
});

test("HSTS preload remains deferred in live contract evidence", () => {
  const headers = readFileSync("public/_headers", "utf8");
  assert.doesNotMatch(headers, /preload/);
  const earlyRedeploy = readFileSync(
    "docs/evidence/2026-09-04-workers-redeploy.md",
    "utf8",
  );
  assert.doesNotMatch(earlyRedeploy, /includeSubDomains; preload/);
});

test("social locale and skip link reflect the published language", () => {
  assert.match(
    layout,
    /OG_LOCALES\s*=\s*\{\s*en:\s*"en_US",\s*vi:\s*"vi_VN",\s*zh:\s*"zh_CN",\s*"zh-hant":\s*"zh_TW"/,
  );
  assert.match(layout, /ogAlternates\.map/);
  assert.match(layout, /locale !== ogLocale/);
  assert.doesNotMatch(layout, /currentLang === "vi" \? "vi_VN" : "en_US"/);
  assert.match(layout, /跳转到主要内容/);
});

test("SoftwareApplication metadata does not invent category or cross-product platforms", () => {
  const roadSafety = seo.productJsonLd(
    {
      name: "Vững Tay Lái",
      description: "Product in development",
      slug: "vungtaylai",
      platforms: ["android", "ios"],
    },
    "https://blueskyzlabs.com",
    "vi",
  );
  assert.equal(roadSafety.operatingSystem, "Android, iOS");
  assert.equal("applicationCategory" in roadSafety, false);
  assert.doesNotMatch(
    JSON.stringify(roadSafety),
    /Windows|macOS|BusinessApplication/,
  );

  const apiOnly = seo.productJsonLd(
    {
      name: "API prototype",
      description: "Unreleased",
      slug: "api-prototype",
      platforms: ["api"],
    },
    "https://blueskyzlabs.com",
    "en",
  );
  assert.equal("operatingSystem" in apiOnly, false);
});
