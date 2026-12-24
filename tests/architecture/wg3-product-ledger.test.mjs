import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

/**
 * Wave G3-A guard: product surfaces speak the quiet-authority grammar.
 *
 * G-04  `.profile-does__tile` is a hairline row (no radius, shadow or raised
 *       background) with an aria-hidden derived index, in all four locales.
 * G-05  `.story__inspect` / `.showcase__inspect` take their voice from one
 *       shared `:where()` rule on C4 tokens; the component rules keep layout
 *       only (colour, size, weight, underline live in the shared rule).
 * G-06  One product card on every surface (Owner 2026-12-22): home, products
 *       index and About all mount `ProductTile`; no surface draws its own card
 *       and the retired ledger/row/list variants stay gone.
 *
 * Source-level scan of declaration blocks; not a computed-style proof (the
 * e2e spec wg3-product-ledger.spec.ts covers rendered values).
 */
const ROOT = new URL("../../", import.meta.url).pathname;
const read = (rel) => readFileSync(`${ROOT}${rel}`, "utf8");
const LANGS = ["en", "vi", "zh", "zh-hant"];
const BOX = /border-radius|box-shadow|background|--surface-raised|--specular/;

/** Declaration bodies of every rule whose selector list matches `selector`. */
export function ruleBodies(css, selector) {
  const bodies = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(re)) {
    const selectors = m[1].split(",").map((s) => s.trim());
    if (selectors.some((s) => selector.test(s))) bodies.push(m[2]);
  }
  return bodies;
}

export function tileProblems(label, source) {
  const out = [];
  const bodies = ruleBodies(source, /^\.profile-does__tile$/);
  if (bodies.length === 0) out.push(`${label}: no .profile-does__tile rule`);
  for (const body of bodies) {
    if (BOX.test(body)) out.push(`${label}: tile carries a box style`);
  }
  const joined = bodies.join("\n");
  if (!/border-top:\s*1px solid var\(--c4-hairline\)/.test(joined))
    out.push(`${label}: tile lacks the C4 hairline top rule`);
  if (/border:\s|border-(left|right|bottom):/.test(joined))
    out.push(`${label}: tile carries a full or side border`);
  // EX-07 (wave E): no numerals in the list; story chapters carry "01 / 05".
  if (/profile-does__index/.test(source))
    out.push(`${label}: list carries a profile-does__index numeral`);
  if (/padStart\(\s*2\s*,\s*["']0["']\s*\)/.test(source))
    out.push(`${label}: list derives a two-digit numeral`);
  if (/<li class="profile-does__tile">\s*(?:<[^>]+>\s*)*0\d\b/.test(source))
    out.push(`${label}: a tile starts with a 0N numeral`);
  return out;
}

const FEATURE_LIST = /profile-does|data-what-it-does/;

/**
 * EX-07, CSS channel: a numeral can also be generated, not just authored.
 * Scans every `<style>` block of a page (or a plain stylesheet) for counter
 * properties and numeric / counter() `content` inside rules whose selector
 * mentions the feature list.
 */
export function generatedNumeralProblems(label, source) {
  const css = [...source.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)]
    .map((m) => m[1])
    .join("\n");
  const scanned = css || source;
  const out = [];
  for (const body of ruleBodies(scanned, FEATURE_LIST)) {
    if (/counter-(increment|reset|set)\s*:/.test(body))
      out.push(`${label}: feature list rule uses a CSS counter property`);
    if (/content\s*:\s*["'][^"']*\d/.test(body))
      out.push(`${label}: feature list rule generates numeric content`);
    if (/content\s*:[^;]*counters?\(/.test(body))
      out.push(`${label}: feature list rule generates content from counter()`);
  }
  return out;
}

const INSPECT = /^\.(story|showcase)__inspect$/;

export function inspectProblems(css, story, showcase) {
  const out = [];
  const shared = css.match(
    /:where\(\.story__inspect,\s*\.showcase__inspect\)\s*\{([^{}]*)\}/,
  );
  if (!shared) return ["c4: shared :where() inspect rule missing"];
  const body = shared[1];
  if (!/font-size:\s*var\(--c4-type-meta\)/.test(body))
    out.push("c4: inspect size is not --c4-type-meta");
  if (!/color:\s*var\(--text-secondary\)/.test(body))
    out.push("c4: inspect colour is not --text-secondary");
  if (!/font-weight:\s*500/.test(body)) out.push("c4: inspect weight not 500");
  if (/--action-primary|--brand-cobalt/.test(body))
    out.push("c4: inspect rule uses a cobalt token");
  for (const [label, source] of [
    ["FeatureStory", story],
    ["ProductShowcase", showcase],
  ]) {
    for (const rule of ruleBodies(source, INSPECT)) {
      if (
        /(^|[\s;])(color|font-size|font-weight|text-decoration)\s*:/.test(rule)
      )
        out.push(`${label}: component rule re-declares the inspect voice`);
      if (!/min-height:\s*2\.75rem/.test(rule))
        out.push(`${label}: inspect lost its 2.75rem tap target`);
    }
  }
  return out;
}

const RETIRED_CARDS =
  /product-card--ledger|variant="ledger"|class="product-row\b|class="about-product\b/;

/** `surfaces` maps a label to the source of a page or section listing products. */
export function cardProblems(tile, surfaces) {
  const out = [];
  const css = tile.match(/<style>([\s\S]*)<\/style>/)?.[1] ?? "";
  const shell = ruleBodies(css, /^\.product-tile$/).join("\n");
  if (!/border:\s*1px solid var\(--border-subtle\)/.test(shell))
    out.push("ProductTile: no --border-subtle edge");
  if (!/border-radius:\s*var\(--radius-media\)/.test(shell))
    out.push("ProductTile: radius is not the media token");
  if (!/background:\s*var\(--surface-raised\)/.test(shell))
    out.push("ProductTile: not on the raised surface");
  for (const part of [
    /data-product-thumb=/,
    /data-product-name/,
    /data-product-status=\{data\.publicLabel\}/,
    /class="product-tile__line"/,
  ])
    if (!part.test(tile)) out.push(`ProductTile: missing ${part}`);
  if ((tile.match(/data-product-cta=/g) ?? []).length !== 1)
    out.push("ProductTile: must render exactly one button");
  for (const [label, source] of Object.entries(surfaces)) {
    if (!/<ProductTile\s+product=\{product\}/.test(source))
      out.push(`${label}: does not mount the shared ProductTile`);
    if (RETIRED_CARDS.test(source))
      out.push(`${label}: draws a card of its own`);
  }
  return out;
}

const sources = () => ({
  tiles: LANGS.map((l) => [l, read(`src/pages/${l}/products/[slug].astro`)]),
  css: read("src/styles/c4-quiet-authority.css"),
  story: read("src/components/product/FeatureStory.astro"),
  showcase: read("src/components/product/ProductShowcase.astro"),
  tile: read("src/components/product/ProductTile.astro"),
  surfaces: {
    home: read("src/components/product/ProductHouse.astro"),
    about: read("src/components/empty-state/AboutComposition.astro"),
    ...Object.fromEntries(
      LANGS.map((l) => [l, read(`src/pages/${l}/products/index.astro`)]),
    ),
  },
});

test("WG3-04: the feature list is a hairline list with no numerals, all locales", () => {
  for (const [lang, source] of sources().tiles) {
    assert.deepEqual(tileProblems(lang, source), []);
  }
});

test("WG3-04: no CSS counter or numeric generated content on the feature list, all locales", () => {
  const s = sources();
  for (const [lang, source] of s.tiles) {
    assert.deepEqual(generatedNumeralProblems(lang, source), []);
  }
  assert.deepEqual(generatedNumeralProblems("c4", s.css), []);
});

test("WG3-04: the four locale pages carry identical list markup and rules", () => {
  const slice = (s) =>
    s.slice(
      s.indexOf("profile-does mt-4"),
      s.indexOf("</ul>", s.indexOf("profile-does mt-4")),
    ) + s.slice(s.indexOf("  .profile-does {"), s.indexOf("</style>"));
  const [first, ...rest] = sources().tiles.map(([, s]) => slice(s));
  for (const other of rest) assert.equal(other, first);
});

test("WG3-05: inspect links share one C4 meta-voice rule", () => {
  const s = sources();
  assert.deepEqual(inspectProblems(s.css, s.story, s.showcase), []);
});

test("WG3-06: one product card on home, products index and About", () => {
  const s = sources();
  assert.deepEqual(cardProblems(s.tile, s.surfaces), []);
});

test("negative proof G-04: a tile with radius, shadow, background, lost hairline or a numeral FAILS", () => {
  const [, base] = sources().tiles[0];
  const withRule = (extra) =>
    base.replace(/(\.profile-does__tile \{[^}]*)\}/, `$1  ${extra}\n  }`);
  for (const extra of [
    "border-radius: 0.75rem;",
    "box-shadow: 0 1px 2px red;",
    "background: var(--surface-raised);",
  ]) {
    assert.ok(tileProblems("fixture", withRule(extra)).length > 0, extra);
  }
  assert.ok(
    tileProblems(
      "fixture",
      base.replace("border-top: 1px solid var(--c4-hairline);", ""),
    ).length > 0,
  );
  const withIndex = base.replace(
    '<li class="profile-does__tile">',
    '<li class="profile-does__tile"><span class="profile-does__index">01</span>',
  );
  assert.ok(tileProblems("fixture", withIndex).length > 0, "index span");
  assert.ok(
    tileProblems(
      "fixture",
      base.replace(
        '<li class="profile-does__tile">',
        '<li class="profile-does__tile">01 ',
      ),
    ).length > 0,
    "leading 0N",
  );
  assert.ok(
    tileProblems(
      "fixture",
      base.replace("{item}", '{String(1).padStart(2, "0")}{item}'),
    ).length > 0,
    "padStart",
  );
});

test("negative proof G-04 (CSS channel): generated numerals, counters or counter() content FAIL", () => {
  const s = sources();
  const inject = (source, rule) => {
    const at = source.lastIndexOf("</style>");
    return at === -1
      ? `${source}\n${rule}`
      : source.slice(0, at) + `${rule}\n` + source.slice(at);
  };
  const fixtures = [
    ['.profile-does__tile::before{content:"01"}', "numeric content"],
    [".profile-does__tile{counter-increment: tile}", "counter-increment"],
    ["[data-what-it-does]{counter-reset: tile}", "counter-reset"],
    ["[data-what-it-does]{counter-set: tile 3}", "counter-set"],
    [".profile-does__tile::after{content: counter(tile)}", "counter() content"],
    [
      '.profile-does li::before{content:"No. 7"}',
      "numeric content, descendant selector",
    ],
  ];
  for (const [lang, source] of s.tiles) {
    for (const [rule, why] of fixtures) {
      const problems = generatedNumeralProblems(lang, inject(source, rule));
      assert.ok(problems.length > 0, `${lang}: ${why}`);
      if (lang === "en")
        console.log(`FAIL(expected) ${why}: ${problems.join(" | ")}`);
    }
  }
  for (const [rule, why] of fixtures) {
    assert.ok(
      generatedNumeralProblems("c4", inject(s.css, rule)).length > 0,
      `c4: ${why}`,
    );
  }
  // Not over-eager: a non-numeric glyph is allowed.
  assert.deepEqual(
    generatedNumeralProblems(
      "ok",
      inject(s.tiles[0][1], '.profile-does__tile::before{content:"\u2014"}'),
    ),
    [],
  );
});

test("negative proof G-05: cobalt colour, lost 500 weight or a component re-declaration FAILS", () => {
  const s = sources();
  assert.ok(
    inspectProblems(
      s.css.replace(
        /(:where\(\.story__inspect, \.showcase__inspect\) \{\s*)color: var\(--text-secondary\);/,
        "$1color: var(--action-primary);",
      ),
      s.story,
      s.showcase,
    ).length > 0,
  );
  assert.ok(
    inspectProblems(
      s.css.replace("font-weight: 500;", "font-weight: 600;"),
      s.story,
      s.showcase,
    ).length > 0,
  );
  assert.ok(
    inspectProblems(
      s.css,
      s.story.replace(
        /\.story__inspect \{/,
        ".story__inspect {\n    color: var(--action-primary);",
      ),
      s.showcase,
    ).length > 0,
  );
  assert.ok(
    inspectProblems(
      s.css,
      s.story,
      s.showcase.replace(/min-height: 2\.75rem;/, ""),
    ).length > 0,
  );
});

test("negative proof G-06: a second card design, a missing part or a second button FAILS", () => {
  const s = sources();
  const tile = (from, to) => {
    const broken = s.tile.replace(from, to);
    assert.notEqual(broken, s.tile, String(from));
    return cardProblems(broken, s.surfaces);
  };
  assert.ok(tile("background: var(--surface-raised);", "").length > 0);
  assert.ok(tile("data-product-status={data.publicLabel}", "").length > 0);
  assert.ok(
    tile("<article", '<a data-product-cta="x"></a><article').length > 0,
  );
  for (const label of Object.keys(s.surfaces)) {
    const source = s.surfaces[label];
    for (const broken of [
      source.replace("<ProductTile", "<ProductCard"),
      `${source}<li class="about-product">`,
      `${source}<article class="product-row">`,
    ])
      assert.ok(
        cardProblems(s.tile, { ...s.surfaces, [label]: broken }).length > 0,
        label,
      );
  }
});

/** Owner 2026-10-25: from two columns, an odd last tile spans the row. */
export function oddRowProblems(css) {
  const block = css.match(
    /@media \(min-width: 48rem\) and \(max-width: 63\.99rem\)\s*\{\s*:global\(\.product-tiles > :last-child:nth-child\(odd\)\)\s*\{([^}]*)\}/,
  );
  return block && /grid-column:\s*1 \/ -1/.test(block[1])
    ? []
    : ["odd last tile does not span the two-column row"];
}

test("G-06: an odd last tile spans the two-column row", () => {
  assert.deepEqual(oddRowProblems(sources().tile), []);
});

test("negative proof: removing the span rule is caught", () => {
  const css = sources().tile;
  const broken = css.replace("grid-column: 1 / -1;", "grid-column: auto;");
  assert.notEqual(broken, css);
  assert.equal(oddRowProblems(broken).length, 1);
});
