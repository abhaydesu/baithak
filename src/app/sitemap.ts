import type { MetadataRoute } from "next";

import { allGames } from "@/lib/games";
import { occasionPath, occasions } from "@/lib/occasions";
import { absoluteUrl } from "@/lib/site";
import { listPath, wordLists } from "@/lib/wordLists";

/**
 * Public pages only; the /play game screens are kept out of search. Google
 * ignores change frequency and priority, so there are none here, and we avoid
 * synthetic lastmod dates that would all match build time.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages: MetadataRoute.Sitemap = [
    { url: absoluteUrl("/"), images: [absoluteUrl("/opengraph-image")] },
    { url: absoluteUrl("/games") },
    { url: absoluteUrl("/words") },
    { url: absoluteUrl("/tools") },
  ];

  const gamePages: MetadataRoute.Sitemap = allGames.map((game) => ({
    url: absoluteUrl(game.href),
    images: [absoluteUrl(`${game.href}/opengraph-image`)],
  }));

  const occasionPages: MetadataRoute.Sitemap = occasions.map((o) => ({
    url: absoluteUrl(occasionPath(o)),
  }));

  const wordListPages: MetadataRoute.Sitemap = wordLists.map((l) => ({
    url: absoluteUrl(listPath(l)),
  }));

  return [...staticPages, ...gamePages, ...occasionPages, ...wordListPages];
}
