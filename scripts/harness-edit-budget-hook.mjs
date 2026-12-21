#!/usr/bin/env node
import { readFileSync, readdirSync, statSync } from "fs";
import { join } from "path";
import {
  decide,
  statePath,
  readUsed,
  addUsed,
  sessionDrafts,
} from "./lib/session-code-budget.mjs";

// session ID
export function sessionIdOf(env) {
  const m = (env?.CLAUDE_CODE_REMOTE_SESSION_ID ?? "").match(
    /^cse_([A-Za-z0-9]+)$/,
  );
  return m ? `session_${m[1]}` : null;
}

// ledger text
export function ledgerText(env) {
  const dirs = (
    env?.HARNESS_LEDGER_DIRS ??
    "/mnt/project-files/SOTRO_FINOPS:/mnt/project-files/MEDIA_FINOPS/spend"
  ).split(":");
  const fileRx = /^(draft-binds|go-calls|calls)[^/]*\.jsonl$/;
  const parts = [];

  for (const d of dirs) {
    try {
      if (!statSync(d).isDirectory()) continue;
      for (const f of readdirSync(d)) {
        if (!fileRx.test(f)) continue;
        try {
          parts.push(readFileSync(join(d, f), "utf8"));
        } catch {
          /* skip unreadable file */
        }
      }
    } catch {
      /* skip missing dir */
    }
  }
  return parts.join("\n");
}

// hook output
export function hookOutput(input, env = process.env) {
  const allowed = new Set(["Edit", "Write", "MultiEdit"]);
  if (!allowed.has(input?.tool_name)) return null;

  const session = sessionIdOf(env);
  if (!session) return null;

  const drafts = sessionDrafts(ledgerText(env), session);
  const path = statePath(session);
  const used = readUsed(path);
  const d = decide({
    toolName: input.tool_name,
    toolInput: input.tool_input,
    session,
    used,
    drafts,
  });

  if (d.deny) {
    return {
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: d.deny,
      },
    };
  }
  if (d.count) addUsed(path, d.count);
  return null;
}

// CLI entry
function main() {
  let payload;
  try {
    payload = JSON.parse(readFileSync(0, "utf8"));
  } catch {
    console.error("harness-edit-budget-hook: cannot read hook input; allowing");
    return;
  }

  let out = null;
  try {
    out = hookOutput(payload);
  } catch (e) {
    console.error(`harness-edit-budget-hook: ${e.message}; allowing`);
    return;
  }

  if (out !== null) console.log(JSON.stringify(out));
}

if (import.meta.url === `file://${process.argv[1]}`) main();
