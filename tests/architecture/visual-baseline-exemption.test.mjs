import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { deflateSync } from "node:zlib";

import {
  BASELINE_DIR,
  decodePng,
  driftRatio,
  evaluateMergePolicy,
  visualBaselineExempt,
} from "../../scripts/check-merge-policy.mjs";

function crc32(buf) {
  let c = ~0;
  for (const byte of buf) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1;
  }
  return ~c >>> 0;
}
function chunk(type, body) {
  const head = Buffer.alloc(4);
  head.writeUInt32BE(body.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([Buffer.from(type), body])));
  return Buffer.concat([head, Buffer.from(type), body, crc]);
}
// Test-only encoder: 8-bit RGB, filter 0. fill(i) -> [r, g, b]
function png(width, height, fill, { interlace = 0 } = {}) {
  const hdr = Buffer.alloc(13);
  hdr.writeUInt32BE(width, 0);
  hdr.writeUInt32BE(height, 4);
  hdr.set([8, 2, 0, 0, interlace], 8);
  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = [0];
    for (let x = 0; x < width; x++) row.push(...fill(y * width + x));
    rows.push(Buffer.from(row));
  }
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", hdr),
    chunk("IDAT", deflateSync(Buffer.concat(rows))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}
const GREY = () => [200, 200, 200];
const withDiff = (percent) => (i) =>
  i % 100 < percent ? [0, 0, 0] : [200, 200, 200];

const P1440 = `${BASELINE_DIR}en-1440px-light-visual-linux.png`;
const P390 = `${BASELINE_DIR}en-390px-light-visual-linux.png`;
const run = (path, base, head, anchor = base) =>
  visualBaselineExempt({
    changedFiles: [path],
    readBase: () => base,
    readHead: () => head,
    readAnchor: () => anchor,
  }).has(path);

test("the decoder agrees with a real Playwright baseline", () => {
  const real = readFileSync(P1440);
  const img = decodePng(real);
  assert.equal(img.width, 1440);
  assert.ok(img.height >= 900);
  assert.equal(driftRatio(img, img), 0);
});

test("small drift against base and anchor is exempt", () => {
  const base = png(100, 100, GREY);
  assert.equal(run(P1440, base, png(100, 100, withDiff(2))), true); // 2% <= 3%
  assert.equal(run(P390, base, png(100, 100, withDiff(10))), true); // 10% <= 15%
});

test("negative proof: drift over the limit stays protected", () => {
  const base = png(100, 100, GREY);
  assert.equal(run(P1440, base, png(100, 100, withDiff(5))), false);
  assert.equal(run(P390, base, png(100, 100, withDiff(20))), false);
  // a blanked-out page is the worst case and must never be exempt
  assert.equal(
    run(
      P1440,
      base,
      png(100, 100, () => [255, 255, 255]),
    ),
    false,
  );
});

test("negative proof: cumulative drift against the anchor is enforced", () => {
  const anchor = png(100, 100, GREY);
  const base = png(100, 100, withDiff(2));
  // 2% -> 4% vs base but 4% vs anchor: over the 3% cumulative cap
  assert.equal(run(P1440, base, png(100, 100, withDiff(4)), anchor), false);
});

test("negative proof: fail closed on size change, added file, missing anchor, bad data", () => {
  const base = png(100, 100, GREY);
  assert.equal(run(P1440, base, png(100, 120, GREY)), false);
  assert.equal(run(P1440, null, base), false);
  assert.equal(run(P1440, base, null), false);
  assert.equal(run(P1440, base, base, null), false);
  assert.equal(run(P1440, base, Buffer.from("not a png")), false);
  assert.equal(run(P1440, base, png(100, 100, GREY, { interlace: 1 })), false);
});

test("only baseline PNGs are ever exempt", () => {
  const base = png(100, 100, GREY);
  for (const path of [
    "tests/visual/visual-regression.spec.ts",
    `${BASELINE_DIR}README.md`,
    `${BASELINE_DIR}en-home-visual-linux.png`, // no width token
    "scripts/check-merge-policy.mjs",
  ]) {
    assert.equal(run(path, base, base), false, path);
  }
});

test("the label rule still applies to everything that is not an exempt baseline", () => {
  const exempt = [P1440];
  assert.deepEqual(
    evaluateMergePolicy({ changedFiles: [P1440], labels: [], exempt }),
    { ok: true, approved: false, protectedFiles: [] },
  );
  const mixed = evaluateMergePolicy({
    changedFiles: [P1440, "scripts/check-merge-policy.mjs"],
    labels: [],
    exempt,
  });
  assert.equal(mixed.ok, false);
  assert.deepEqual(mixed.protectedFiles, ["scripts/check-merge-policy.mjs"]);
  assert.equal(
    evaluateMergePolicy({ changedFiles: [P1440], labels: [] }).ok,
    false,
    "without an exemption a baseline stays protected",
  );
});
