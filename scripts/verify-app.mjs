#!/usr/bin/env node
/**
 * verify-app: open the REAL local app, use it like a customer, try to break it. Skill: .claude/skills/verify/SKILL.md.
 * Commands: up | down | probe --routes /a,/b | monkey [--start /a] [--seed 1,2,3] [--steps 80] | drive <file.mjs>; all take --role.
 * The engine is scripts/lib/app-driver.mjs, the same bytes in every BlueSkyz repo. `up` builds the site fresh, then serves dist/ on this machine.
 * It is the static output only: Cloudflare headers, redirects and the live domain stay with scripts/smoke-production.mjs.
 */
import { spawn, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  openSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { join, resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { UsageError, isOurs, runCli, stop } from "./lib/app-driver.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const WEB = "http://127.0.0.1:4173"; // where the local app answers
const ASTRO = join(ROOT, "node_modules/astro/bin/astro.mjs");
const START = [
  ASTRO,
  "preview",
  "--host",
  "127.0.0.1",
  "--port",
  "4173",
  "--ignore-lock",
]; // --ignore-lock: Astro would otherwise move itself to the background when an agent starts it
const MARK = "--port 4173"; // words only this process has in its command line
const OUT = join(ROOT, "test-results", "verify-app");
const PID = join(ROOT, "test-results", "verify-app.pid");

const status = () =>
  fetch(WEB, { signal: AbortSignal.timeout(2000) }).then(
    (r) => r.status,
    () => 0,
  );
const ourPid = () => {
  const pid = existsSync(PID) ? Number(readFileSync(PID, "utf8")) : 0;
  return pid && isOurs(pid, MARK) ? pid : 0;
};
const isUp = async () => Boolean(ourPid()) && (await status()) === 200;

async function down() {
  if (ourPid()) await stop(ourPid(), MARK);
  rmSync(PID, { force: true });
}

async function up() {
  if (await isUp()) {
    console.log(`Already open: ${WEB}, from an earlier build.`);
    console.log(
      "After a change run down, then up, or you check the old pages.",
    );
    return;
  }
  await down();
  if (await status())
    // any answer, a 404 too: the port is taken
    throw new UsageError(`${WEB} is served by another process; stop it first.`);
  for (const dir of [OUT, dirname(PID)]) mkdirSync(dir, { recursive: true });
  const log = openSync(join(OUT, "app.log"), "w");
  if (
    spawnSync(process.execPath, [ASTRO, "build"], {
      cwd: ROOT,
      stdio: ["ignore", log, log],
    }).status !== 0
  )
    throw new UsageError(`The site did not build; see ${join(OUT, "app.log")}`);
  const child = spawn(process.execPath, START, {
    cwd: ROOT,
    detached: true,
    stdio: ["ignore", log, log],
  });
  child.unref();
  writeFileSync(PID, String(child.pid));
  for (
    const until = Date.now() + 120_000;
    !(await isUp());
    await new Promise((r) => setTimeout(r, 300))
  ) {
    if (Date.now() > until || child.exitCode !== null) {
      await down();
      throw new UsageError(`The app did not open; see ${join(OUT, "app.log")}`);
    }
  }
  console.log(`Open: ${WEB}`);
}

await runCli({
  web: WEB,
  out: OUT,
  up,
  down,
  isUp,
  roles: { visitor: { start: "/" } }, // a public site: nobody signs in
  leave: /^$/,
  crash: /Astro\.glob|\[object Object\]|undefined undefined/, // what a broken build leaves on a page
});
