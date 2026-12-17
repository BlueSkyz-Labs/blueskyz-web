// Hard harness gates stay wired (Owner 2026-12-01): no Claude subagent doing hand work, no big squash merge without trailers.
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";
import {
  agentDecision,
  mergeDecision,
  mergeInfo,
} from "../../scripts/harness-tool-hook.mjs";

const HOOK = new URL("../../scripts/harness-tool-hook.mjs", import.meta.url)
  .pathname;
const ag = (type, prompt = "x") =>
  agentDecision({
    tool_name: "Agent",
    tool_input: { subagent_type: type, prompt },
  }).decision;
const big = [{ filename: "scripts/a.mjs", additions: 300, deletions: 0 }];
const MERGE = "gh api -X PUT repos/o/r/pulls/9/merge -f merge_method=squash";
const withMsg = (extra) =>
  mergeInfo(`${MERGE} -f commit_message="feat: x\n\n${extra}"`);

test("the PreToolUse hook is wired on Agent and Bash, and no maker subagent exists", () => {
  const s = JSON.parse(
    readFileSync(
      new URL("../../.claude/settings.json", import.meta.url),
      "utf8",
    ),
  );
  const wired = (s.hooks?.PreToolUse ?? []).some(
    (e) =>
      /Agent/.test(e.matcher) &&
      /Bash/.test(e.matcher) &&
      (e.hooks ?? []).some((h) => /harness-tool-hook\.mjs/.test(h.command)),
  );
  assert.ok(
    wired,
    "PreToolUse Agent|Bash must run scripts/harness-tool-hook.mjs",
  );
  assert.equal(
    existsSync(new URL("../../.claude/agents/maker.md", import.meta.url)),
    false,
  );
});

test("subagents: only read-only types or an explicit Harness-exempt reason", () => {
  assert.equal(ag("maker", "Harness-exempt: read-only đọc nhiều file"), "deny");
  assert.equal(ag("general-purpose"), "deny");
  assert.equal(ag("Explore"), "allow");
  assert.equal(ag("scout"), "allow");
  assert.equal(
    ag("general-purpose", "Harness-exempt: read-only đọc 20 file để tóm tắt"),
    "allow",
  );
  assert.equal(
    ag("general-purpose", "Harness-exempt: review ngắn"),
    "deny",
    "reason shorter than 10 chars",
  );
});

test("merge: a squash over 30 code lines needs commit_message with Agent and Drafted-by or No-Go", () => {
  assert.equal(mergeDecision(mergeInfo(MERGE), big).decision, "deny");
  assert.equal(
    mergeDecision(withMsg("No-Go: guard lead viết\n"), big).decision,
    "deny",
    "no Agent mark",
  );
  assert.equal(
    mergeDecision(withMsg("Agent: claude/sonnet-5-5\n"), big).decision,
    "deny",
    "no Drafted-by or No-Go",
  );
  assert.equal(
    mergeDecision(
      withMsg("Agent: claude/sonnet-5-5\nNo-Go: guard lead viết\n"),
      big,
    ).decision,
    "allow",
  );
  assert.equal(
    mergeDecision(
      withMsg(
        "Agent: claude/sonnet-5-5\nDrafted-by: opencode-go 20261201T100000-abcdefabcdef\n",
      ),
      big,
    ).decision,
    "allow",
  );
  assert.equal(
    mergeDecision(mergeInfo(MERGE), [
      { filename: "scripts/a.mjs", additions: 5, deletions: 0 },
    ]).decision,
    "allow",
  );
  assert.equal(
    mergeDecision(mergeInfo(MERGE), [
      { filename: "docs/a.md", additions: 900, deletions: 0 },
    ]).decision,
    "allow",
    "docs are not code",
  );
  assert.equal(mergeInfo("gh api repos/o/r/pulls/9"), null);
});

test("the real hook process denies a general-purpose subagent from another cwd and stays silent otherwise", () => {
  const run = (input) =>
    spawnSync("node", [HOOK], {
      input: JSON.stringify(input),
      cwd: "/",
      encoding: "utf8",
    });
  const denied = run({
    tool_name: "Agent",
    tool_input: { subagent_type: "general-purpose", prompt: "write code" },
  });
  assert.equal(
    JSON.parse(denied.stdout).hookSpecificOutput.permissionDecision,
    "deny",
  );
  assert.equal(
    run({
      tool_name: "Agent",
      tool_input: { subagent_type: "Explore", prompt: "x" },
    }).stdout,
    "",
  );
  assert.equal(
    run({ tool_name: "Bash", tool_input: { command: "ls" } }).stdout,
    "",
  );
  assert.equal(
    spawnSync("node", [HOOK], { input: "not json", encoding: "utf8" }).status,
    0,
  );
});
