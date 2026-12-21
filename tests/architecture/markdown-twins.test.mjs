import test from "node:test";
import assert from "node:assert/strict";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { htmlToMarkdown } from "../../src/lib/html-to-markdown.mjs";
import { buildMarkdownTwins } from "../../src/integrations/markdown-twins.mjs";

const ORIGIN = "https://blueskyzlabs.com";

const SAMPLE_HTML = `<html lang="en"><head><title>T | X</title><meta name="description" content="D &amp; E"><link rel="canonical" href="https://blueskyzlabs.com/en/a/"></head><body><nav>NAVTEXT</nav><main><h1>Hi</h1><p>Tom &amp; Jerry <a href="/en/b/">link</a><script>EVILSCRIPT</script></p><ul><li>one</li></ul><div aria-hidden="true">HIDDENTEXT</div></main><footer>FOOTTEXT</footer></body></html>`;

function markdownFrom(result) {
  if (typeof result === "string") return result;
  return (
    result?.markdown ?? result?.content ?? result?.body ?? result?.output ?? ""
  );
}

function getField(result, paths) {
  for (const path of paths) {
    let value = result;
    for (const part of path.split(".")) value = value?.[part];
    if (value !== undefined) return value;
  }
  return undefined;
}

function normalizePaths(built, root) {
  let list = [];
  if (Array.isArray(built)) list = built;
  else if (built instanceof Set) list = [...built];
  else if (Array.isArray(built?.files)) list = built.files;
  else if (Array.isArray(built?.paths)) list = built.paths;
  else if (Array.isArray(built?.written)) list = built.written;
  else if (Array.isArray(built?.writtenFiles)) list = built.writtenFiles;

  const normalizedRoot = root.replace(/\\/g, "/");

  return list.map((item) => {
    let path =
      typeof item === "string"
        ? item
        : (item?.path ??
          item?.file ??
          item?.relativePath ??
          item?.outputPath ??
          item?.output ??
          "");

    path = String(path).replace(/\\/g, "/");
    if (path.startsWith(`${normalizedRoot}/`)) {
      path = path.slice(normalizedRoot.length + 1);
    }
    return path.replace(/^\.?\//, "");
  });
}

function readHeaderBlock(headersText, selector) {
  const lines = headersText.split(/\r?\n/);
  const index = lines.findIndex((line) => line.trim() === selector);
  assert.notEqual(index, -1, `Không tìm thấy khối header cho "${selector}"`);

  const block = [];
  for (let i = index + 1; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.trim() === "") break;
    if (!/^\s+/.test(line)) break;
    block.push(line.trim());
  }
  return block;
}

function walkIndexMarkdown(dir) {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const fullPath = join(dir, entry.name);
    if (entry.isDirectory()) {
      found.push(...walkIndexMarkdown(fullPath));
    } else if (entry.isFile() && entry.name === "index.md") {
      found.push(fullPath);
    }
  }
  return found;
}

test("htmlToMarkdown converts HTML and strips non-content nodes", () => {
  const result = htmlToMarkdown(SAMPLE_HTML, { origin: ORIGIN });
  const markdown = markdownFrom(result);

  assert.equal(typeof markdown, "string");
  assert.ok(markdown.includes("# Hi"));
  assert.ok(markdown.includes("Tom & Jerry"));
  assert.ok(markdown.includes("[link](https://blueskyzlabs.com/en/b/)"));
  assert.ok(markdown.includes("- one"));

  for (const forbidden of ["NAVTEXT", "EVILSCRIPT", "HIDDENTEXT", "FOOTTEXT"]) {
    assert.ok(!markdown.includes(forbidden), `Không được chứa "${forbidden}"`);
  }

  assert.equal(
    getField(result, [
      "description",
      "meta.description",
      "metadata.description",
      "frontmatter.description",
      "metaDescription",
      "data.description",
      "data.metadata.description",
    ]),
    "D & E",
  );

  assert.equal(
    getField(result, [
      "canonical",
      "meta.canonical",
      "metadata.canonical",
      "frontmatter.canonical",
      "canonicalUrl",
      "canonicalURL",
      "data.canonical",
      "data.metadata.canonical",
    ]),
    "https://blueskyzlabs.com/en/a/",
  );
});

test("buildMarkdownTwins emits only eligible language pages", async () => {
  const root = mkdtempSync(join(tmpdir(), "markdown-twins-"));

  try {
    const writePage = (relativePath, html) => {
      const parts = relativePath.split("/");
      const filePath = join(root, ...parts);
      mkdirSync(join(root, ...parts.slice(0, -1)), { recursive: true });
      writeFileSync(filePath, html, "utf8");
    };

    writePage("en/a/index.html", SAMPLE_HTML);

    writePage(
      "en/priv/index.html",
      `<html lang="en"><head><title>Private</title><meta name="robots" content="noindex"></head><body><main><h1>Private</h1></main></body></html>`,
    );

    writePage(
      "en/404/index.html",
      `<html lang="en"><head><title>Not found</title></head><body><main><h1>404</h1></main></body></html>`,
    );

    writePage(
      "other/index.html",
      `<html lang="en"><head><title>Other</title></head><body><main><h1>Other</h1></main></body></html>`,
    );

    const built = await buildMarkdownTwins(root, ORIGIN);
    const paths = normalizePaths(built, root).sort();

    assert.deepEqual(paths, ["en/a/index.md"]);

    const markdown = readFileSync(join(root, "en/a/index.md"), "utf8");
    assert.ok(markdown.startsWith("---\ntitle:"));
    assert.match(markdown, /^source: "html-twin"$/m);

    assert.equal(existsSync(join(root, "en/priv/index.md")), false);
    assert.equal(existsSync(join(root, "en/404/index.md")), false);
    assert.equal(existsSync(join(root, "other/index.md")), false);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("public/_headers sets markdown twins headers consistently with CONTENT_SIGNAL", () => {
  const headers = readFileSync(
    new URL("../../public/_headers", import.meta.url),
    "utf8",
  );
  const robotsSource = readFileSync(
    new URL("../../src/pages/robots.txt.ts", import.meta.url),
    "utf8",
  );

  const match = robotsSource.match(
    /CONTENT_SIGNAL = "Content-Signal: ([^"]+)"/,
  );
  assert.ok(
    match,
    "Không tìm thấy CONTENT_SIGNAL trong src/pages/robots.txt.ts",
  );

  const block = readHeaderBlock(headers, "/*.md");
  const expected = [
    "Content-Type: text/markdown; charset=utf-8",
    "X-Robots-Tag: noindex",
    `Content-Signal: ${match[1]}`,
  ];

  assert.equal(block.length, 3);
  assert.deepEqual(block.slice().sort(), expected.slice().sort());
});

test("robots files do not disallow markdown twins", () => {
  const sources = [
    [
      "src/pages/robots.txt.ts",
      readFileSync(
        new URL("../../src/pages/robots.txt.ts", import.meta.url),
        "utf8",
      ),
    ],
  ];

  const publicRobotsUrl = new URL("../../public/robots.txt", import.meta.url);
  if (existsSync(publicRobotsUrl)) {
    sources.push(["public/robots.txt", readFileSync(publicRobotsUrl, "utf8")]);
  }

  for (const [name, source] of sources) {
    assert.ok(
      !source.includes("Disallow: /*.md"),
      `${name} không được Disallow: /*.md`,
    );
    assert.ok(
      !source.includes("Disallow: /*.md$"),
      `${name} không được Disallow: /*.md$`,
    );
  }
});

test("llms.txt mentions index.md and astro.config.mjs registers markdownTwins()", () => {
  const llms = readFileSync(
    new URL("../../public/llms.txt", import.meta.url),
    "utf8",
  );
  const astroConfig = readFileSync(
    new URL("../../astro.config.mjs", import.meta.url),
    "utf8",
  );

  assert.ok(llms.includes("index.md"));
  assert.match(astroConfig, /markdownTwins\s*\(\s*\)/);
});

test("dist markdown twins stay in sync with emitted HTML", (t) => {
  const aboutHtmlUrl = new URL(
    "../../dist/en/about/index.html",
    import.meta.url,
  );
  if (!existsSync(aboutHtmlUrl)) {
    t.skip("dist/en/about/index.html chưa được build");
    return;
  }

  const distRoot = fileURLToPath(new URL("../../dist", import.meta.url));

  for (const markdownPath of walkIndexMarkdown(distRoot)) {
    const htmlPath = join(dirname(markdownPath), "index.html");

    assert.ok(
      existsSync(htmlPath),
      `Thiếu HTML cùng thư mục với ${markdownPath}`,
    );

    const markdown = readFileSync(markdownPath, "utf8");
    const html = readFileSync(htmlPath, "utf8");

    for (const numericRun of markdown.match(/\d{4,}/g) ?? []) {
      assert.ok(
        html.includes(numericRun),
        `Chuỗi số "${numericRun}" trong ${markdownPath} không có trong ${htmlPath}`,
      );
    }

    // Lifecycle labels in every language must survive into the twin.
    for (const [, label] of html.matchAll(
      /data-product-status="[^"]*"[^>]*>([^<]+)</g,
    )) {
      assert.ok(
        markdown.includes(label.trim()),
        `${markdownPath} thiếu nhãn "${label.trim()}"`,
      );
    }
    // The interactive sample ledger's figures are not facts about anyone.
    assert.ok(!markdown.includes("Still to collect"), markdownPath);

    assert.ok(
      !markdown.includes("Sổ Trọ"),
      `${markdownPath} không được chứa "Sổ Trọ"`,
    );
    assert.ok(
      !markdown.includes("<script"),
      `${markdownPath} không được chứa "<script"`,
    );
  }
});

test("every locale has its full set of twins, linked from the page", (t) => {
  const home = "dist/en/about/index.html";
  if (!existsSync(home)) return t.skip("no build");
  if (/name="robots" content="noindex/.test(readFileSync(home, "utf8")))
    return t.skip("non-production build");
  assert.match(
    readFileSync(home, "utf8"),
    /type="text\/markdown" href="\/en\/about\/index\.md"/,
  );
  for (const lang of ["en", "vi", "zh", "zh-hant"]) {
    for (const page of [
      "",
      "about/",
      "products/",
      "products/yenlume/",
      "privacy/",
      "support/",
    ]) {
      assert.ok(existsSync(`dist/${lang}/${page}index.md`), `${lang}/${page}`);
    }
  }
});
