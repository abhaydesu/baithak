import type { MetadataRoute } from "next";

import { allGames } from "@/lib/games";
import { occasionPath, occasions } from "@/lib/occasions";
import { absoluteUrl } from "@/lib/site";
import { listPath, wordLists } from "@/lib/wordLists";

/**
 * Public pages only; the /play game screens are kept out of search. Google
 * ignores change frequency and priority, so there are none here.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "/",
    "/games",
    ...allGames.map((game) => game.href),
    ...occasions.map(occasionPath),
    "/words",
    ...wordLists.map(listPath),
    "/tools",
  ].map((path) => ({ url: absoluteUrl(path) }));
}
