#!/usr/bin/env node
/**
 * Kiro lane worker: runs one task through the Sotro checkout's
 * scripts/kiro-lane.mjs (prepaid Kiro plan).
 *
 *   echo "<prompt>" | node scripts/kiro-worker.mjs --thread T --task coding \
 *     --data-class internal_non_sensitive [--complexity 1-5]
 *
 * Exit codes:
 *   0  draft on stdout
 *   2  bad usage or the prompt was refused
 *   3  not available here: KIRO_API_KEY missing, KIRO_OWNER_CLEARED is not "1",
 *      or no Sotro checkout with scripts/kiro-lane.mjs (set SOTRO_WEB_ROOT)
 *   7  Kiro did not answer (non-zero exit, empty stdout, timeout, spawn error)
 *
 * The Drafted-by trailer id is printed by the lane on stderr; this script
 * forwards stderr unchanged. Key values are never printed.
 */
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { findKiroLane, kiroArgs } from "./lib/kiro-worker.mjs";
import {
  assertDataClass,
  assertTask,
  assertThread,
  checkPrompt,
} from "./lib/opencode-go-worker.mjs";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");

function parseArgs(argv) {
  const o = { complexity: 2 };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--thread") o.thread = argv[++i];
    else if (a === "--task") o.task = argv[++i];
    else if (a === "--data-class") o.dataClass = argv[++i];
    else if (a === "--complexity") o.complexity = Number(argv[++i]);
    else throw new Error(`unknown option ${a}`);
  }
  assertThread(o.thread);
  assertTask(o.task);
  assertDataClass(o.dataClass);
  if (!Number.isInteger(o.complexity) || o.complexity < 1 || o.complexity > 5)
    throw new Error("complexity must be an integer 1-5");
  return o;
}

function fail(code, message) {
  process.stderr.write(`${message}\n`);
  process.exit(code);
}

function main() {
  let o;
  let args;
  let prompt;
  try {
    o = parseArgs(process.argv.slice(2));
    args = kiroArgs(o);
    prompt = readFileSync(0, "utf8");
    const key = process.env.KIRO_API_KEY ?? "";
    const refusal =
      checkPrompt(prompt, process.env) ??
      (key.length >= 8 && prompt.includes(key)
        ? "prompt contains the Kiro key"
        : null);
    if (refusal) throw new Error(`refused: ${refusal}`);
  } catch (e) {
    fail(2, `kiro: ${e.message}`);
  }

  if (!process.env.KIRO_API_KEY || process.env.KIRO_OWNER_CLEARED !== "1")
    fail(3, "kiro: not cleared on this machine");

  const lane = findKiroLane(process.env, repoRoot, existsSync);
  if (!lane)
    fail(
      3,
      "kiro: no Sotro checkout with scripts/kiro-lane.mjs (set SOTRO_WEB_ROOT)",
    );

  const r = spawnSync(process.execPath, [lane, ...args], {
    input: prompt,
    encoding: "utf8",
    timeout: 600000,
    maxBuffer: 1 << 26,
    env: { ...process.env, SGPS_PROJECT: "blueskyz-web" },
  });
  if (r.stderr) process.stderr.write(r.stderr);
  if (r.error) process.stderr.write(`kiro: ${r.error.message}\n`);
  if (r.status === 0 && r.stdout && r.stdout.trim()) {
    // exitCode, not exit(): exit() can cut a long draft short on a pipe.
    process.stdout.write(r.stdout);
    return;
  }
  process.exitCode = 7;
}

main();
