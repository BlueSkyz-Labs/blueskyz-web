#!/usr/bin/env node
// Claude Code PreToolUse hook: reads hook JSON from stdin, prints deny JSON to stdout, never throws.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { sharedDeny } from "./harness-shared-gate.mjs";

const ALLOWED_SUBAGENTS = new Set([
  "scout",
  "Explore",
  "Plan",
  "claude-code-guide",
  "web-fetch",
  "statusline-setup",
]);
const HARNESS_EXEMPT_RE =
  /^Harness-exempt:\s*(read-only|review|no-go)\s+\S.{9,}$/m;
const MAKER_DENY_REASON =
  "Việc tay phải đi qua sgps harness; subagent maker đã ngừng dùng.";
const AGENT_DENY_REASON =
  'Dùng Explore/scout để đọc, giao harness cho việc tay, hoặc thêm dòng "Harness-exempt: <read-only|review|no-go> <lý do ít nhất 10 ký tự>" vào prompt. (luật harness, Tony 1/12)';

const MERGE_RE = /repos\/([^/\s]+\/[^/\s]+)\/pulls\/(\d+)\/merge/;
const CODE_PREFIXES = [
  "src/",
  "tests/",
  "scripts/",
  "worker/",
  "workers/",
  "tools/",
  "core/",
  "public/",
  "app/",
  "lib/",
  "packages/",
  "functions/",
];
const EXCLUDED_SUFFIXES = [
  "package-lock.json",
  ".snap",
  ".lock",
  "files.sha256",
];
const MAX_CODE_LINES = 30;
const NO_COMMIT_MESSAGE_REASON =
  'PR lớn hơn 30 dòng code nhưng lệnh merge không có -f commit_message: squash mặc định sẽ mất dấu "Agent: <platform>/<model>" và trailer Drafted-by/No-Go; hãy truyền -f commit_message với chúng.';
const AGENT_LINE_RE = /Agent:\s*[\w.-]+\/[\w.:+-]+/;
const DRAFTED_BY_RE = /Drafted-by:\s*\S+/;
const NO_GO_RE = /No-Go:\s*\S+/;

function toolInputOf(input) {
  if (
    input &&
    typeof input === "object" &&
    !Array.isArray(input) &&
    input.tool_input &&
    typeof input.tool_input === "object" &&
    !Array.isArray(input.tool_input)
  ) {
    return input.tool_input;
  }
  return {};
}

function allow() {
  return { decision: "allow", reason: "" };
}

function deny(reason) {
  return { decision: "deny", reason };
}

export function agentDecision(input) {
  const toolInput = toolInputOf(input);
  const subagentType =
    typeof toolInput.subagent_type === "string" &&
    toolInput.subagent_type.length > 0
      ? toolInput.subagent_type
      : "general-purpose";
  if (subagentType === "maker") return deny(MAKER_DENY_REASON);
  if (ALLOWED_SUBAGENTS.has(subagentType)) return allow();
  const prompt = typeof toolInput.prompt === "string" ? toolInput.prompt : "";
  if (HARNESS_EXEMPT_RE.test(prompt)) return allow();
  return deny(AGENT_DENY_REASON);
}

export function mergeInfo(command) {
  if (typeof command !== "string") return null;
  const match = command.match(MERGE_RE);
  if (!match) return null;
  return { repo: match[1], pr: Number(match[2]), command };
}

export function mergeDecision(info, files) {
  if (!info || typeof info !== "object") return allow();
  const list = Array.isArray(files) ? files : [];
  let codeLines = 0;
  for (const item of list) {
    if (!item || typeof item !== "object" || typeof item.filename !== "string")
      continue;
    const filename = item.filename;
    if (!CODE_PREFIXES.some((prefix) => filename.startsWith(prefix))) continue;
    if (EXCLUDED_SUFFIXES.some((suffix) => filename.endsWith(suffix))) continue;
    const additions = Number(item.additions);
    const deletions = Number(item.deletions);
    codeLines +=
      (Number.isFinite(additions) ? additions : 0) +
      (Number.isFinite(deletions) ? deletions : 0);
  }
  if (codeLines <= MAX_CODE_LINES) return allow();
  const command = typeof info.command === "string" ? info.command : "";
  if (!command.includes("commit_message"))
    return deny(NO_COMMIT_MESSAGE_REASON);
  const missing = [];
  if (!AGENT_LINE_RE.test(command))
    missing.push('dòng "Agent: <platform>/<model>"');
  if (!DRAFTED_BY_RE.test(command) && !NO_GO_RE.test(command)) {
    missing.push('trailer "Drafted-by: ..." hoặc "No-Go: ..."');
  }
  if (missing.length > 0) {
    return deny(
      `Lệnh merge PR lớn hơn ${MAX_CODE_LINES} dòng code nhưng commit_message thiếu ${missing.join(" và ")}; hãy thêm vào -f commit_message. (luật harness, Tony 1/12)`,
    );
  }
  return allow();
}

function fetchPrFiles(info) {
  const files = [];
  for (let page = 1; page <= 3; page += 1) {
    const out = execFileSync(
      "gh",
      [
        "api",
        "-X",
        "GET",
        `repos/${info.repo}/pulls/${info.pr}/files`,
        "-f",
        "per_page=100",
        "-f",
        `page=${page}`,
      ],
      { encoding: "utf8", timeout: 6000, stdio: ["ignore", "pipe", "ignore"] },
    );
    const batch = JSON.parse(out);
    if (!Array.isArray(batch) || batch.length === 0) break;
    files.push(...batch);
    if (batch.length < 100) break;
  }
  return files;
}

function denyJson(reason) {
  return JSON.stringify({
    hookSpecificOutput: {
      hookEventName: "PreToolUse",
      permissionDecision: "deny",
      permissionDecisionReason: reason,
    },
  });
}

async function main() {
  try {
    let input;
    try {
      input = JSON.parse(readFileSync(0, "utf8"));
    } catch {
      return;
    }
    if (!input || typeof input !== "object" || Array.isArray(input)) return;
    const shared = await sharedDeny(input, {
      repoRoot: process.env.CLAUDE_PROJECT_DIR,
    });
    if (shared) {
      process.stdout.write(JSON.stringify(shared));
      return;
    }
    if (input.tool_name === "Agent") {
      const result = agentDecision(input);
      if (result.decision === "deny")
        process.stdout.write(denyJson(result.reason));
      return;
    }
    if (input.tool_name === "Bash") {
      const toolInput = toolInputOf(input);
      const command =
        typeof toolInput.command === "string" ? toolInput.command : "";
      const info = mergeInfo(command);
      if (!info) return;
      let files;
      try {
        files = fetchPrFiles(info);
      } catch {
        return; // không lấy được danh sách file: allow im lặng
      }
      const result = mergeDecision(info, files);
      if (result.decision === "deny")
        process.stdout.write(denyJson(result.reason));
      return;
    }
  } catch {
    // không bao giờ throw; bất kỳ lỗi nào cũng exit 0 và không in gì
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  main();
}
