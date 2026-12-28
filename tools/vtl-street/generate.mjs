import { execFileSync } from "node:child_process";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { format } from "prettier";

const args = process.argv.slice(2);
const option = (name, fallback) =>
  args.includes(name) ? args[args.indexOf(name) + 1] : fallback;
const app = option("--app");
if (!app) throw new Error("Expected --app <repository>");
const rev = option("--rev", "origin/main");
const git = (...a) =>
  execFileSync(
    "git",
    ["-c", `safe.directory=${app.replaceAll("\\", "/")}`, "-C", app, ...a],
    { encoding: "utf8" },
  );
const sha = git("rev-parse", `${rev}^{commit}`).trim();
const temp = mkdtempSync(join(tmpdir(), "vtl-street-"));
try {
  const files = git("ls-tree", "-r", "--name-only", sha, "apps/web/src/scenes")
    .trim()
    .split("\n")
    .filter((x) => /^apps\/web\/src\/scenes\/[^/]+\.ts$/.test(x));
  for (const file of files) {
    const dest = join(temp, file.split("/").pop());
    writeFileSync(
      dest,
      git("show", `${sha}:${file}`).replace(
        /(from\s+['"]\.\/[^'"]+)(['"])/g,
        (_, p, q) => `${p.endsWith(".ts") ? p : p + ".ts"}${q}`,
      ),
    );
  }
  const load = (name) => import(pathToFileURL(join(temp, name)).href);
  const [{ OWN_CAR_SCENES }, iso, junction, order] = await Promise.all([
    load("specs-own-car.ts"),
    load("iso.ts"),
    load("junction.ts"),
    load("order.ts"),
  ]);
  const spec = OWN_CAR_SCENES.find((s) => s.number === 585);
  if (!spec) throw new Error("Scene 585 not found");
  const css = git("show", `${sha}:apps/web/src/styles/tokens.css`);
  const palettes = [{}, {}];
  for (const m of css.matchAll(/(--scene-[\w-]+):\s*([^;]+);/g)) {
    const pair = m[2].match(/^light-dark\(([^,]+),\s*([^\)]+)\)/);
    if (pair) {
      palettes[0][m[1]] = pair[1];
      palettes[1][m[1]] = pair[2];
    } else if (!palettes[0][m[1]])
      palettes[0][m[1]] = palettes[1][m[1]] = m[2].trim();
  }
  const view = { s: 20, ox: 1030, oy: 400 };
  const round = (n) => Math.round(n * 10) / 10;
  const colour = (s, palette) => {
    s = s.replace(/var\((--scene-[\w-]+)\)/g, (_, key) => {
      if (!palette[key]) throw new Error(`Missing ${key}`);
      return palette[key];
    });
    if (s.includes("var(")) throw new Error(`Unresolved colour ${s}`);
    s = s.replace(
      /color-mix\(in srgb, (#[0-9a-f]{6}), (#[0-9a-f]{6}) (\d+)%\)/gi,
      (_, a, b, percent) => {
        const t = Number(percent) / 100;
        return (
          "#" +
          [1, 3, 5]
            .map((i) =>
              Math.round(
                parseInt(a.slice(i, i + 2), 16) * (1 - t) +
                  parseInt(b.slice(i, i + 2), 16) * t,
              )
                .toString(16)
                .padStart(2, "0"),
            )
            .join("")
        );
      },
    );
    return s;
  };
  const points = (s) =>
    s
      .trim()
      .split(/\s+/)
      .map((p) => p.split(",").map(Number));
  const d = (s, close = false) =>
    points(s)
      .map((p, i) => `${i ? "L" : "M"}${round(p[0])} ${round(p[1])}`)
      .join("") + (close ? "Z" : "");
  const render = (shapes, palette, clip = false) => {
    let result = "";
    let pending = null;
    const flush = () => {
      if (pending)
        result += `<path d="${pending.d}" fill="${pending.fill}"${pending.opacity === undefined ? "" : ` opacity="${pending.opacity}"`}/>`;
      pending = null;
    };
    for (const shape of shapes) {
      if (shape.kind === "text")
        throw new Error(`Text in scene: ${shape.text}`);
      if (clip && shape.kind === "poly") {
        const p = points(shape.points);
        if (
          p.every(([x]) => x < 0) ||
          p.every(([x]) => x > 1440) ||
          p.every(([, y]) => y < 0) ||
          p.every(([, y]) => y > 760)
        )
          continue;
      }
      if (shape.kind === "poly") {
        const fill = colour(shape.fill, palette);
        if (
          pending &&
          pending.fill === fill &&
          pending.opacity === shape.opacity
        )
          pending.d += d(shape.points, true);
        else {
          flush();
          pending = { fill, opacity: shape.opacity, d: d(shape.points, true) };
        }
      } else {
        flush();
        if (shape.kind === "dot")
          result += `<circle cx="${round(shape.cx)}" cy="${round(shape.cy)}" r="${round(shape.r)}" fill="${colour(shape.fill, palette)}"${shape.opacity === undefined ? "" : ` opacity="${shape.opacity}"`}/>`;
        else
          result += `<path d="${d(shape.points)}" fill="none" stroke="${colour(shape.stroke, palette)}" stroke-width="${round(shape.width)}"${shape.dash ? ` stroke-dasharray="${shape.dash}"` : ""}/>`;
      }
    }
    flush();
    return result;
  };
  const { back, front } = junction.junction(spec, view, 52);
  const outcome = order.outcomeOf(spec.vehicles, [1, 0]);
  if (outcome.kind !== "crash" || !outcome.hit)
    throw new Error("Expected crash");
  const clamp = (n) => Math.max(0, Math.min(1, n));
  const wrongPose = (s) => {
    const q = clamp(s / 1.5),
      after = 1 - (1 - clamp((s - 1.5) / 0.55)) ** 3;
    const poses = spec.vehicles.map((v, i) =>
      junction.poseAt(
        v,
        (i === outcome.early ? outcome.hit.early : outcome.hit.owed) *
          (0.45 * q + 0.55 * q * q),
      ),
    );
    const a = poses[outcome.early],
      b = poses[outcome.owed],
      gap = Math.hypot(a.x - b.x, a.y - b.y) || 1,
      nx = (a.x - b.x) / gap,
      ny = (a.y - b.y) / gap;
    poses[outcome.early] = {
      x: a.x + nx * 0.45 * after,
      y: a.y + ny * 0.45 * after,
      yaw: a.yaw + 0.13 * after,
    };
    poses[outcome.owed] = {
      x: b.x - nx * 0.3 * after,
      y: b.y - ny * 0.3 * after,
      yaw: b.yaw - 0.09 * after,
    };
    return poses;
  };
  const wrong = Array.from({ length: 42 }, (_, i) => wrongPose(i * 0.05));
  const right = Array.from({ length: 83 }, (_, i) =>
    junction.posesAt(spec.vehicles, (i * 50) / 4100),
  );
  const yaws = [[], []];
  const quant = (i, yaw) =>
    i === 0
      ? (Math.round((yaw / (Math.PI / 2)) * 24) * (Math.PI / 2)) / 24
      : yaw;
  const entry = (poses) => {
    const names = poses.map((p, i) => {
      const y = round(quant(i, p.yaw) * 10000) / 10000;
      let n = yaws[i].indexOf(y);
      if (n < 0) n = yaws[i].push(y) - 1;
      return `${i ? "red" : "blue"}-${n}`;
    });
    const xy = poses.map((p) => iso.project([p.x, p.y, 0], view).map(round));
    return [
      names[0],
      ...xy[0],
      names[1],
      ...xy[1],
      poses[0].x + poses[0].y >= poses[1].x + poses[1].y ? 0 : 1,
    ];
  };
  const w = wrong.map(entry),
    r = right.map(entry);
  const ground = iso.project(
    [
      junction.poseAt(spec.vehicles[1], 0).x,
      junction.poseAt(spec.vehicles[1], 0).y,
      0,
    ],
    view,
  );
  const tag = junction
    .badgeAt(spec.vehicles[1], view)
    .map((v, i) => round(v - ground[i]));
  const hit = iso
    .project(
      [
        ...order.contactOf(
          spec.vehicles[outcome.early],
          spec.vehicles[outcome.owed],
          outcome.hit,
        ),
        2.2,
      ],
      view,
    )
    .map(round);
  const paths = spec.vehicles.flatMap((v) =>
    junction.pathShapes(v, view).map((s) => d(s.points)),
  );
  const output = resolve("public/products/vungtaylai/street");
  mkdirSync(output, { recursive: true });
  const write = (file, data) => {
    writeFileSync(file, data);
    console.log(`${file}: ${Buffer.byteLength(data)} bytes`);
  };
  for (const [i, theme] of ["day", "night"].entries()) {
    const wrap = (body) =>
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1440 760">${body}</svg>\n`;
    write(
      join(output, `street-${theme}.svg`),
      wrap(render(back, palettes[i], true)),
    );
    write(
      join(output, `front-${theme}.svg`),
      wrap(render(front, palettes[i], true)),
    );
    const symbols = yaws
      .flatMap((ys, index) =>
        ys.map(
          (yaw, n) =>
            `<symbol id="${index ? "red" : "blue"}-${n}" overflow="visible">${render(iso.vehicle("car", { x: 0, y: 0, yaw }, { s: 20, ox: 0, oy: 0 }, index ? { paint: "red" } : {}), palettes[i])}</symbol>`,
        ),
      )
      .join("");
    write(
      join(output, `cars-${theme}.svg`),
      `<svg xmlns="http://www.w3.org/2000/svg">${symbols}</svg>\n`,
    );
  }
  mkdirSync(resolve("src/components/product"), { recursive: true });
  write(
    resolve("src/components/product/street-tracks.json"),
    await format(
      JSON.stringify({
        revision: sha,
        frame: [1440, 760],
        paths,
        tag,
        hit,
        step: 50,
        wrong: w,
        right: r,
      }),
      { parser: "json" },
    ),
  );
} finally {
  rmSync(temp, { recursive: true, force: true });
}
