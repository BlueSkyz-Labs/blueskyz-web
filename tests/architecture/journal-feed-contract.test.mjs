import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

/**
 * Journal feed contract (2026-12-13): every language that publishes a journal
 * feed must (1) have a prerendered endpoint, (2) be served as
 * application/rss+xml with a charset from public/_headers (Cloudflare static
 * assets ignore the Response header Astro sets), (3) be advertised by the
 * journal index through rel="alternate" feed autodiscovery.
 */
const FEED_LANGS = ["en", "vi"];
const headers = readFileSync("public/_headers", "utf8").split(/\r?\n/);

for (const lang of FEED_LANGS) {
  test(`${lang}: feed endpoint is prerendered, typed and discoverable`, () => {
    const path = `src/pages/${lang}/journal/rss.xml.ts`;
    assert.ok(existsSync(path), `${path} missing`);
    assert.match(readFileSync(path, "utf8"), /prerender = true/);
    const at = headers.findIndex((l) => l === `/${lang}/journal/rss.xml`);
    assert.ok(at !== -1, `no _headers block for /${lang}/journal/rss.xml`);
    assert.match(
      headers[at + 1] ?? "",
      /^\s+Content-Type:\s*application\/rss\+xml;\s*charset=utf-8\s*$/i,
    );
    const index = readFileSync(`src/pages/${lang}/journal/index.astro`, "utf8");
    assert.match(index, /feed=\{\{\s*href:\s*journalFeedPath\(/);
  });
}
