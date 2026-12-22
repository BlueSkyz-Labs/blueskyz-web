const VOID = new Set([
  "br",
  "hr",
  "img",
  "input",
  "meta",
  "link",
  "area",
  "base",
  "col",
  "embed",
  "param",
  "source",
  "track",
  "wbr",
]);

const DROP = new Set([
  "script",
  "style",
  "svg",
  "noscript",
  "template",
  "nav",
  "footer",
  "form",
  "button",
  "picture",
  "img",
  "video",
  "audio",
  "iframe",
  "select",
  "textarea",
  "input",
]);

const INLINE = new Set([
  "strong",
  "b",
  "em",
  "i",
  "code",
  "a",
  "span",
  "small",
  "mark",
  "sub",
  "sup",
  "u",
  "s",
  "del",
  "ins",
  "label",
  "time",
  "abbr",
  "cite",
  "q",
]);

const BLOCK_BREAK = new Set([
  "div",
  "section",
  "article",
  "header",
  "figure",
  "figcaption",
  "details",
  "summary",
  "aside",
  "address",
  "center",
  "main",
]);

const HEADINGS = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

function decodeEntities(s) {
  const named = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
  return String(s).replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (full, code) => {
    if (code[0] === "#") {
      const isHex = code[1] === "x" || code[1] === "X";
      const n = isHex
        ? parseInt(code.slice(2), 16)
        : parseInt(code.slice(1), 10);
      if (!Number.isFinite(n)) return full;
      try {
        return String.fromCodePoint(n);
      } catch {
        return full;
      }
    }
    const key = code.toLowerCase();
    return Object.prototype.hasOwnProperty.call(named, key) ? named[key] : full;
  });
}

function readAttr(tag, name) {
  const quoted = tag.match(
    new RegExp("\\b" + name + "\\s*=\\s*([\"'])(.*?)\\1", "i"),
  );
  if (quoted) return quoted[2];
  const bare = tag.match(new RegExp("\\b" + name + "\\s*=\\s*([^\\s>]+)", "i"));
  return bare ? bare[1] : null;
}

function resolveUrl(url, origin) {
  const u = String(url ?? "").trim();
  if (!u) return u;
  if (/^[a-z][a-z0-9+.-]*:/i.test(u)) return u;
  if (u.startsWith("//")) {
    const proto = (String(origin ?? "").match(/^([a-z][a-z0-9+.-]*):/i) || [
      ,
      "https:",
    ])[1];
    return proto + "//" + u.slice(2);
  }
  if (!origin) return u;
  const base = String(origin).replace(/\/+$/, "");
  if (u.startsWith("/")) return base + u;
  return base + "/" + u.replace(/^\.\//, "");
}

function readMeta(html, origin) {
  let lang = null;
  let title = null;
  let description = null;
  let canonical = null;
  let robots = null;

  const htmlTag = html.match(/<html\b[^>]*>/i);
  if (htmlTag) lang = readAttr(htmlTag[0], "lang");

  const titleTag = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i);
  if (titleTag) title = titleTag[1];

  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = m[0];
    const name = (readAttr(tag, "name") || "").toLowerCase();
    if (name === "description" && description == null)
      description = readAttr(tag, "content");
    if (name === "robots" && robots == null) robots = readAttr(tag, "content");
  }

  for (const m of html.matchAll(/<link\b[^>]*>/gi)) {
    const tag = m[0];
    const rel = (readAttr(tag, "rel") || "").toLowerCase();
    if (rel.split(/\s+/).includes("canonical") && canonical == null)
      canonical = readAttr(tag, "href");
  }

  const dec = (v) =>
    v == null ? null : decodeEntities(v).replace(/\s+/g, " ").trim();

  return {
    title: dec(title),
    description: dec(description),
    canonical: canonical ? resolveUrl(dec(canonical), origin) : null,
    lang: dec(lang),
    robots: dec(robots),
  };
}

/**
 * Chuyển HTML đã build của Astro sang Markdown. Thuần hàm, không đọc/ghi file.
 * Chỉ nội dung bên trong <main> được chuyển; entity được giải mã sau khi bỏ thẻ.
 */
export function htmlToMarkdown(html, { origin = "" } = {}) {
  const rawHtml = String(html ?? "");
  const meta = readMeta(rawHtml, origin);
  const main = rawHtml.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i);

  if (!main) return { markdown: "", ...meta };

  // Adjacent inline elements carry their gap in CSS; keep it in the text.
  const source = main[1]
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/(<\/(?:span|a)>)(?=<(?:span|a)\b)/g, "$1 ");
  const frames = [{ kind: "root", text: "" }];
  const out = [];
  const listStack = [];
  let quoteDepth = 0;
  let pendingDt = "";

  const prefix = () => (quoteDepth > 0 ? "> ".repeat(quoteDepth) : "");
  const emit = (s) => {
    if (s) frames[frames.length - 1].text += s;
  };
  const inPre = () => frames.some((f) => f.kind === "pre");

  function emitText(raw) {
    let s = decodeEntities(raw);
    if (!inPre()) s = s.replace(/[\t\r\n\f ]+/g, " ");
    emit(s);
  }

  function closeOne() {
    if (frames.length <= 1) return null;
    const f = frames.pop();
    let s = f.text;

    if (f.kind === "strong" || f.kind === "b") {
      if (s) s = `**${s}**`;
    } else if (f.kind === "em" || f.kind === "i") {
      if (s) s = `*${s}*`;
    } else if (f.kind === "code") {
      if (s) s = inPre() ? s : `\`${s}\``;
    } else if (f.kind === "a") {
      const url = f.url || "";
      if (s && url && !/^(mailto:|tel:|javascript:|#)/i.test(url.trim())) {
        s = `[${s}](${resolveUrl(url, origin)})`;
      }
    } else {
      s = s.trim();
    }

    emit(s);
    return f;
  }

  function closeInlineOnly() {
    while (frames.length > 1 && INLINE.has(frames[frames.length - 1].kind))
      closeOne();
  }

  function closeFrame(kind) {
    let idx = -1;
    for (let i = frames.length - 1; i >= 0; i--) {
      if (frames[i].kind === kind) {
        idx = i;
        break;
      }
    }
    if (idx < 0) return null;
    while (frames.length - 1 > idx) closeOne();
    const f = frames[idx];
    frames.length = idx;
    return f;
  }

  function blank() {
    if (out.length && out[out.length - 1] !== "") out.push("");
  }

  function line(s) {
    const t = String(s).replace(/[ \t]+$/g, "");
    if (t) out.push(prefix() + t);
  }

  function block(s) {
    const t = String(s).replace(/\r\n?/g, "\n").trim();
    if (!t) return;
    blank();
    for (const part of t.split("\n"))
      out.push(prefix() + part.replace(/[ \t]+$/g, ""));
  }

  function flush() {
    closeInlineOnly();
    const t = frames[0].text;
    frames[0].text = "";
    if (t.trim()) block(t.trim());
  }

  function closeLi() {
    const f = closeFrame("li");
    if (!f) return;
    const t = f.text.trim();
    if (t) line("  ".repeat(f.indent) + f.marker + t);
  }

  function closeCell() {
    const f = closeFrame("cell");
    if (!f) return;
    let tr = null;
    for (const fr of frames) if (fr.kind === "tr") tr = fr;
    if (tr) tr.cells.push(f.text.trim());
  }

  const tokens = source.match(/<\/?[a-zA-Z][^>]*>|[^<]+/g) || [];
  let skipName = null;
  let skipDepth = 0;

  for (const token of tokens) {
    if (skipName) {
      const tm = token.match(/^<\/?([a-zA-Z][a-zA-Z0-9-]*)/);
      if (tm && tm[1].toLowerCase() === skipName) {
        if (/^<\//.test(token)) {
          skipDepth--;
          if (skipDepth <= 0) {
            skipName = null;
            skipDepth = 0;
          }
        } else if (!VOID.has(skipName)) {
          skipDepth++;
        }
      }
      continue;
    }

    if (token[0] !== "<") {
      emitText(token);
      continue;
    }

    const tm = token.match(/^<\/?([a-zA-Z][a-zA-Z0-9-]*)/);
    if (!tm) {
      emitText(token.replace(/[<>]/g, ""));
      continue;
    }

    const name = tm[1].toLowerCase();
    const closing = /^<\//.test(token);
    const attrs = token.slice(tm[0].length);

    if (!closing) {
      const hidden =
        /(?:^|\s)hidden(?=\s|=|\/?>|$)/i.test(attrs) ||
        /\baria-hidden\s*=\s*["']?true["']?/i.test(attrs) ||
        /\bdata-try-ledger\b/i.test(attrs);

      if (DROP.has(name) || hidden) {
        emit(" ");
        if (VOID.has(name)) continue;
        skipName = name;
        skipDepth = 1;
        continue;
      }
    }

    if (VOID.has(name)) {
      if (!closing && name === "br") emit("\n");
      continue;
    }

    if (closing) {
      if (HEADINGS.has(name)) {
        const f = closeFrame("h");
        if (f && f.text.trim())
          block("#".repeat(f.level) + " " + f.text.trim());
      } else if (name === "p") {
        const f = closeFrame("p");
        if (f && f.text.trim()) block(f.text.trim());
      } else if (name === "li") {
        closeLi();
      } else if (name === "ul" || name === "ol") {
        closeLi();
        listStack.pop();
      } else if (name === "blockquote") {
        flush();
        if (quoteDepth > 0) quoteDepth--;
      } else if (name === "pre") {
        const f = closeFrame("pre");
        if (f) {
          const code = f.text
            .replace(/\r\n?/g, "\n")
            .replace(/\n{3,}/g, "\n\n")
            .trimEnd();
          block("```\n" + code + "\n```");
        }
      } else if (name === "tr") {
        closeCell();
        const f = closeFrame("tr");
        if (f && f.cells.length) line(f.cells.join(" | "));
      } else if (name === "td" || name === "th") {
        closeCell();
      } else if (name === "dt") {
        const f = closeFrame("dt");
        if (f) pendingDt = f.text.trim();
      } else if (name === "dd") {
        const f = closeFrame("dd");
        if (f) {
          const t = f.text.trim();
          if (t) line(pendingDt ? `- **${pendingDt}**: ${t}` : `- ${t}`);
          pendingDt = "";
        }
      } else if (name === "a" || INLINE.has(name)) {
        closeOne();
      } else if (BLOCK_BREAK.has(name)) {
        flush();
      } else if (!closeFrame(name)) {
        closeOne();
      }
      continue;
    }

    if (HEADINGS.has(name)) {
      flush();
      frames.push({ kind: "h", level: Number(name[1]), text: "" });
    } else if (name === "p") {
      flush();
      frames.push({ kind: "p", text: "" });
    } else if (name === "ul" || name === "ol") {
      closeLi();
      flush();
      if (listStack.length === 0) blank();
      listStack.push({ type: name, n: 0 });
    } else if (name === "li") {
      closeLi();
      const cur = listStack[listStack.length - 1];
      const marker = cur && cur.type === "ol" ? `${++cur.n}. ` : "- ";
      frames.push({
        kind: "li",
        indent: Math.max(0, listStack.length - 1),
        marker,
        text: "",
      });
    } else if (name === "blockquote") {
      flush();
      quoteDepth++;
    } else if (name === "pre") {
      flush();
      frames.push({ kind: "pre", text: "" });
    } else if (name === "code") {
      frames.push({ kind: "code", text: "" });
    } else if (name === "a") {
      frames.push({ kind: "a", url: readAttr(token, "href") || "", text: "" });
    } else if (
      name === "strong" ||
      name === "b" ||
      name === "em" ||
      name === "i"
    ) {
      frames.push({ kind: name, text: "" });
    } else if (name === "table") {
      flush();
      blank();
    } else if (name === "tr") {
      flush();
      frames.push({ kind: "tr", cells: [] });
    } else if (name === "td" || name === "th") {
      frames.push({ kind: "cell", text: "" });
    } else if (name === "dl") {
      flush();
      blank();
    } else if (name === "dt") {
      flush();
      frames.push({ kind: "dt", text: "" });
    } else if (name === "dd") {
      frames.push({ kind: "dd", text: "" });
    } else if (BLOCK_BREAK.has(name)) {
      flush();
    } else if (INLINE.has(name)) {
      frames.push({ kind: name, text: "" });
    }
  }

  while (frames.length > 1) closeOne();
  if (frames[0].text.trim()) block(frames[0].text.trim());

  const markdown = out
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^\n+|\n+$/g, "")
    .split("\n")
    .map((l) => l.replace(/[ \t]+$/g, ""))
    .join("\n");

  // Inline badges (a lifecycle label next to a link) must not glue to it.
  const spaced = markdown.replace(/(\]\([^)\s]+\))(?=[\p{L}\p{N}])/gu, "$1 ");
  // A skipped element may leave a space before punctuation.
  const tidy = spaced.replace(/(?<=\S) +(?=[,.;:!?](?:\s|$))/gm, "");
  return { markdown: tidy, ...meta };
}
