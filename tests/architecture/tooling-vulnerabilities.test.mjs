import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const workspace = readFileSync("pnpm-workspace.yaml", "utf8");
const lockfile = readFileSync("pnpm-lock.yaml", "utf8");

const lockedVersions = (name) =>
  [...lockfile.matchAll(new RegExp(`^  ${name}@([^:]+):$`, "gm"))].map(
    ([, version]) => version.replace(/\(.+$/, ""),
  );

const assertAllLockedAt = (name, expected) => {
  const versions = lockedVersions(name);
  assert.ok(versions.length > 0, `${name} must exist in the lockfile`);
  assert.ok(
    versions.every((version) => version === expected),
    `${name} must resolve only to ${expected}; found ${versions.join(", ")}`,
  );
};

const assertAbsentOrLockedAt = (name, expected) => {
  const versions = lockedVersions(name);
  assert.ok(
    versions.every((version) => version === expected),
    `${name} must be absent or resolve only to ${expected}; found ${versions.join(", ")}`,
  );
};

test("tooling graph excludes known traversal and resource-exhaustion advisories", () => {
  assert.match(workspace, /overrides:/);
  assert.match(workspace, /\n\s+tmp: 0\.2\.7/);
  assert.match(workspace, /\n\s+lighthouse: 13\.4\.1/);
  assert.match(workspace, /\n\s+uuid: 11\.1\.1/);
  assert.match(workspace, /\n\s+qs: 6\.16\.1/);
  assert.match(workspace, /\n\s+sharp: 0\.35\.6/);

  assert.doesNotMatch(lockfile, /\n\s*extract-zip@/);
  assert.doesNotMatch(lockfile, /\n\s*tmp@(?:0\.1\.|0\.2\.[0-6](?:\D|$))/);
  // @lhci/cli 0.18 dropped uuid from the graph. If it ever comes back it
  // must still resolve only to the patched release.
  assertAbsentOrLockedAt("uuid", "11.1.1");
  assertAllLockedAt("qs", "6.16.1");
  assertAllLockedAt("sharp", "0.35.6");
  // Issue #715: CVE-2026-118764 fixed from minimatch 11.0.1 onward; the
  // 2026-12-12 advisories cover <=11.0.7, so the pin moved to 11.0.12.
  assert.match(workspace, /\n\s+minimatch: 11\.0\.12/);
  assertAllLockedAt("minimatch", "11.0.12");
  // 2026-12-12 batch: cross-spawn (critical), ws, css-what.
  assertAllLockedAt("cross-spawn", "7.1.1");
  assertAllLockedAt("css-what", "8.1.0");
  // 2026-12-23 batch: domutils (high) and postcss-selector-parser.
  assertAllLockedAt("domutils", "4.1.2");
  assertAllLockedAt("css-select", "7.0.0");
  assertAllLockedAt("postcss-selector-parser", "7.1.8");
  assert.doesNotMatch(
    lockfile,
    /\n\s*ws@(?:8\.(?:[0-9]|1[0-9]|2[0-2])\.|7\.(?:[0-4]\.|5\.(?:[0-9]|1[0-3])(?:\D|$)))/,
  );
  assert.match(lockfile, /'@isaacs\/nonrecursive-glob-match@1\.1\.0'/);
});
