import type { Metadata } from "next";

import GameCatalogue from "../components/GameCatalogue";
import "../components/landing/base.css";
import { allGames } from "@/lib/games";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "All party games",
  description:
    "Every game on Baithak: Imposter, Pictionary, Top 9 (Family Feud-style), Mafia, Charades, Hot Seat and more. Pick one and play from a single phone.",
  path: "/games",
  siteCard: true,
});

export default function GamesPage() {
  return (
    <main className="landing lp-wrap">
      <header className="lp-page-head">
        <h1 className="lp-display lp-h1 lp-in">What are we playing?</h1>
        <p className="lp-in lp-lead" style={{ "--d": 1 } as React.CSSProperties}>
          Every game lists what you need and how to play. Filter by how you use the phone, props, or game type.
        </p>
      </header>
      <GameCatalogue games={allGames} />
    </main>
  );
}
