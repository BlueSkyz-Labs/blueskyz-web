import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  evaluate,
  summarize,
  validateOverrides,
} from "../../scripts/check-performance-budget.mjs";
import { PROTECTED_PATHS } from "../../scripts/check-merge-policy.mjs";

/*
 * SGPS-DEC-2026-025 web adapter: the budget is declared, covers every gate
 * route, cannot exceed the decision's defaults, is protected, and is wired
 * into the Lighthouse job. Each guard has a negative proof below.
 */

const read = (path) => readFileSync(path, "utf8");
const budget = JSON.parse(read("performance-budget.json"));
const lhciRoutes = JSON.parse(
  read("lighthouserc.mobile.json"),
).ci.collect.url.map((url) => new URL(url).pathname);

test("budget routes equal the mobile Lighthouse gate routes (no silent omission)", () => {
  assert.deepEqual([...budget.routes].sort(), [...lhciRoutes].sort());
  assert.ok(budget.minRuns >= 3, "median of at least 3 runs");
});

test("budget ceilings never exceed the DEC-025 web defaults", () => {
  assert.ok(budget.timing["largest-contentful-paint"] <= 2500);
  assert.ok(budget.timing["total-blocking-time"] <= 200);
  assert.ok(budget.timing["cumulative-layout-shift"] <= 0.1);
  assert.ok(budget.warnRatio <= 0.85);
  assert.equal(budget.zeroCounts["third-party"], 0);
});

test("budget and gate config are protected paths", () => {
  for (const path of [
    "performance-budget.json",
    "lighthouserc.mobile.json",
    "scripts/",
  ]) {
    assert.ok(PROTECTED_PATHS.includes(path), `${path} must be protected`);
  }
});

test("the Lighthouse job runs the budget check after the mobile collection", () => {
  const workflow = read(".github/workflows/quality-gates.yml");
  const collect = workflow.indexOf(
    "lhci autorun --config=./lighthouserc.mobile.json",
  );
  const check = workflow.indexOf(
    "node scripts/check-performance-budget.mjs .lighthouseci",
  );
  assert.ok(collect > 0 && check > collect);
  const tbt = JSON.parse(read("lighthouserc.mobile.json")).ci.assert.assertions[
    "total-blocking-time"
  ];
  assert.equal(tbt[0], "error", "TBT is a blocking lab proxy (DEC-025 4.1)");
});

const run = (route, overrides = {}) => ({
  route,
  timing: {
    "largest-contentful-paint": 1900,
    "cumulative-layout-shift": 0,
    "total-blocking-time": 10,
    ...overrides.timing,
  },
  resourceBytes: {
    document: 9000,
    script: 12000,
    stylesheet: 24000,
    font: 56000,
    image: 55000,
    total: 165000,
    ...overrides.resourceBytes,
  },
  zeroCounts: {
    "third-party": 0,
    ...overrides.zeroCounts,
  },
  renderBlocking: overrides.renderBlocking ?? [
    "http://127.0.0.1:3000/theme-init.js",
    "http://127.0.0.1:3000/_astro/BaseLayout.D6eTMN56.css",
    "http://127.0.0.1:3000/_astro/ProofFirstEmptyState.D43kTmRK.css",
    "http://127.0.0.1:3000/_astro/HomeNextSteps.BtfO0ZTV.css",
    "http://127.0.0.1:3000/_astro/HorizonSeam.CT1huIoj.css",
  ],
});
const allRoutes = (overrides) =>
  budget.routes.flatMap((route) => [
    run(route, overrides),
    run(route, overrides),
    run(route, overrides),
  ]);

test("evaluate passes the measured baseline", () => {
  const { errors } = evaluate(allRoutes(), budget);
  assert.deepEqual(errors, []);
});

test("negative proof 1: a resource/performance regression fails", () => {
  const { errors } = evaluate(
    allRoutes({ resourceBytes: { image: 400000, total: 510000 } }),
    budget,
  );
  assert.ok(errors.some((e) => e.includes("resourceBytes.image")));
  const slow = evaluate(
    allRoutes({ timing: { "largest-contentful-paint": 2600 } }),
    budget,
  );
  assert.ok(slow.errors.some((e) => e.includes("largest-contentful-paint")));
  const thirdParty = evaluate(
    allRoutes({ zeroCounts: { "third-party": 1 } }),
    budget,
  );
  assert.ok(thirdParty.errors.some((e) => e.includes("third-party")));
});

test("negative proof 2: a dropped route or missing runs fails", () => {
  const summaries = allRoutes().filter(
    (s) => s.route !== "/vi/products/yenlume/",
  );
  const { errors } = evaluate(summaries, budget);
  assert.ok(errors.some((e) => e.startsWith("/vi/products/yenlume/:")));
  const routes = [...budget.routes];
  routes.pop();
  assert.notDeepEqual(
    routes.sort(),
    [...lhciRoutes].sort(),
    "omission breaks the coverage test",
  );
});

test("warning fires at 85 % of a ceiling without failing", () => {
  const { errors, warnings } = evaluate(
    allRoutes({ timing: { "largest-contentful-paint": 2200 } }),
    budget,
  );
  assert.deepEqual(errors, []);
  assert.ok(warnings.some((w) => w.includes("largest-contentful-paint")));
});

// Route overrides (CI calibration of /vi/products/yenlume/ resource bytes).
const SOTRO = "/vi/products/yenlume/";
const ciSotro = { resourceBytes: { image: 181611, total: 295564 } };
// The mechanism is tested against a fixture override so the test does not
// depend on whether the live budget currently carries one for this route.
const withSotro = {
  ...budget,
  routeOverrides: {
    [SOTRO]: {
      resourceBytes: { image: 245760, total: 399360 },
      reason:
        "fixture: below-fold lazy captures fetched by Chrome's lazy-load distance in CI",
      evidence:
        "docs/performance/experience-performance-friction-contract.md §2.2",
    },
  },
};

test("route override: the CI-measured Sổ Trọ page passes only on its own route", () => {
  assert.deepEqual(validateOverrides(budget), []);
  assert.deepEqual(validateOverrides(withSotro), []);
  const runs = allRoutes().map((r) =>
    r.route === SOTRO
      ? {
          ...r,
          resourceBytes: { ...r.resourceBytes, ...ciSotro.resourceBytes },
        }
      : r,
  );
  assert.deepEqual(evaluate(runs, withSotro).errors, []);
  // Negative proof: the same bytes on another route still fail the base cap.
  const leaked = allRoutes().map((r) =>
    r.route === "/en/"
      ? {
          ...r,
          resourceBytes: { ...r.resourceBytes, ...ciSotro.resourceBytes },
        }
      : r,
  );
  assert.ok(
    evaluate(leaked, withSotro).errors.some((e) => e.startsWith("/en/ ")),
  );
});

test("negative proof: an override cannot relax timing, lacks no reason, and names a known route", () => {
  const base = { ...budget, routeOverrides: {} };
  const withO = (o) => ({ ...base, routeOverrides: o });
  assert.equal(
    validateOverrides(
      withO({
        [SOTRO]: {
          timing: { "total-blocking-time": 900 },
          reason: "x".repeat(50),
          evidence: "e",
        },
      }),
    ).length,
    1,
  );
  assert.equal(
    validateOverrides(
      withO({ [SOTRO]: { resourceBytes: { image: 1 }, evidence: "e" } }),
    ).length,
    1,
  );
  assert.equal(
    validateOverrides(
      withO({
        "/xx/": {
          resourceBytes: { image: 1 },
          reason: "x".repeat(50),
          evidence: "e",
        },
      }),
    ).length,
    1,
  );
});

// Render-blocking guard (audit D-01). Lighthouse 13 has no
// `render-blocking-resources`; the old zero-count read it and was vacuous.
const fixture = JSON.parse(
  read("tests/architecture/fixtures/lighthouse-13.4.1-en-trimmed.lhr.json"),
);
const fixtureBudget = { ...budget, routes: ["/en/"] };
const fixtureRuns = (lhr) => [summarize(lhr), summarize(lhr), summarize(lhr)];
const withItems = (extra) => {
  const lhr = structuredClone(fixture);
  lhr.audits["render-blocking-insight"].details.items.push(...extra);
  return lhr;
};

test("a real Lighthouse 13 report passes through summarize() and evaluate()", () => {
  assert.equal(fixture.lighthouseVersion, "13.4.1");
  assert.equal(fixture.audits["render-blocking-resources"], undefined);
  const summary = summarize(fixture);
  assert.equal(summary.route, "/en/");
  assert.equal(summary.renderBlocking.length, 5, "reads the insight audit");
  assert.deepEqual(evaluate(fixtureRuns(fixture), fixtureBudget).errors, []);
});

test("legacy render-blocking-resources is still read as a fallback", () => {
  const lhr = structuredClone(fixture);
  lhr.audits["render-blocking-resources"] =
    lhr.audits["render-blocking-insight"];
  delete lhr.audits["render-blocking-insight"];
  assert.equal(summarize(lhr).renderBlocking.length, 5);
});

test("negative proof: an extra render-blocking script fails", () => {
  const lhr = withItems([
    { url: "http://127.0.0.1:3000/_astro/analytics.abc123.js" },
  ]);
  const { errors } = evaluate(fixtureRuns(lhr), fixtureBudget);
  assert.ok(errors.some((e) => e.includes("renderBlocking.scripts")));
  // A look-alike name must not satisfy the theme-init allowance.
  const spoof = withItems([
    { url: "http://127.0.0.1:3000/_astro/not-theme-init.js" },
  ]);
  assert.ok(
    evaluate(fixtureRuns(spoof), fixtureBudget).errors.some((e) =>
      e.includes("renderBlocking.scripts"),
    ),
  );
});

test("negative proof: a report missing both audits fails closed", () => {
  const lhr = structuredClone(fixture);
  delete lhr.audits["render-blocking-insight"];
  assert.equal(summarize(lhr).renderBlocking, null);
  const { errors } = evaluate(fixtureRuns(lhr), fixtureBudget);
  assert.ok(errors.some((e) => e.includes("missing render-blocking audit")));
  // One bad run among good ones also fails (not hidden by the median).
  const mixed = [summarize(fixture), summarize(fixture), summarize(lhr)];
  assert.ok(
    evaluate(mixed, fixtureBudget).errors.some((e) =>
      e.includes("missing render-blocking audit"),
    ),
  );
});

test("negative proof: a stylesheet count above the ceiling fails", () => {
  assert.equal(budget.renderBlocking.stylesheets, 4);
  const lhr = withItems([{ url: "http://127.0.0.1:3000/_astro/Extra.x1.css" }]);
  const { errors } = evaluate(fixtureRuns(lhr), fixtureBudget);
  assert.ok(
    errors.some((e) => e.includes("renderBlocking.stylesheets: 5 > 4")),
  );
});
