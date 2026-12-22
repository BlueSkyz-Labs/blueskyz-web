import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import {
  sharedHookPath,
  sharedDecision,
  installSharedGates,
} from "../../scripts/harness-shared-gate.mjs";

const HEX = "abcdefabcdef";

function setup(
  t,
  {
    ok = true,
    script = "export const hookOutput = (input, { repoRoot }) => ({ deny: true, input, repoRoot });",
  } = {},
) {
  const root = mkdtempSync(join(tmpdir(), "sgps-gates-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const home = join(root, "gates");
  const snap = join(home, HEX);
  mkdirSync(join(snap, "scripts"), { recursive: true });
  if (ok) writeFileSync(join(snap, ".ok"), "");
  if (script != null)
    writeFileSync(join(snap, "scripts", "harness-tool-hook.mjs"), script);
  const config = join(root, "gitconfig");
  const env = { HOME: root, SGPS_GATES_HOME: home, GIT_CONFIG_GLOBAL: config };
  return {
    root,
    home,
    snap,
    config,
    env,
    writeConfig: (v) => writeFileSync(config, `[core]\n\thooksPath = ${v}\n`),
  };
}

/** A complete snapshot in the wrong place: only the path check can refuse it. */
function plant(dir) {
  mkdirSync(join(dir, "scripts"), { recursive: true });
  writeFileSync(join(dir, ".ok"), "");
  writeFileSync(join(dir, "scripts", "harness-tool-hook.mjs"), "");
}

test("sharedHookPath finds the snapshot and accepts quotes", (t) => {
  const s = setup(t);
  s.writeConfig(`"${join(s.home, HEX, ".githooks")}"`);
  assert.equal(
    sharedHookPath({ env: s.env }),
    join(s.home, HEX, "scripts", "harness-tool-hook.mjs"),
  );
});

test("sharedHookPath requires the .ok marker", (t) => {
  const s = setup(t, { ok: false });
  s.writeConfig(join(s.home, HEX, ".githooks"));
  assert.equal(sharedHookPath({ env: s.env }), null);
});

test("sharedHookPath rejects a hooksPath outside the home folder", (t) => {
  const s = setup(t);
  plant(join(s.root, "elsewhere", HEX));
  s.writeConfig(join(s.root, "elsewhere", HEX, ".githooks"));
  assert.equal(sharedHookPath({ env: s.env }), null);
});

test("sharedHookPath refuses a traversal escape", (t) => {
  const s = setup(t);
  plant(join(s.root, "evil", HEX));
  s.writeConfig(join(s.home, HEX) + `/../../evil/${HEX}/.githooks`);
  assert.equal(sharedHookPath({ env: s.env }), null);
});

test("sharedHookPath uses the last hooksPath line", (t) => {
  const s = setup(t);
  const good = join(s.home, HEX, ".githooks");
  const found = join(s.home, HEX, "scripts", "harness-tool-hook.mjs");
  writeFileSync(
    s.config,
    ["[core]", "hooksPath = /outside/.githooks", `hooksPath = "${good}"`].join(
      "\n",
    ),
  );
  assert.equal(sharedHookPath({ env: s.env }), found);
  writeFileSync(
    s.config,
    [
      "[Core]",
      `HooksPath = ${good} # installed`,
      "[alias]",
      "hooksPath = /outside/.githooks",
    ].join("\n"),
  );
  assert.equal(sharedHookPath({ env: s.env }), found);
  writeFileSync(s.config, `[core] hooksPath = ~/gates/${HEX}/.githooks`);
  assert.equal(sharedHookPath({ env: s.env }), found);
  writeFileSync(
    s.config,
    ["[core]", `hooksPath = ${good}`, "hooksPath = /outside/.githooks"].join(
      "\n",
    ),
  );
  assert.equal(sharedHookPath({ env: s.env }), null);
});

test("sharedHookPath reads nothing when git has its global config switched off", (t) => {
  const s = setup(t);
  writeFileSync(
    join(s.root, ".gitconfig"),
    `[core]\nhooksPath = ${join(s.home, HEX, ".githooks")}\n`,
  );
  assert.equal(
    sharedHookPath({ env: { ...s.env, GIT_CONFIG_GLOBAL: "" } }),
    null,
  );
});

test("sharedDecision passes a deny through and supplies repoRoot", async (t) => {
  const s = setup(t, {
    script:
      "export const hookOutput = (input, { repoRoot }) => ({ deny: true, reason: input.cmd, repoRoot });",
  });
  const path = join(s.snap, "scripts", "harness-tool-hook.mjs");
  const res = await sharedDecision(
    { cmd: "rm -rf" },
    { repoRoot: "/repo/one", path },
  );
  assert.deepEqual(res, {
    asked: true,
    output: { deny: true, reason: "rm -rf", repoRoot: "/repo/one" },
  });
});

test("sharedDecision falls back when the hook throws", async (t) => {
  const s = setup(t, {
    script: `export function hookOutput() { throw new Error('boom'); }`,
  });
  const path = join(s.snap, "scripts", "harness-tool-hook.mjs");
  assert.deepEqual(await sharedDecision({}, { repoRoot: "/repo", path }), {
    asked: false,
  });
});

test("sharedDecision has nothing to ask when no snapshot is installed", async (t) => {
  const s = setup(t);
  const res = await sharedDecision(
    {},
    { repoRoot: "/repo", path: sharedHookPath({ env: s.env }) },
  );
  assert.deepEqual(res, { asked: false });
});

test("installSharedGates reports non-cloud machines", async (t) => {
  const s = setup(t);
  const res = await installSharedGates({
    env: { ...s.env, CLAUDE_CODE_REMOTE: "false" },
  });
  assert.equal(
    res,
    "Cổng lệnh chung: không phải máy cloud, dùng cổng của repo",
  );
});

test("installSharedGates reports an existing installation", async (t) => {
  const s = setup(t);
  s.writeConfig(join(s.home, HEX, ".githooks"));
  const env = { ...s.env, CLAUDE_CODE_REMOTE: "true" };
  assert.equal(
    await installSharedGates({ env, clones: [] }),
    "Cổng lệnh chung: đã có",
  );
});

test("installSharedGates installs through the first available clone", async (t) => {
  const s = setup(t);
  const clone = join(s.root, "Sotro");
  mkdirSync(join(clone, "scripts", "lib"), { recursive: true });
  writeFileSync(
    join(clone, "scripts", "lib", "machine-gates.mjs"),
    "import { writeFileSync } from 'node:fs'; export async function installMachineGates({ repoRoot }) { writeFileSync(repoRoot + '/installed', ''); return { ok: true }; }",
  );
  const env = { ...s.env, CLAUDE_CODE_REMOTE: "true" };
  const res = await installSharedGates({
    env,
    clones: [join(s.root, "missing"), clone],
  });
  assert.equal(res, "Cổng lệnh chung: vừa cài");
  assert.ok(
    existsSync(join(clone, "installed")),
    "the installer of that clone really ran",
  );
});

test("installSharedGates fails when no clone is available", async (t) => {
  const s = setup(t);
  const env = { ...s.env, CLAUDE_CODE_REMOTE: "true" };
  const res = await installSharedGates({ env, clones: [join(s.root, "none")] });
  assert.equal(
    res,
    "Cổng lệnh chung: CHƯA cài được, đang dùng cổng cũ của repo",
  );
});

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const ask = (env, input) => {
  const run = spawnSync(
    process.execPath,
    [join(ROOT, "scripts/harness-tool-hook.mjs")],
    {
      input: JSON.stringify(input),
      encoding: "utf8",
      env: { PATH: process.env.PATH, CLAUDE_PROJECT_DIR: ROOT, ...env },
    },
  );
  assert.equal(run.status, 0, run.stderr);
  return run.stdout;
};

test("this repo asks the shared gate first and keeps its own rules after it", (t) => {
  const deny = (r) =>
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: "deny",
        permissionDecisionReason: r,
      },
    });
  const s = setup(t, {
    script: `export const hookOutput = (input) => (input.tool_name === 'Write' ? ${deny("CONG-CHUNG")} : null);`,
  });
  s.writeConfig(join(s.home, HEX, ".githooks"));
  assert.match(
    ask(s.env, { tool_name: "Write", tool_input: { file_path: "a.mjs" } }),
    /CONG-CHUNG/,
  );
  assert.match(
    ask(s.env, {
      tool_name: "Agent",
      tool_input: {
        subagent_type: "general-purpose",
        prompt: "write the code",
      },
    }),
    /"deny"/,
  );
  assert.equal(
    ask(
      { ...s.env, SGPS_GATES_HOME: join(s.root, "none") },
      { tool_name: "Write", tool_input: { file_path: "a.mjs" } },
    ),
    "",
  );
});

test("the hook is wired for every tool that can write or merge", () => {
  const { PreToolUse } = JSON.parse(
    readFileSync(join(ROOT, ".claude/settings.json"), "utf8"),
  ).hooks;
  const matcher = PreToolUse.find((e) =>
    e.hooks.some((h) => h.command.includes("harness-tool-hook.mjs")),
  ).matcher;
  for (const tool of [
    "Agent",
    "Bash",
    "Edit",
    "Write",
    "MultiEdit",
    "NotebookEdit",
    "Workflow",
    "mcp__github__merge_pull_request",
    "mcp__github__push_files",
  ])
    assert.match(tool, new RegExp(`^(${matcher})$`));
});
