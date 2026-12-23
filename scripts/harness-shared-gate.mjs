// Cổng lệnh chung của BlueSkyz: hỏi bản cổng mới nhất đã cài trên máy (Sotro main), để repo này không phải chép lại từng bản vá.
// Cổng riêng của repo vẫn chạy sau đó: cổng chung chỉ chặn thêm, không bao giờ nới. Cùng một tệp ở mọi repo.
import { readFileSync, existsSync } from "node:fs";
import { homedir } from "node:os";
import { join, resolve, relative } from "node:path";
import { pathToFileURL } from "node:url";

export function sharedHookPath({
  env = process.env,
  read = readFileSync,
  exists = existsSync,
} = {}) {
  try {
    const home =
      env.SGPS_GATES_HOME || join(env.HOME || homedir(), ".sgps-gates");
    const cfg =
      env.GIT_CONFIG_GLOBAL ?? join(env.HOME || homedir(), ".gitconfig");
    let value = null;
    let inCore = false;
    for (const line of read(cfg, "utf8").split(/\r?\n/)) {
      const section = /^\s*\[([^\]]*)\](.*)$/.exec(line);
      if (section) inCore = section[1].trim().toLowerCase() === "core";
      const m =
        inCore &&
        /^\s*hooksPath\s*=\s*(?:"([^"]*)"|([^#;]*?))\s*(?:[#;].*)?$/i.exec(
          section ? section[2] : line,
        );
      if (m) value = m[1] ?? m[2];
    }
    if (value == null) return null;
    const root = resolve(home);
    const hooks = resolve(value.replace(/^~(?=[\\/])/, env.HOME || homedir()));
    const m = /^([0-9a-f]{12})[\\/]\.githooks$/.exec(relative(root, hooks));
    if (!m) return null;
    const snap = join(root, m[1]);
    if (!exists(join(snap, ".ok"))) return null;
    const script = join(snap, "scripts", "harness-tool-hook.mjs");
    return exists(script) ? script : null;
  } catch {
    return null;
  }
}

export async function sharedDecision(
  input,
  {
    repoRoot,
    path = sharedHookPath(),
    load = (p) => import(pathToFileURL(p).href),
  } = {},
) {
  if (!path) return { asked: false };
  try {
    const mod = await load(path);
    if (typeof mod?.hookOutput !== "function") return { asked: false };
    const output = await mod.hookOutput(input, { repoRoot });
    return { asked: true, output: output ?? null };
  } catch (error) {
    // Not a refusal: a broken shared copy would lock every tool in every session. The repo's own rules and the git hooks still run.
    console.error(
      `Cổng lệnh chung hỏng, đang dùng luật riêng của repo: ${error?.message ?? error}`,
    );
    return { asked: false };
  }
}

export async function installSharedGates({
  env = process.env,
  clones = ["/home/user/Sotro", "/home/user/sotro"],
  exists = existsSync,
  load = (p) => import(pathToFileURL(p).href),
  installed = sharedHookPath({ env }),
} = {}) {
  if (env.CLAUDE_CODE_REMOTE !== "true")
    return "Cổng lệnh chung: không phải máy cloud, dùng cổng của repo";
  if (installed) return "Cổng lệnh chung: đã có";
  try {
    const clone = clones.find((c) =>
      exists(join(c, "scripts/lib/machine-gates.mjs")),
    );
    if (!clone)
      return "Cổng lệnh chung: CHƯA cài được, đang dùng cổng cũ của repo";
    const mod = await load(join(clone, "scripts/lib/machine-gates.mjs"));
    const result = await mod.installMachineGates({ env, repoRoot: clone });
    return result?.ok
      ? "Cổng lệnh chung: vừa cài"
      : "Cổng lệnh chung: CHƯA cài được, đang dùng cổng cũ của repo";
  } catch {
    return "Cổng lệnh chung: CHƯA cài được, đang dùng cổng cũ của repo";
  }
}

/** The shared gate's refusal, or null: the repo's own rules still run after a null. */
export async function sharedDeny(input, options) {
  if (!options?.repoRoot) return null; // Claude Code sets CLAUDE_PROJECT_DIR for every real hook run; without it this is a test of the repo's own rules
  const { output } = await sharedDecision(input, options);
  return output?.hookSpecificOutput?.permissionDecision === "deny"
    ? output
    : null;
}
