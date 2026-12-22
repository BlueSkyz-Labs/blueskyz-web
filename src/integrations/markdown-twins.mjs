import fs, { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { htmlToMarkdown } from "../lib/html-to-markdown.mjs";

export const TWIN_LANGS = ["en", "vi", "zh", "zh-hant"];

const yamlString = (value) =>
  '"' +
  String(value ?? "")
    .replace(/\\/g, "\\\\")
    .replace(/"/g, '\\"')
    .replace(/\r?\n/g, "\\n") +
  '"';

/**
 * Sinh bản MD từ CHÍNH HTML đã build (một nguồn với trang web).
 * File .md được tạo tự động cạnh index.html, không viết tay.
 */
export function buildMarkdownTwins(root, origin = "https://blueskyzlabs.com") {
  const written = [];
  const base = path.resolve(root);

  let hidden = 0;

  function walk(dir) {
    let entries;
    try {
      entries = fs.readdirSync(dir, { withFileTypes: true });
    } catch {
      return;
    }

    entries.sort((a, b) => a.name.localeCompare(b.name));

    for (const entry of entries) {
      const full = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        if (entry.name === "node_modules" || entry.name.startsWith("."))
          continue;
        walk(full);
        continue;
      }

      if (!entry.isFile() || entry.name !== "index.html") continue;

      const relHtml = path.relative(base, full).split(path.sep).join("/");
      const segments = relHtml.split("/");
      if (segments.length < 2) continue;

      const lang = segments[0];
      if (lang === "404" || !TWIN_LANGS.includes(lang)) continue;

      let html;
      try {
        html = fs.readFileSync(full, "utf8");
      } catch {
        continue;
      }

      if (!/<main\b/i.test(html)) continue;

      const page = htmlToMarkdown(html, { origin });
      if ((page.robots || "").toLowerCase().includes("noindex")) {
        hidden += 1;
        continue;
      }
      if (!page.canonical) continue;

      const mdPath = path.join(dir, "index.md");
      const content = [
        "---",
        `title: ${yamlString(page.title)}`,
        `description: ${yamlString(page.description)}`,
        `canonical: ${yamlString(page.canonical)}`,
        `lang: ${yamlString(page.lang || lang)}`,
        'source: "html-twin"',
        "---",
        "",
        page.markdown,
        "",
      ].join("\n");

      fs.writeFileSync(mdPath, content, "utf8");
      written.push(path.relative(base, mdPath).split(path.sep).join("/"));
    }
  }

  walk(base);
  written.sort();

  // A preview or local build marks every page noindex: no twins, no error.
  if (written.length === 0 && hidden === 0) {
    throw new Error(
      "[markdown-twins] Không có trang hợp lệ nào để sinh file .md.",
    );
  }

  return written;
}

/**
 * Integration Astro: bản MD ăn theo HTML build, không bảo trì tay.
 */
export default function markdownTwins() {
  return {
    name: "markdown-twins",
    hooks: {
      "astro:build:done": ({ dir }) => {
        const root = fileURLToPath(dir);
        const files = buildMarkdownTwins(
          root,
          process.env.PUBLIC_SITE_URL?.trim() || "https://blueskyzlabs.com",
        );
        // Each page names its Markdown twin in <head>. Not in _headers:
        // Workers Assets caps that file at 100 rules.
        for (const file of files) {
          const htmlPath = root + file.replace(/index\.md$/, "index.html");
          const href = "/" + file;
          const link = `<link rel="alternate" type="text/markdown" href="${href}">`;
          const html = readFileSync(htmlPath, "utf8");
          writeFileSync(htmlPath, html.replace("</head>", `${link}</head>`));
        }
      },
    },
  };
}
