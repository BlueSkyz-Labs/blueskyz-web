import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

/**
 * API catalog (RFC 9727) and homepage Link headers (RFC 8288), 2026-12-15.
 * Every anchor in the catalog must be a real, prerendered endpoint, and the
 * catalog and every homepage must be served with the right type / Link header
 * from public/_headers (Cloudflare static assets ignore Astro response headers).
 */
const catalog = JSON.parse(
  readFileSync("public/.well-known/api-catalog", "utf8"),
);
const headers = readFileSync("public/_headers", "utf8").split(/\r?\n/);
const block = (path) => {
  const at = headers.findIndex((l) => l === path);
  assert.ok(at !== -1, `no _headers block for ${path}`);
  return headers[at + 1] ?? "";
};

test("catalog: each entry has anchor, service-desc, service-doc and a real endpoint", () => {
  assert.ok(Array.isArray(catalog.linkset) && catalog.linkset.length > 0);
  for (const entry of catalog.linkset) {
    const path = new URL(entry.anchor).pathname;
    assert.ok(
      existsSync(`src/pages${path}.ts`) || existsSync(`public${path}`),
      `anchor ${path} is not a real endpoint`,
    );
    assert.ok(
      entry["service-desc"]?.[0]?.href,
      `${path}: service-desc missing`,
    );
    assert.ok(entry["service-doc"]?.[0]?.href, `${path}: service-doc missing`);
  }
});

test("openapi document exists and documents every catalog anchor", () => {
  const spec = JSON.parse(
    readFileSync("public/.well-known/openapi.json", "utf8"),
  );
  for (const entry of catalog.linkset) {
    assert.ok(spec.paths[new URL(entry.anchor).pathname], entry.anchor);
  }
});

test("catalog is served as application/linkset+json", () => {
  assert.match(
    block("/.well-known/api-catalog"),
    /Content-Type:\s*application\/linkset\+json\s*$/i,
  );
});

for (const home of ["/", "/en/", "/vi/", "/zh/", "/zh-hant/"]) {
  test(`${home}: Link header advertises api-catalog, service-desc, service-doc, describedby`, () => {
    const line = block(home);
    for (const rel of [
      "api-catalog",
      "service-desc",
      "service-doc",
      "describedby",
    ]) {
      assert.match(
        line,
        new RegExp(`rel="${rel}"`),
        `${home} lacks rel=${rel}`,
      );
    }
  });
}
