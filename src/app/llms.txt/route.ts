import { allGames } from "@/lib/games";
import { gameGuides } from "@/lib/gameGuides";
import { getHomeStats } from "@/lib/homeStats";
import { occasionPath, occasions } from "@/lib/occasions";
import { absoluteUrl, SITE } from "@/lib/site";
import { listPath, wordLists } from "@/lib/wordLists";

export const dynamic = "force-static";

/**
 * /llms.txt: a structured plain-text map of the site following the llmstxt.org
 * v2 format, built from the same data as the pages.
 */
export function GET() {
  const stats = getHomeStats();

  const games = allGames
    .map(
      (g) =>
        `- [${g.title}](${absoluteUrl(g.href)}): ${g.tagline} (${g.players} players, ${g.duration}${
          gameGuides[g.slug]?.like ? `; similar to ${gameGuides[g.slug].like!.name}` : ""
        })`,
    )
    .join("\n");

  const lists = [
    `- [All word lists](${absoluteUrl("/words")}): ${wordLists.length} curated word lists, movie lists and question packs with random pickers.`,
    ...wordLists.map((l) => `- [${l.title}](${absoluteUrl(listPath(l))}): ${l.metaDescription}`),
  ].join("\n");

  const guides = occasions
    .map((o) => `- [${o.title}](${absoluteUrl(occasionPath(o))}): ${o.metaDescription}`)
    .join("\n");

  const body = `# ${SITE.name}

> ${SITE.description}

${SITE.name} is a free browser-based collection of ${stats.gameCount} in-person party games designed for friends and families across India. ${stats.noPropsCount} of the ${stats.gameCount} games require nothing beyond a single phone passed around the room or placed in the middle — no app download, no sign-up, and no room codes. Built-in decks include ${stats.top9Boards}+ Family Feud-style survey boards, ${stats.imposterWords}+ Imposter words across ${stats.imposterPacks} packs, and ${stats.drawActWords}+ charades and Pictionary words with Bollywood, cricket, street food, shaadi, and everyday desi packs. Progress saves locally in the browser and the screen stays awake during rounds.

## Games

${games}

## Word lists

${lists}

## Games by occasion

${guides}

## Optional

- [All games catalogue](${absoluteUrl("/games")}): filter all ${stats.gameCount} games by phone setup, props needed, or game type.
- [Game timer and random word generator](${absoluteUrl("/tools")}): standalone countdown timer and customisable word deck for any in-person game.
- [Homepage and FAQ](${absoluteUrl("/#faq")}): quick overview, player-count picker, and answers to common questions about playing on one phone.
`;

  return new Response(body, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
