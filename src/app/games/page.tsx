import type { Metadata } from "next";
import Link from "next/link";

import GameCatalogue from "../components/GameCatalogue";
import JsonLd from "../components/JsonLd";
import "../components/landing/base.css";
import "../components/guide.css";
import { allGames, GAME_TYPE_LABELS, PHONE_USE_LABELS } from "@/lib/games";
import { occasionPath, occasions } from "@/lib/occasions";
import { pageJsonLd, pageMetadata } from "@/lib/seo";
import { listPath, wordLists } from "@/lib/wordLists";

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
  const noProps = allGames.filter((g) => g.needs.length === 0).length;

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
          {allGames.length} free in-person party games you can run from one browser — {noProps} need no extra props at
          all. Filter by phone setup, props, or game type.
        </p>
      </header>
      <GameCatalogue games={allGames} />

      <section aria-labelledby="compare-title" className="guide-after">
        <h2 id="compare-title" className="lp-display guide-h2">
          All {allGames.length} games at a glance
        </h2>
        <p className="guide-note">
          Compare player count, round length, phone setup and what you need before picking a game for the room.
        </p>
        <div className="guide-table-wrap">
          <table className="guide-table">
            <thead>
              <tr>
                <th scope="col">Game</th>
                <th scope="col">Type</th>
                <th scope="col">Players</th>
                <th scope="col">Duration</th>
                <th scope="col">Phone setup</th>
                <th scope="col">Extra props</th>
              </tr>
            </thead>
            <tbody>
              {allGames.map((game) => (
                <tr key={game.slug}>
                  <td>
                    <Link href={game.href}>{game.title}</Link>
                  </td>
                  <td>{GAME_TYPE_LABELS[game.type]}</td>
                  <td>{game.players}</td>
                  <td>{game.duration}</td>
                  <td>{game.phone.map((p) => PHONE_USE_LABELS[p]).join(" / ")}</td>
                  <td>{game.needs.length === 0 ? "None" : game.needs.join(", ")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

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

      <section aria-labelledby="words-title" className="guide-after">
        <h2 id="words-title" className="lp-display guide-h2">
          Just need words or prompts?
        </h2>
        <p className="guide-note">
          Browse {wordLists.length} ready-to-use word lists, Bollywood movie packs and party questions, each with a
          free random picker.
        </p>
        <ul className="wl-jump">
          {wordLists.slice(0, 8).map((l) => (
            <li key={l.slug}>
              <Link href={listPath(l)} className="gd-link">
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <Link href="/words" className="gd-link">
              All {wordLists.length} word lists →
            </Link>
          </li>
        </ul>
      </section>
    </main>
  );
}
