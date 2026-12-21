import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  localizedCapture,
  LOCALIZED_BASES,
} from "../../src/lib/locale-capture.ts";

const SHOWCASE_DIR = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "../../public/products/yenlume/showcase",
);

const LANG_SUFFIX = { en: "-en", zh: "-zh", "zh-hant": "-zh-hant" };

test("localizes plain showcase path for en", () => {
  assert.equal(
    localizedCapture("/products/yenlume/showcase/op-01-home.webp", "en"),
    "/products/yenlume/showcase/op-01-home-en.webp",
  );
});

test("inserts language suffix before size suffix for zh-hant", () => {
  assert.equal(
    localizedCapture(
      "/products/yenlume/showcase/op-01-home-480.webp",
      "zh-hant",
    ),
    "/products/yenlume/showcase/op-01-home-zh-hant-480.webp",
  );
});

test("leaves non-localized base unchanged", () => {
  assert.equal(
    localizedCapture("/products/yenlume/showcase/launch-icon-512.webp", "en"),
    "/products/yenlume/showcase/launch-icon-512.webp",
  );
});

test("leaves path outside showcase prefix unchanged", () => {
  assert.equal(
    localizedCapture("/products/other/showcase/op-01-home.webp", "en"),
    "/products/other/showcase/op-01-home.webp",
  );
});

test("vi returns src unchanged", () => {
  assert.equal(
    localizedCapture("/products/yenlume/showcase/op-01-home.webp", "vi"),
    "/products/yenlume/showcase/op-01-home.webp",
  );
  assert.equal(
    localizedCapture(
      "/products/yenlume/showcase/op-02-payments-768.webp",
      "vi",
    ),
    "/products/yenlume/showcase/op-02-payments-768.webp",
  );
});

test("zh localizes with -zh suffix", () => {
  assert.equal(
    localizedCapture(
      "/products/yenlume/showcase/op-05-candlelight-288.webp",
      "zh",
    ),
    "/products/yenlume/showcase/op-05-candlelight-zh-288.webp",
  );
});

test("no double suffix when called twice", () => {
  const once = localizedCapture(
    "/products/yenlume/showcase/op-01-home-480.webp",
    "en",
  );
  assert.equal(once, "/products/yenlume/showcase/op-01-home-en-480.webp");
  assert.equal(localizedCapture(once, "en"), once);
});

test("localized files exist on disk for every base and lang", () => {
  for (const base of LOCALIZED_BASES) {
    for (const lang of ["en", "zh", "zh-hant"]) {
      const file = path.join(SHOWCASE_DIR, `${base}${LANG_SUFFIX[lang]}.webp`);
      assert.ok(existsSync(file), `missing: ${file}`);
    }
  }
});

test("-480 variants exist for every base except launch-phone-home", () => {
  for (const base of LOCALIZED_BASES) {
    if (base === "launch-phone-home" || base.startsWith("mgr-")) continue;
    for (const lang of ["en", "zh", "zh-hant"]) {
      const file = path.join(
        SHOWCASE_DIR,
        `${base}${LANG_SUFFIX[lang]}-480.webp`,
      );
      assert.ok(existsSync(file), `missing: ${file}`);
    }
  }
});

test("-288 variant exists for op-01-home", () => {
  for (const lang of ["en", "zh", "zh-hant"]) {
    const file = path.join(
      SHOWCASE_DIR,
      `op-01-home${LANG_SUFFIX[lang]}-288.webp`,
    );
    assert.ok(existsSync(file), `missing: ${file}`);
  }
});

test("-768 variants exist for every desktop base", () => {
  for (const base of LOCALIZED_BASES.filter((b) => b.startsWith("mgr-"))) {
    for (const lang of ["en", "zh", "zh-hant"]) {
      const file = path.join(
        SHOWCASE_DIR,
        `${base}${LANG_SUFFIX[lang]}-768.webp`,
      );
      assert.ok(existsSync(file), `missing: ${file}`);
    }
  }
});
