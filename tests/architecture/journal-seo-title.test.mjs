/** Journal <title> budget: search results cut long titles, the H1 does not. */
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import test from "node:test";

const MAX = 70; // whole <title>, brand suffix included
const SUFFIX = " | BlueSkyz Labs";
const DIR = "src/content/journal";

const field = (source, name) =>
  source.match(new RegExp(`^${name}: "(.*)"$`, "m"))?.[1];
const pageTitle = (source) =>
  `${field(source, "seoTitle") ?? field(source, "title")}${SUFFIX}`;
const overBudget = (source) => [...pageTitle(source)].length > MAX;

test("every journal page title fits the search budget", () => {
  const posts = readdirSync(DIR).filter((name) => name.endsWith(".md"));
  assert.ok(posts.length > 0);
  for (const name of posts) {
    const source = readFileSync(`${DIR}/${name}`, "utf8");
    assert.ok(field(source, "title"), name);
    assert.equal(overBudget(source), false, `${name}: ${pageTitle(source)}`);
  }
});

test("the short title feeds <title>; the full title stays the headline", () => {
  for (const lang of ["en", "vi"]) {
    const page = readFileSync(`src/pages/${lang}/journal/[slug].astro`, "utf8");
    assert.match(
      page,
      /<BaseLayout\s+title=\{post\.seoTitle \?\? post\.title\}/,
    );
  }
  const post = readFileSync("src/components/journal/JournalPost.astro", "utf8");
  assert.doesNotMatch(post, /seoTitle/);
});

test("negative proof: a long title without a short one is rejected", () => {
  const long = `title: "${"x".repeat(80)}"`;
  assert.equal(overBudget(long), true);
  assert.equal(overBudget(`${long}\nseoTitle: "short"`), false);
});
