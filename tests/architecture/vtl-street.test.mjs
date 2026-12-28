import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { brotliCompressSync } from "node:zlib";

const dir = "public/products/vungtaylai/street";
const tracks = JSON.parse(
  readFileSync("src/components/product/street-tracks.json", "utf8"),
);
const names = [
  "street-day.svg",
  "front-day.svg",
  "cars-day.svg",
  "street-night.svg",
  "front-night.svg",
  "cars-night.svg",
];
test("street assets contain only static art and all referenced symbols", () => {
  for (const name of names)
    assert.doesNotMatch(
      readFileSync(`${dir}/${name}`, "utf8"),
      /var\(|<script|<style|\bhref=|<text/i,
    );
  for (const theme of ["day", "night"]) {
    const svg = readFileSync(`${dir}/cars-${theme}.svg`, "utf8");
    for (const entry of [...tracks.wrong, ...tracks.right])
      for (const id of [entry[0], entry[3]])
        assert.ok(svg.includes(`id="${id}"`), id);
  }
});
test("tracks start together and crash near the flash", () => {
  assert.deepEqual(tracks.wrong[0], tracks.right[0]);
  const end = tracks.wrong.at(-1);
  for (const i of [1, 4])
    assert.ok(
      Math.hypot(end[i] - tracks.hit[0], end[i + 1] - tracks.hit[1]) < 120,
    );
});
test("blue leaves before red on the right track", () => {
  const left = (x, y) => x < 0 || x > 1440 || y < 0 || y > 760;
  const blue = tracks.right.findIndex((e) => left(e[1], e[2]));
  const red = tracks.right.findIndex((e) => left(e[4], e[5]));
  assert.ok(blue >= 0 && (red < 0 || blue < red));
});
test("one theme's street stays under 32 kB on the wire", () => {
  for (const theme of ["day", "night"]) {
    const bytes = names
      .filter((name) => name.includes(theme))
      .reduce(
        (sum, name) =>
          sum + brotliCompressSync(readFileSync(`${dir}/${name}`)).length,
        0,
      );
    assert.ok(bytes < 32 * 1024, `${theme}: ${bytes}`);
  }
});
