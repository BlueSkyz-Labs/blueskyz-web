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
    "69c3efd8459d7cd8371048c93ac46cf444b6b131380c82b0ae6f3b5dbf296b1a",
  "public/products/sotam/icon.svg":
    "6fb61b250cc7034e0fc1772268de2af098e765a73fca65ac934b869bec49b914",
  "public/products/sotam/icon.png":
    "78e031de605e7fb3ff43fae20f5e0f5c161334dd67bdbc61a6a84a292973267a",
  "public/products/sotam/icon-112.png":
    "f78752ed9f534a51253271563b1a06e79023074721de83bb3eb0a077e6469aa4",
  "public/products/sotam/identity.png":
    "3dd99bf018f466660f37c299a35a092b5981ab9ec0261eace3417be79b0f78b7",
  "public/products/sotam/identity.webp":
    "24c8a121310bfb1817c27e6e6728f5f988f119d790cc4893be548da7e7f574f9",
  "public/products/sotam/identity-480.webp":
    "c3583f26df3c22830730117eccc11bd6f241f28ca736914b6974da2ca5f1b814",
  "public/products/sotam/identity-768.webp":
    "75361db7ed48734eb312e8025586a519c1e63b3fa28292bbae563e3151696d43",
  "public/brand/blueskyz/v4/products/sotam_endorsed_lockup_light.svg":
    "cd58a6cd1bedcfb3feb365c212e29d14bea189088336794c37862c1458687a68",
  "public/brand/blueskyz/v4/products/sotam_endorsed_lockup_dark.svg":
    "77ec1c77680ba77763ec34e55c5e5669c7034b74575022590799e13e49e93d6f",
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
    assert.match(svg, /fill="#C5B492"/, file);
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
