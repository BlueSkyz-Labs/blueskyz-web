/**
 * Owner 2026-12-28 publishes Vững Tay Lái as a Beta: the web app is open, free
 * during the Beta and has no account. So the record links to the app exactly
 * once, carries no sign-in or store URL, keeps Android and iOS in development
 * (Owner 2026-10-25) and never promises a pass.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

// VTL_RECORD lets the negative-proof run point the same test at a mutated copy.
const record = readFileSync(
  process.env.VTL_RECORD ?? "src/content/products/vungtaylai.yaml",
  "utf8",
);

const APP = "https://vungtaylai.blueskyzlabs.com/";
const LANGS = ["vi", "zh", "zh-hant"];
const EXPECTED = {
  public: "true",
  featuredTier: "featured",
  lifecycle: "beta",
  availability: "public",
  publicLabel: "Beta",
};
const ROADMAP_ONLY =
  "appAccess:\n  android:\n    state: in-development\n  ios:\n    state: in-development\n";

const top = (text, key) =>
  new RegExp(`^${key}:\\s*(.*?)\\s*$`, "m").exec(text)?.[1];

function items(text, indent, key) {
  const pad = " ".repeat(indent);
  const block = new RegExp(`^${pad}${key}:\\n((?:${pad}  - .*\\n)+)`, "m").exec(
    text,
  )?.[1];
  return block ? block.trim().split("\n").length : 0;
}

export function listingViolations(text) {
  const out = [];
  for (const [key, value] of Object.entries(EXPECTED))
    if (top(text, key) !== value) out.push(`${key} must be ${value}`);

  const access = /^appAccess:\n((?: {2,}.*\n)*)/m.exec(text)?.[0];
  if (access !== ROADMAP_ONLY)
    out.push("appAccess may only list Android and iOS in development");
  if (/^platforms:\n((?: {2}- .*\n)+)/m.exec(text)?.[1] !== "  - web\n")
    out.push("platforms must be web only");
  for (const key of ["releaseGate", "applicationCategory"])
    if (new RegExp(`^${key}:`, "m").test(text))
      out.push(`${key} must be absent`);
  if (/signInUrl:|storeUrl:/.test(text)) out.push("no sign-in or store URL");
  for (const host of ["play.google.com", "apps.apple.com", "itunes.apple.com"])
    if (text.includes(host)) out.push(`no store host: ${host}`);

  if (!text.includes(`primaryAction:\n  type: try\n`))
    out.push("primaryAction must be try");
  const hosts = text.match(/vungtaylai\.blueskyzlabs\.com/g) ?? [];
  if (hosts.length !== 1 || !text.includes(`\n  href: ${APP}\n`))
    out.push("the app address appears once, as the primary action");

  if (!/^sourceRevision:\s*[0-9a-f]{40}\s*$/m.test(text))
    out.push("sourceRevision must be a 40-hex SHA");
  if (/Development target|Mục tiêu phát triển|开发目标|開發目標/.test(text))
    out.push("a Beta record lists what exists, not development targets");
  if (/guaranteed pass|pass rate|bảo đảm đậu|bao đậu|tỷ lệ đậu/i.test(text))
    out.push("no promise of a pass");

  for (const lang of LANGS) {
    const block = new RegExp(`^ {2}${lang}:\\n((?: {4,}.*\\n)+)`, "m").exec(
      text,
    )?.[1];
    for (const key of ["jobs", "capabilities"]) {
      const english = items(text, 0, key);
      if (!english || items(block ?? "", 4, key) !== english)
        out.push(`${lang} ${key} must mirror the English count`);
    }
  }
  return out;
}

test("the record is published honestly as a Beta", () => {
  assert.deepEqual(listingViolations(record), []);
});

const native = "appAccess may only list Android and iOS in development";
const address = "the app address appears once, as the primary action";
for (const [name, from, to, expected] of [
  [
    "a lifecycle past beta",
    "lifecycle: beta",
    "lifecycle: active",
    ["lifecycle must be beta"],
  ],
  [
    "a sign-in link",
    "appAccess:\n",
    "appAccess:\n  signInUrl: https://example.com/login\n",
    [native, "no sign-in or store URL"],
  ],
  [
    "a native app marked available",
    "  ios:\n    state: in-development\n",
    "  ios:\n    state: available\n",
    [native],
  ],
  [
    "a native platform",
    "platforms:\n  - web\n",
    "platforms:\n  - web\n  - ios\n",
    ["platforms must be web only"],
  ],
  [
    "publicUrl moved to the app",
    /^( {2}publicUrl: ).*$/m,
    `$1${APP}`,
    [address],
  ],
  [
    "a preview action",
    "  type: try\n",
    "  type: preview\n",
    ["primaryAction must be try"],
  ],
  [
    "a development target",
    /^capabilities:\n {2}- /m,
    "$&Development target: ",
    ["a Beta record lists what exists, not development targets"],
  ],
  [
    "a promise of a pass",
    /^jobs:\n {2}- /m,
    "$&Guaranteed pass, ",
    ["no promise of a pass"],
  ],
  [
    "a missing translation",
    /^( {4}capabilities:\n) {6}- .*\n/m,
    "$1",
    ["vi capabilities must mirror the English count"],
  ],
  [
    "a store address",
    /$/,
    "# https://play.google.com/x\n",
    ["no store host: play.google.com"],
  ],
]) {
  test(`negative proof: ${name} is rejected`, () => {
    const bad = record.replace(from, to);
    assert.notEqual(bad, record);
    assert.deepEqual(listingViolations(bad), expected);
  });
}
