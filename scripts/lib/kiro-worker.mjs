/**
 * Kiro lane helpers (pure). The CLI is scripts/kiro-worker.mjs, which hands
 * the task to the Sotro checkout's scripts/kiro-lane.mjs.
 */
import { isAbsolute, join } from "node:path";

/** Dispatcher task -> Kiro lane task. */
export const KIRO_TASKS = {
  coding: "code_draft",
  debug: "code_draft",
  integration: "code_draft",
  code_test: "test_write",
  code_review: "code_review",
  technical_docs: "docs",
  direction_exploration: "summary",
  research: "summary",
};

/** Arguments for kiro-lane.mjs. Throws on a task Kiro does not take. */
export function kiroArgs({ thread, task, dataClass, complexity }) {
  if (!Object.hasOwn(KIRO_TASKS, task))
    throw new Error(`task ${task} has no Kiro mapping`);
  return [
    "--thread",
    thread,
    "--task",
    KIRO_TASKS[task],
    "--data-class",
    dataClass,
    "--effort",
    complexity <= 2 ? "low" : "medium",
  ];
}

/**
 * First existing <root>/scripts/kiro-lane.mjs among SOTRO_WEB_ROOT, the
 * sibling Sotro checkout and /home/user/Sotro. Non-absolute roots are ignored.
 * `exists` is injected so the function stays pure.
 */
export function findKiroLane(env, repoRoot, exists) {
  const roots = [
    env.SOTRO_WEB_ROOT,
    join(repoRoot, "..", "Sotro"),
    "/home/user/Sotro",
  ];
  for (const root of roots) {
    if (typeof root !== "string" || !isAbsolute(root)) continue;
    const lane = join(root, "scripts", "kiro-lane.mjs");
    if (exists(lane)) return lane;
  }
  return null;
}
