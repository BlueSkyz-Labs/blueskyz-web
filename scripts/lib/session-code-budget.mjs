/**
 * Session code budget (Owner 03/12: hand work goes to the harness). A Claude session may write a little code by hand
 * through Edit/Write/MultiEdit; past the budget the PreToolUse hook denies the call and points at code-draft.
 * Each harness draft bound to the session raises the budget. Money, auth, security and privacy paths stay with the lead.
 */
import { existsSync, readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";

// 1. Code file regex
export const CODE_RE =
  /^(src|tests|scripts|functions|worker|workers|packages|app|apps|ios|android|lib|migrations|tools|core|framework|studio)\//;

// 2. Sensitive/Privacy file regex
export const SENSITIVE_RE =
  /(auth|session|password|passkey|otp|token|secret|crypto|security|payment|billing|invoice|money|refund|settle|subscription|iap|pricing|privacy|cccd|pii)/i;

// 3. Budget constants
export const BASE_LINES = 150;
export const PER_DRAFT_LINES = 300;

/**
 * Resolves an absolute path to the repo-relative path by walking up directories
 * until a .git directory/file is found.
 * @param {string} filePath
 * @returns {string|null}
 */
export function repoRelative(filePath) {
  if (typeof filePath !== "string") return null;
  let dir = filePath;
  while (true) {
    if (existsSync(join(dir, ".git"))) return filePath.slice(dir.length + 1);
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

/**
 * Counts non-blank lines written by the tool.
 * Write: lines of content.
 * Edit: lines of new_string minus lines of old_string (floor 0).
 * MultiEdit: sum of Edit rules.
 * @param {string} toolName
 * @param {object} toolInput
 * @returns {number}
 */
export function linesWritten(toolName, toolInput) {
  if (toolName === "Write")
    return (toolInput?.content ?? "").split("\n").filter((l) => l.trim())
      .length;
  if (toolName === "Edit") {
    const oldLines = (toolInput?.old_string ?? "")
      .split("\n")
      .filter((l) => l.trim()).length;
    const newLines = (toolInput?.new_string ?? "")
      .split("\n")
      .filter((l) => l.trim()).length;
    return Math.max(0, newLines - oldLines);
  }
  if (toolName === "MultiEdit")
    return (toolInput?.edits ?? []).reduce(
      (acc, edit) => acc + linesWritten("Edit", edit),
      0,
    );
  return 0;
}

/**
 * Determines if a file path is eligible for code budget tracking.
 * Must match CODE_RE, not match SENSITIVE_RE, and not end with ignored extensions.
 * @param {string} rel
 * @returns {boolean}
 */
export function isBudgeted(rel) {
  if (!rel) return false;
  const ext = rel.split(".").pop().toLowerCase();
  const ignoredExts = ["md", "json", "snap", "txt"];
  if (ignoredExts.includes(ext)) return false;
  return CODE_RE.test(rel) && !SENSITIVE_RE.test(rel);
}

/**
 * Counts JSON lines in bindText with matching session and truthy bind_of.
 * @param {string} bindText
 * @param {string} session
 * @returns {number}
 */
export function sessionDrafts(bindText, session) {
  if (!bindText) return 0;
  const ids = new Set();
  bindText.split("\n").forEach((line, i) => {
    try {
      const obj = JSON.parse(line);
      if (obj?.session !== session) return;
      // bind row (Sổ Trọ workers) or a settled code_agent row (sgps-core harness since 04/12); one id counts once
      if (obj.bind_of) ids.add(obj.bind_of);
      else if (obj.state === "settled" && obj.purpose === "code_agent")
        ids.add(obj.id ?? `row${i}`);
    } catch {
      /* skip a bad line */
    }
  });
  return ids.size;
}

/**
 * Calculates the total allowed lines.
 * @param {number} drafts
 * @returns {number}
 */
export function budget(drafts) {
  return BASE_LINES + PER_DRAFT_LINES * drafts;
}

/**
 * Pure decision function for the PreToolUse hook.
 * @param {object} opts
 * @param {string} opts.toolName
 * @param {object} opts.toolInput
 * @param {string} opts.session
 * @param {number} opts.used
 * @param {number} opts.drafts
 * @returns {{count: number, rel: string|null, deny: string|null}}
 */
export function decide({ toolName, toolInput, session, used, drafts }) {
  const rel = repoRelative(toolInput?.file_path ?? toolInput?.notebook_path);
  if (!session || rel === null || !isBudgeted(rel))
    return { count: 0, rel, deny: null };
  const count = linesWritten(toolName, toolInput);
  if (used + count > budget(drafts)) {
    return {
      count,
      rel,
      deny: `Phiên này đã tự viết ${used} dòng code (hạn ${budget(drafts)} dòng, ${drafts} bản nháp harness). Giao phần code này cho harness: echo "<spec>" | node scripts/code-draft.mjs --thread <lane> --fallback-go, rồi áp bản nháp. Việc tiền, đăng nhập, bảo mật, riêng tư vẫn do lead viết. (Tony 03/12: việc tay chân giao harness)`,
    };
  }
  return { count, rel, deny: null };
}

/**
 * Returns the file path for session state.
 * @param {string} session
 * @param {string} dir
 * @returns {string}
 */
export function statePath(
  session,
  dir = process.env.HARNESS_BUDGET_DIR || "/tmp/claude-harness-budget",
) {
  return join(dir, `${session}.json`);
}

/**
 * Reads the used line count from state file.
 * @param {string} path
 * @returns {number}
 */
export function readUsed(path) {
  try {
    const data = readFileSync(path, "utf-8");
    const obj = JSON.parse(data);
    return typeof obj.used === "number" ? obj.used : 0;
  } catch {
    return 0;
  }
}

/**
 * Writes the new used count to state file.
 * @param {string} path
 * @param {number} n
 */
export function addUsed(path, n) {
  const current = readUsed(path);
  const data = { used: current + n, at: new Date().toISOString() };
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, JSON.stringify(data));
}
