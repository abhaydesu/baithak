import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/site";

const DISALLOW = ["/api/", "/admin/"];

/**
 * Search and AI search crawlers are explicitly welcomed on public pages.
 * Under RFC 9309, a named group replaces `*`, so every named group repeats
 * the same Disallow rules.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: DISALLOW,
      },
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "Applebot",
          "OAI-SearchBot",
          "ChatGPT-User",
          "Claude-SearchBot",
          "Claude-User",
          "PerplexityBot",
          "Perplexity-User",
        ],
        allow: "/",
        disallow: DISALLOW,
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
