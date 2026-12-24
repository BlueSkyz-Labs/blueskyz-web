#!/usr/bin/env node
/**
 * Merge policy guard (runs inside the required `Quality Gates` job).
 *
 * Auto-merge lands a pull request as soon as its required checks pass. A pull
 * request that changes a governance, supply-chain, deployment or gate root
 * must additionally carry the `owner-approved` label, which only the Owner
 * applies. Everything else stays fully automatic.
 *
 * CI runs this file as it exists on the pull request's BASE commit, so a pull
 * request cannot relax the rule for itself.
 *
 * Usage:
 *   PR_LABELS='["owner-approved"]' node scripts/check-merge-policy.mjs \
 *     --base <sha> --head <sha>
 *
 * Offline and deterministic: only `git` is invoked.
 */
import { execFileSync } from "node:child_process";
import { inflateSync } from "node:zlib";
import { pathToFileURL } from "node:url";

export const APPROVAL_LABEL = "owner-approved";

// Directory prefixes end with "/"; everything else is an exact path.
export const PROTECTED_PATHS = [
  ".github/",
  ".githooks/",
  "scripts/",
  "brand/",
  "docs/decisions/",
  "docs/evidence/product-source-qualification.json",
  // Security-assurance roots whose weakening would be SILENT:
  // - tests/architecture/ is the deterministic guard tier (189 guards); a
  //   weakened guard produces false-green with no visible failure.
  // - tests/visual/ holds the committed Linux baselines; replacing them
  //   silently accepts a visual regression.
  // - docs/security/ holds the audit-exception justifications the exception
  //   policy requires ("justified, guarded and time-boxed").
  // - Agent-instruction surfaces (CLAUDE.md, .claude/, and the common
  //   per-tool equivalents) are read by agent sessions as authority: a
  //   planted instruction is indirect prompt injection into the factory
  //   (S09-class), so they are held for the Owner like AGENTS.md.
  // tests/e2e/ intentionally stays automatic: the dev loop touches it
  // constantly and its failures are loud, not silent.
  "tests/architecture/",
  "tests/visual/",
  "docs/security/",
  "CLAUDE.md",
  ".claude/",
  ".cursorrules",
  ".cursor/",
  "GEMINI.md",
  ".gemini/",
  ".codex/",
  "AGENTS.md",
  "SECURITY.md",
  "pnpm-workspace.yaml",
  ".node-version",
  "wrangler.toml",
  "public/_headers",
  "public/_redirects",
  // Supply-chain config surfaces: a registry-redirect `.npmrc` or a foreign
  // lockfile silently repoints dependency resolution and would auto-merge
  // (round-4 review proved the gate passes such a PR today). pnpm-lock.yaml
  // intentionally stays automatic per the standing policy (lockfile-only
  // dependency flows); package.json content rules still hold dep additions,
  // overrides, script changes and major bumps.
  ".npmrc",
  ".yarnrc.yml",
  "package-lock.json",
  "yarn.lock",
  "eslint.config.mjs",
  "playwright.config.ts",
  "lighthouserc.json",
  "lighthouserc.mobile.json",
  "performance-budget.json",
  "lighthouserc.seo.json",
];

export function isProtected(path) {
  return PROTECTED_PATHS.some((rule) =>
    rule.endsWith("/") ? path.startsWith(rule) : path === rule,
  );
}

// package.json is judged by content, not path: routine dependency patch or
// minor bumps flow automatically, while anything that can weaken a gate or
// widen the supply chain is held for the Owner.
const GATE_FIELDS = [
  "scripts",
  "engines",
  "packageManager",
  "pnpm",
  "overrides",
];
const DEP_FIELDS = [
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies",
];

function majorOf(spec) {
  const match = /^[\^~>=<\s]*v?(\d+)(?:\.(\d+))?/.exec(String(spec));
  if (!match) return null; // git/file/link/workspace/tag specs
  const major = Number(match[1]);
  // 0.x releases treat a minor bump as breaking.
  return major === 0 ? `0.${match[2] ?? "x"}` : String(major);
}

/**
 * WP-08 (DEC-034 R4): parse the minimum version of a range spec.
 * Supports ^, ~, exact and >=. Returns [major, minor, patch] or null
 * for unparsable specs (git/file/link/workspace/tag).
 */
function minVersionOf(spec) {
  const s = String(spec).trim();
  // Strip leading ^, ~, >=, >, =, v and whitespace; take the version core.
  const match = /^[\^~>=<\s]*v?(\d+)\.(\d+)\.(\d+)/.exec(s);
  if (!match) return null;
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

/** Compare two [major, minor, patch] tuples. Returns -1, 0, 1. */
function cmpVersion(a, b) {
  for (let i = 0; i < 3; i++) {
    if (a[i] < b[i]) return -1;
    if (a[i] > b[i]) return 1;
  }
  return 0;
}

export function packageJsonRisks(baseText, headText) {
  if (headText === null) return ["package.json deleted"];
  if (baseText === null) return ["package.json added"];
  let base;
  let head;
  try {
    base = JSON.parse(baseText);
    head = JSON.parse(headText);
  } catch {
    return ["package.json is not valid JSON"];
  }
  const risks = [];
  for (const field of GATE_FIELDS) {
    if (JSON.stringify(base[field]) !== JSON.stringify(head[field])) {
      risks.push(`package.json ${field} changed`);
    }
  }
  for (const field of DEP_FIELDS) {
    const before = base[field] ?? {};
    const after = head[field] ?? {};
    for (const [name, spec] of Object.entries(after)) {
      if (!(name in before)) {
        risks.push(`package.json ${field}: new dependency ${name}`);
        continue;
      }
      if (before[name] === spec) continue;
      const from = majorOf(before[name]);
      const to = majorOf(spec);
      if (from === null || to === null || from !== to) {
        risks.push(`package.json ${field}: ${name} ${before[name]} -> ${spec}`);
      } else {
        // Same major: check for a silent downgrade (WP-08, DEC-034 R4).
        const vFrom = minVersionOf(before[name]);
        const vTo = minVersionOf(spec);
        if (vFrom !== null && vTo !== null && cmpVersion(vTo, vFrom) < 0) {
          risks.push(
            `package.json ${field}: ${name} downgrade ${before[name]} -> ${spec}`,
          );
        }
        // Unparsable specs stay flagged by the majorOf check above.
      }
    }
  }
  return risks.sort();
}

// Visual baselines (Owner, 2026-12-24): a PNG baseline that drifts only a
// little from BOTH its fork-point version and the pinned anchor stops being a
// protected change. Self-contained on purpose: CI runs this file from a temp
// dir before dependencies are installed, so PNG decoding uses node:zlib only.
export const BASELINE_DIR = "tests/visual/visual-regression.spec.ts-snapshots/";
export const LIMITS = { 1440: 0.03, 390: 0.15 };

export function widthOf(path) {
  const m = /^[a-z0-9-]*?-(1440|390)px-(?:light|dark)-visual-linux\.png$/.exec(
    path.slice(BASELINE_DIR.length),
  );
  return m ? Number(m[1]) : null;
}

export function decodePng(buf) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!Buffer.isBuffer(buf) || !buf.subarray(0, 8).equals(sig)) {
    throw new Error("unsupported png");
  }
  let pos = 8;
  let hdr = null;
  const idat = [];
  let ended = false;
  while (pos + 8 <= buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("latin1", pos + 4, pos + 8);
    const body = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") hdr = body;
    else if (type === "IDAT") idat.push(body);
    else if (type === "IEND") {
      ended = true;
      break;
    } else throw new Error("unsupported png"); // tRNS, gAMA, iCCP, acTL, ...
    pos += 12 + len;
  }
  if (!hdr || !ended) throw new Error("unsupported png");
  const width = hdr.readUInt32BE(0);
  const height = hdr.readUInt32BE(4);
  const [depth, color, , , interlace] = [8, 9, 10, 11, 12].map((i) => hdr[i]);
  const channels = color === 2 ? 3 : color === 6 ? 4 : 0;
  if (depth !== 8 || !channels || interlace !== 0) {
    throw new Error("unsupported png");
  }
  const stride = width * channels;
  const expected = (stride + 1) * height;
  if (
    !width ||
    !height ||
    width > 20000 ||
    height > 60000 ||
    expected > 64 * 1024 * 1024
  ) {
    throw new Error("unsupported png");
  }
  // Bounded inflate: a decompression bomb throws instead of exhausting memory.
  const raw = inflateSync(Buffer.concat(idat), { maxOutputLength: expected });
  if (raw.length !== expected) throw new Error("unsupported png");
  const data = Buffer.alloc(stride * height);
  for (let y = 0; y < height; y++) {
    const filter = raw[y * (stride + 1)];
    for (let x = 0; x < stride; x++) {
      const cur = raw[y * (stride + 1) + 1 + x];
      const a = x >= channels ? data[y * stride + x - channels] : 0;
      const b = y > 0 ? data[(y - 1) * stride + x] : 0;
      const c =
        x >= channels && y > 0 ? data[(y - 1) * stride + x - channels] : 0;
      let add;
      if (filter === 0) add = 0;
      else if (filter === 1) add = a;
      else if (filter === 2) add = b;
      else if (filter === 3) add = (a + b) >> 1;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        add = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      } else throw new Error("unsupported png");
      data[y * stride + x] = (cur + add) & 255;
    }
  }
  return { width, height, channels, data };
}

export function driftRatio(a, b) {
  if (
    a.width !== b.width ||
    a.height !== b.height ||
    a.channels !== b.channels
  ) {
    throw new Error("size differs");
  }
  let diff = 0;
  const n = a.width * a.height;
  for (let i = 0; i < n; i++) {
    const o = i * a.channels;
    let d = 0;
    for (let c = 0; c < a.channels; c++) {
      d = Math.max(d, Math.abs(a.data[o + c] - b.data[o + c]));
    }
    if (d > 25) diff++; // all channels, alpha included
  }
  return diff / n;
}

/** Paths whose PNG baseline drift is small against base AND anchor. Fails closed. */
export function visualBaselineExempt({
  changedFiles,
  readBase,
  readHead,
  readAnchor,
}) {
  const exempt = new Set();
  for (const path of changedFiles) {
    if (!path.startsWith(BASELINE_DIR) || !path.endsWith("-visual-linux.png")) {
      continue;
    }
    try {
      const limit = LIMITS[widthOf(path)];
      const [b, h, a] = [readBase(path), readHead(path), readAnchor(path)];
      if (!limit || !b || !h || !a) continue;
      const head = decodePng(h);
      if (head.width !== widthOf(path)) continue; // name must match the real width
      const vsBase = driftRatio(decodePng(b), head);
      const vsAnchor = driftRatio(decodePng(a), head);
      if (vsBase <= limit && vsAnchor <= limit) exempt.add(path);
    } catch {
      // unsupported or mismatched image: stays protected
    }
  }
  return exempt;
}

export function evaluateMergePolicy({
  changedFiles,
  labels,
  packageJsonRisks: risks = [],
  exempt = [],
}) {
  const free = new Set(exempt);
  const protectedFiles = [
    ...changedFiles.filter((f) => isProtected(f) && !free.has(f)),
    ...risks,
  ].sort();
  const approved = labels.includes(APPROVAL_LABEL);
  return {
    ok: protectedFiles.length === 0 || approved,
    approved,
    protectedFiles,
  };
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 2) {
    const key = argv[i];
    const value = argv[i + 1];
    if (!["--base", "--head"].includes(key) || !/^[0-9a-f]{40}$/.test(value)) {
      throw new Error(`invalid argument ${key} ${value ?? ""}`.trim());
    }
    args[key.slice(2)] = value;
  }
  if (!args.base || !args.head) throw new Error("--base and --head required");
  return args;
}

function changedFilesBetween(base, head) {
  // Includes renames/deletions (both sides) so moving a protected file out
  // of a protected path is still a protected change.
  const out = execFileSync(
    "git",
    ["diff", "--name-only", "--no-renames", "-z", `${base}...${head}`],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
  return out.split("\0").filter(Boolean);
}

function fileAt(commit, path) {
  try {
    return execFileSync("git", ["show", `${commit}:${path}`], {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    });
  } catch {
    return null;
  }
}

function blobAt(commit, path) {
  try {
    return execFileSync("git", ["show", `${commit}:${path}`], {
      stdio: ["ignore", "pipe", "pipe"],
      maxBuffer: 64 * 1024 * 1024,
    });
  } catch {
    return null;
  }
}

function anchorCommit(rev) {
  try {
    const { commit } = JSON.parse(fileAt(rev, "scripts/visual-anchor.json"));
    return /^[0-9a-f]{40}$/.test(commit) ? commit : null;
  } catch {
    return null;
  }
}

function main() {
  const { base, head } = parseArgs(process.argv.slice(2));
  let labels;
  try {
    labels = JSON.parse(process.env.PR_LABELS ?? "");
  } catch {
    labels = null;
  }
  if (!Array.isArray(labels) || !labels.every((l) => typeof l === "string")) {
    console.error("FAIL: PR_LABELS must be a JSON array of label names.");
    process.exit(1);
  }
  const changedFiles = changedFilesBetween(base, head);
  const forkPoint = execFileSync("git", ["merge-base", base, head], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  }).trim();
  const anchor = anchorCommit(base); // main tip, not the older fork point
  const exempt = anchor
    ? visualBaselineExempt({
        changedFiles,
        readBase: (p) => blobAt(forkPoint, p),
        readHead: (p) => blobAt(head, p),
        readAnchor: (p) => blobAt(anchor, p),
      })
    : new Set();
  for (const path of exempt)
    console.log(`EXEMPT: ${path} (drift within limit)`);
  const result = evaluateMergePolicy({
    changedFiles,
    labels,
    exempt: [...exempt],
    packageJsonRisks: changedFiles.includes("package.json")
      ? packageJsonRisks(
          fileAt(forkPoint, "package.json"),
          fileAt(head, "package.json"),
        )
      : [],
  });
  if (result.protectedFiles.length === 0) {
    console.log("PASS: no protected path changed.");
    return;
  }
  const list = result.protectedFiles.map((p) => `  - ${p}`).join("\n");
  if (result.ok) {
    console.log(
      `PASS: protected paths changed, "${APPROVAL_LABEL}" present:\n${list}`,
    );
    return;
  }
  console.error(
    `FAIL: protected paths changed without the "${APPROVAL_LABEL}" label:\n${list}\n` +
      `The Owner adds "${APPROVAL_LABEL}" after review; agents never apply it.`,
  );
  process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href) main();
