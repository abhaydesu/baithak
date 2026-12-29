import type { Metadata } from "next";

import GameDetails from "@/app/components/GameDetails";
import JsonLd from "@/app/components/JsonLd";
import { bombGuide } from "@/lib/bomb/guide";
import { onScreenGames } from "@/lib/games";
import { guideFor } from "@/lib/gameGuides";
import { gameJsonLd, pageMetadata } from "@/lib/seo";
import { playProps } from "../playMeta";

const game = onScreenGames.find((g) => g.slug === "pass-the-bomb")!;
const search = guideFor(game.slug);
export const metadata: Metadata = pageMetadata({
  title: search.metaTitle,
  description: search.metaDescription,
  path: game.href,
});

export default function PassTheBombPage() {
  return (
    <>
      <JsonLd
        data={gameJsonLd({
          title: game.title,
          description: `${game.tagline} ${bombGuide.details}`,
          path: game.href,
          players: game.players,
          duration: game.duration,
          kit: bombGuide.kit,
          steps: bombGuide.steps,
          otherNames: search.otherNames,
          playable: true,
          faqs: search.faqs,
        })}
      />
      <GameDetails
        title={game.title}
        description={game.tagline}
        details={bombGuide.details}
        slug={game.slug}
        players={game.players}
        duration={game.duration}
        onScreen
        kit={bombGuide.kit}
        builtIn={bombGuide.builtIn}
        steps={bombGuide.steps}
        note={bombGuide.note}
        play={playProps("pass-the-bomb")}
      />
    </>
  );
}
