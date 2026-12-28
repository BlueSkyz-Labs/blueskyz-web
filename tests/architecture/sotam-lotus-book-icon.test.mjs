/**
 * Sổ Tâm product mark guard (Owner DEVIATION from Brand Kit v4, 2026-12-28).
 * Record: docs/brand/DEVIATION_SOTAM_PRODUCT_ICON_2026-12-28.md.
 *
 * The website shows the mark of the app: the gold lotus and open book on a
 * dark tile. This guard pins every published file by content hash, and refuses
 * the retired blue lotus anywhere under public/ or dist/, by hash and by its
 * retired tagline.
 */
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

const RECORD = "docs/brand/DEVIATION_SOTAM_PRODUCT_ICON_2026-12-28.md";
const KIT = "brand/blueskyz-production-v4";

/** sha256 of every published file of the mark. */
const CURRENT = {
  "public/brand/blueskyz/v4/products/sotam.svg":
    "426b0d18c2fa5fea633d024b6c8408ee0b571baa3fd0c953f73e16154e77995a",
  "public/products/sotam/icon.svg":
    "32cc45df8721dacee6de1404462659e16275570c3eed5329f0612d745b3bf6f1",
  "public/products/sotam/icon.png":
    "2b285388046dcd6b0cfe5d537c882cb813702027d629ada13daf0132fad53415",
  "public/products/sotam/icon-112.png":
    "11acc705c175771f5f54fa5915faa99a5784a810d4a1e274f564e5de93452cf6",
  "public/products/sotam/identity.png":
    "2c75eccd483d83fe165578a323524322508d5241f134042efd57b4e148749ca9",
  "public/products/sotam/identity.webp":
    "e57284e8ae33337ee490f88f780d171a7df825d61be17b85c6482ba20a374f22",
  "public/products/sotam/identity-480.webp":
    "d760c9d66c2e73517d0af1a33321aff0d8f2cfd30a70fd358b18160c33e8937a",
  "public/products/sotam/identity-768.webp":
    "5ef933b1a0382a386b08b6984eda83605e5d33c5d9b23ba42f462091ba968bbc",
  "public/brand/blueskyz/v4/products/sotam_endorsed_lockup_light.svg":
    "c4604c7958aea95ace6723de75f14a7c72798ca096f4273f1bdb0187a692f81e",
  "public/brand/blueskyz/v4/products/sotam_endorsed_lockup_dark.svg":
    "7173dac7f2edd8f7eab39ba43fa56476c38c65223b21be904613d87685074494",
};

/** sha256 of the blue-lotus file each one replaced. */
const RETIRED = new Map([
  [
    "57ec68094e4c31023c07a3e3a5d2814d8b18fd7a053a961ea3198735b18deabf",
    "public/products/sotam/icon.svg",
  ],
  [
    "c19f575c213bdc4da78e22bad1968360a83c554e73b0ce0e68b9c84cf86fb326",
    "public/products/sotam/icon.png",
  ],
  [
    "c04e72913e6378f3d1dec453819f325dd494d45a965df2838ed54a589d899ba9",
    "public/products/sotam/icon-112.png",
  ],
  [
    "7ed16858ead894d11c14556ef89f11f89623d5a0ee75059a17e830b47e64f67c",
    "public/products/sotam/identity.png",
  ],
  [
    "d324dbf4a790677db699a1168eed58204d706845d91881ad52a704b9c3cee58e",
    "public/products/sotam/identity.webp",
  ],
  [
    "09dbd5abea878a0a2c13dfd36280ef0e3dc92163161c101325eb449425996236",
    "public/products/sotam/identity-480.webp",
  ],
  [
    "19bc0eaa446457c1489b76fb794f7de3985751a00349c3af67ed1ad371ab6ecf",
    "public/products/sotam/identity-768.webp",
  ],
  [
    "6f4d544fd268b3b79b340d302f7d59cd1d64ec262f3405c15a1601b8a958be32",
    "public/brand/blueskyz/v4/products/sotam_endorsed_lockup_light.svg",
  ],
  [
    "cacaddc6289dfc7455f929fac5f3774520eb8c8d6d63b16411d981e016050e1c",
    "public/brand/blueskyz/v4/products/sotam_endorsed_lockup_dark.svg",
  ],
]);

const sha = (bytes) => createHash("sha256").update(bytes).digest("hex");

function walk(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full) : [full];
  });
}

/** Returns "<file>: <reason>" for every retired blue-lotus asset in `files`. */
export function blueLotusOffenders(files, read = readFileSync) {
  return files
    .filter((file) => /\.(png|svg|webp)$/i.test(file))
    .flatMap((file) => {
      const bytes = read(file);
      const hit = RETIRED.get(sha(bytes));
      if (hit) return [`${file}: identical to retired ${hit}`];
      const text = /\.svg$/i.test(file) ? bytes.toString("utf8") : "";
      return /Sổ Tâm/.test(text) && /AI Journal for Clarity/i.test(text)
        ? [`${file}: retired tagline`]
        : [];
    });
}

test("every published Sổ Tâm mark is the recorded lotus and book", () => {
  for (const [file, expected] of Object.entries(CURRENT)) {
    assert.equal(sha(readFileSync(file)), expected, file);
  }
});

test("the vector mark is the gold glyph on the dark tile, with no script", () => {
  for (const file of Object.keys(CURRENT).filter((f) => f.endsWith(".svg"))) {
    const svg = readFileSync(file, "utf8");
    assert.match(svg, /stroke="#C5B492"/, file);
    assert.match(svg, /fill="#171815"/, file);
    assert.match(svg, /aria-label="Sổ Tâm/, file);
    assert.doesNotMatch(svg, /<script|\son\w+=|href=/i, file);
  }
});

test("no published or built file is still the blue lotus", () => {
  assert.deepEqual(
    blueLotusOffenders([...walk("public"), ...walk("dist")]),
    [],
  );
});

test("negative proof: the kit's blue lotus and its tagline are refused", () => {
  const kitIcon = `${KIT}/03_ICONS/03_PRODUCT_ICONS/sotam.svg`;
  const kitRaster = `${KIT}/03_ICONS/03_PRODUCT_ICONS/sotam_512.png`;
  const kitLockup = `${KIT}/06_PRODUCT_BRANDS/01_LOCKUPS_SVG/sotam_endorsed_lockup_light.svg`;
  for (const file of [kitIcon, kitRaster, kitLockup]) {
    assert.equal(blueLotusOffenders([file]).length, 1, file);
  }
  const tagged = () =>
    Buffer.from('<svg aria-label="Sổ Tâm - AI Journal for Clarity"/>');
  assert.equal(blueLotusOffenders(["public/x/new.svg"], tagged).length, 1);
});

test("the deviation is recorded with date, decision and source", () => {
  const doc = readFileSync(RECORD, "utf8");
  for (const needle of ["2026-12-28", "Owner", "mark-master.svg", "#C5B492"]) {
    assert.ok(doc.includes(needle), `record mentions ${needle}`);
  }
});
