import type { Metadata } from "next";

import GameDetails from "@/app/components/GameDetails";
import JsonLd from "@/app/components/JsonLd";
import { GAME_TYPE_LABELS, onScreenGames } from "@/lib/games";
import { guideFor } from "@/lib/gameGuides";
import { gameJsonLd, pageMetadata } from "@/lib/seo";
import { top9Guide } from "@/lib/top9/guide";
import { playProps } from "../playMeta";

const game = onScreenGames.find((g) => g.slug === "top-9")!;
const search = guideFor(game.slug);
export const metadata: Metadata = pageMetadata({
  title: search.metaTitle,
  description: search.metaDescription,
  path: game.href,
});

export default function TopNinePage() {
  return (
    <>
      <JsonLd
        data={gameJsonLd({
          title: game.title,
          description: `${game.tagline} ${top9Guide.details}`,
          path: game.href,
          players: game.players,
          duration: game.duration,
          genre: GAME_TYPE_LABELS[game.type],
          otherNames: search.otherNames,
          playable: true,
          faqs: search.faqs,
        })}
      />
      <GameDetails
      title={game.title}
      description={game.tagline}
      details={top9Guide.details}
      slug={game.slug}
      players={game.players}
      duration={game.duration}
      onScreen
      kit={top9Guide.kit}
      builtIn={top9Guide.builtIn}
      steps={top9Guide.steps}
      note={top9Guide.note}
      play={playProps("top-9")}
      />
    </>
  );
}
