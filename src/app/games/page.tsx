import type { Metadata } from "next";

import Link from "next/link";

import GameCatalogue from "../components/GameCatalogue";
import JsonLd from "../components/JsonLd";
import "../components/landing/base.css";
import "../components/guide.css";
import { allGames } from "@/lib/games";
import { occasionPath, occasions } from "@/lib/occasions";
import { pageJsonLd, pageMetadata } from "@/lib/seo";

const title = "Party games to play on one phone";
const description =
  "Free party games for one phone, no app or sign-up: Imposter, Mafia, Dumb Charades, Pictionary, a Family Feud-style game and more, for 2 to 15 players.";

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path: "/games",
  siteCard: true,
});

export default function GamesPage() {
  return (
    <main className="landing lp-wrap">
      <JsonLd
        data={pageJsonLd({
          title,
          description,
          path: "/games",
          trail: [],
          items: allGames.map((g) => ({ name: g.title, path: g.href })),
        })}
      />
      <header className="lp-page-head">
        <h1 className="lp-display lp-h1 lp-in">What are we playing?</h1>
        <p className="lp-in lp-lead" style={{ "--d": 1 } as React.CSSProperties}>
          Every game lists what you need and how to play. Filter by how you use the phone, props, or game type.
        </p>
      </header>
      <GameCatalogue games={allGames} />

      <section aria-labelledby="occasions-title" className="guide-after">
        <h2 id="occasions-title" className="lp-display guide-h2">
          What&rsquo;s the occasion?
        </h2>
        <ul className="guide-index">
          {occasions.map((o) => (
            <li key={o.slug}>
              <Link href={occasionPath(o)}>
                <strong>{o.label}</strong>
                <span>{o.picks.length} games that fit, and when to play each</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
