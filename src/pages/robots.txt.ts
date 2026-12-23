import type { APIRoute } from "astro";
import { SITE } from "@/data/site";
import { absoluteUrl } from "@/lib/seo";
import { isNonProductionSiteUrl } from "@/lib/truth";

export const prerender = true;

// Crawler stance (2026-12-21 SEO/AEO review): the Owner decision is ai-train=no, so
// training crawlers are disallowed, and search and user-initiated agents are allowed
// so the site can appear in AI answers. One stance, no contradiction with the
// Cloudflare-managed block that precedes this file on the live zone.
// Official roles: OpenAI docs (GPTBot training, OAI-SearchBot search, ChatGPT-User user
// fetch), Anthropic help centre (ClaudeBot training, Claude-SearchBot search,
// Claude-User user fetch). Read 2026-12-21. Amazon (Amazonbot), Meta (Meta-ExternalAgent)
// and Mistral (MistralAI-Training) crawler docs each name model training; read 2026-12-22.
// Non-production keeps the fail-closed Disallow variant byte-identical.
const AI_SEARCH_AGENTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
];
const AI_TRAINING_CRAWLERS = [
  "GPTBot",
  "ClaudeBot",
  "anthropic-ai",
  "Google-Extended",
  "Applebot-Extended",
  "Bytespider",
  "CCBot",
  "Diffbot",
  "cohere-ai",
  "Amazonbot",
  "meta-externalagent",
  "MistralAI-Training",
];

// Owner decision D-7 (journey-blog design spec section 13): Cloudflare Content
// Signals Policy, production only. A crawler obeys only the group that names
// it, so every Allow group (the wildcard and each named AI crawler) carries it.
const CONTENT_SIGNAL = "Content-Signal: search=yes, ai-input=yes, ai-train=no";

export const GET: APIRoute = () => {
  const disallowIndexing = isNonProductionSiteUrl(SITE.url);
  const sitemap = absoluteUrl(SITE.url, "/sitemap.xml");
  const body = disallowIndexing
    ? ["User-agent: *", "Disallow: /", ""].join("\n")
    : [
        "User-agent: *",
        CONTENT_SIGNAL,
        "Allow: /",
        "",
        ...AI_SEARCH_AGENTS.flatMap((bot) => [
          `User-agent: ${bot}`,
          CONTENT_SIGNAL,
          "Allow: /",
          "",
        ]),
        ...AI_TRAINING_CRAWLERS.flatMap((bot) => [
          `User-agent: ${bot}`,
          "Disallow: /",
          "",
        ]),
        `Sitemap: ${sitemap}`,
        "",
      ].join("\n");

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
};
