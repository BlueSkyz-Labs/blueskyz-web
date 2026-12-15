// Gate: a session may type ~150 code lines by hand; every harness draft bound to the session adds 300 (Owner 03/12, HFD-G4).
// Same file in every BlueSkyz repo; node:test, no network.
import assert from "node:assert/strict";
import { mkdirSync, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  hookOutput,
  ledgerText,
  sessionIdOf,
} from "../../scripts/harness-edit-budget-hook.mjs";
import {
  memoryIndexText,
  rulesText,
} from "../../scripts/harness-session-start.mjs";
import {
  budget,
  isBudgeted,
  sessionDrafts,
} from "../../scripts/lib/session-code-budget.mjs";

const root = mkdtempSync(join(tmpdir(), "hb-"));
mkdirSync(join(root, "repo/.git"), { recursive: true });
mkdirSync(join(root, "repo/src"));
mkdirSync(join(root, "led"));
const env = {
  CLAUDE_CODE_REMOTE_SESSION_ID: "cse_Abc1",
  HARNESS_BUDGET_DIR: join(root, "state"),
  HARNESS_LEDGER_DIRS: `${join(root, "led")}:${join(root, "missing")}`,
};
process.env.HARNESS_BUDGET_DIR = env.HARNESS_BUDGET_DIR;
const lines = (n) => Array.from({ length: n }, (_, i) => `l${i}`).join("\n");
const write = (n, e = env) =>
  hookOutput(
    {
      tool_name: "Write",
      tool_input: { file_path: join(root, "repo/src/a.ts"), content: lines(n) },
    },
    e,
  );

test("session id maps cse_X to session_X and rejects anything else", () => {
  assert.equal(sessionIdOf(env), "session_Abc1");
  assert.equal(
    sessionIdOf({ CLAUDE_CODE_REMOTE_SESSION_ID: "bad/../x" }),
    null,
  );
  assert.equal(sessionIdOf({}), null);
});

test("hand-typed code past the budget is denied until a harness draft binds to the session", () => {
  assert.equal(write(100), null);
  assert.match(
    write(100)?.hookSpecificOutput?.permissionDecisionReason ?? "",
    /harness/i,
  );
  writeFileSync(
    join(root, "led/calls.jsonl"),
    '{"id":"x1","state":"settled","purpose":"code_agent","session":"session_Abc1"}\n{"id":"x2","state":"settled","purpose":"code_agent","session":"session_Other"}\n',
  );
  assert.match(ledgerText(env), /x1/);
  assert.equal(sessionDrafts(ledgerText(env), "session_Abc1"), 1);
  assert.equal(write(100), null);
});

test("non-code tools, docs and sessions without an id are never blocked", () => {
  assert.equal(hookOutput({ tool_name: "Bash", tool_input: {} }, env), null);
  assert.equal(write(999, {}), null);
  assert.equal(isBudgeted("docs/x.md"), false);
  assert.equal(isBudgeted("src/server/billing/invoice.ts"), false);
  assert.equal(budget(1), 450);
});

test("session start text states the rules and never prints a key value", () => {
  const t = rulesText(
    "demo",
    {
      OPENCODE_GO_API_KEY_1: "SECRETVALUE1",
      MISTRAL_API_KEY: "k",
      SGPS_CORE_DIR: "/x/core",
    },
    (p) => p === "/x/core/tools/harness/finops/go_first.py",
  );
  assert.match(t, /HARNESS demo/);
  assert.match(t, /Go 1\/3/);
  assert.match(t, /Mistral có/);
  assert.match(t, /Groq THIẾU/);
  assert.match(t, /No-Go: money/);
  assert.doesNotMatch(t, /SECRETVALUE/);
  assert.match(
    rulesText("r", {}, () => false),
    /KHÔNG THẤY/,
  );
});

test("session start shows the memory index, or says it could not read it", () => {
  assert.match(
    memoryIndexText(() => ({
      status: 0,
      stdout: "SGPS_MEMORY_INDEX episodes=2 shown=2",
    })),
    /^SGPS_MEMORY_INDEX episodes=2/,
  );
  assert.match(
    memoryIndexText(() => ({ status: 1, stdout: "" })),
    /không đọc được mục lục/,
  );
  assert.match(
    memoryIndexText(() => {
      throw new Error("no python");
    }),
    /no python/,
  );
});
