import type { Metadata } from "next";

import Faq from "./components/Faq";
import JsonLd from "./components/JsonLd";
import Buddy from "./components/landing/Buddy";
import GameShelf from "./components/landing/GameShelf";
import HeroStage from "./components/landing/HeroStage";
import HowCards from "./components/landing/HowCards";
import { CtaLink } from "./components/landing/Icons";
import { KINDS } from "./components/landing/palette";
import Pieces from "./components/landing/Pieces";
import PlayerPicker from "./components/landing/PlayerPicker";
import SurpriseCta from "./components/landing/SurpriseCta";
import "./components/landing/base.css";
import "./components/landing/landing.css";
import { faqJsonLd, faqs } from "@/lib/faq";
import { allGames } from "@/lib/games";
import { GAME_GROUPS, getHomeStats } from "@/lib/homeStats";
import { absoluteUrl, SITE } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE.url}/#webpage`,
      name: `${SITE.name}: ${SITE.tagline}`,
      url: absoluteUrl("/"),
      description: SITE.description,
      inLanguage: SITE.language,
      isPartOf: { "@id": `${SITE.url}/#website` },
      about: { "@id": `${SITE.url}/#organization` },
      mainEntity: {
        "@type": "ItemList",
        name: `Party games on ${SITE.name}`,
        numberOfItems: allGames.length,
        itemListElement: allGames.map((game, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: game.title,
          url: absoluteUrl(game.href),
        })),
      },
    },
  ],
};

const delay = (d: number) => ({ "--d": d }) as React.CSSProperties;

export default function Home() {
  const stats = getHomeStats();

  return (
    <main className="landing">
      <JsonLd data={homeJsonLd} />
      <JsonLd data={faqJsonLd()} />

      {/* 1. Hero: one phone, going round the room */}
      <section aria-labelledby="hero-title" className="hero">
        <div className="hero-copy">
          <h1 id="hero-title" className="lp-display hero-title">
            <span className="lp-in block" style={delay(0)}>
              Game night,
            </span>
            <span className="lp-in block" style={delay(1)}>
              on one phone.
            </span>
          </h1>
          <p className="lp-in hero-lead" style={delay(2)}>
            Baithak is {stats.gameCount} free in-person party games in your browser — no app or sign-up. Pass one phone around the room and it deals the desi word decks, runs the timer and keeps score.
          </p>
          <div className="lp-in lp-ctas" style={delay(3)}>
            <CtaLink href="/games" className="btn-pill">
              Start a game
            </CtaLink>
            <SurpriseCta className="btn-pill btn-pill-quiet" />
          </div>
        </div>
        <HeroStage />
      </section>

      {/* 2. The games, on a shelf that runs off the page */}
      <section id="games" aria-labelledby="games-title" className="lp-section">
        <h2 id="games-title" className="lp-display lp-h2 lp-wrap lp-reveal">
          Pick a game for the room.
        </h2>
        <div className="lp-body">
          <GameShelf games={allGames} groups={GAME_GROUPS} />
        </div>
      </section>

      {/* 3. How it works: colour blocks with the real thing peeking out */}
      <section id="how" aria-labelledby="how-title" className="lp-section lp-wrap">
        <h2 id="how-title" className="lp-display lp-h2 lp-reveal mx-auto max-w-[17ch] text-center">
          The game box and the host, built in.
        </h2>
        <div className="lp-body">
          <HowCards />
        </div>
      </section>

      {/* 4. Why: pieces of one puzzle */}
      <section aria-labelledby="why-title" className="lp-section lp-wrap">
        <h2 id="why-title" className="lp-display lp-h2 lp-reveal">
          Built for the desi squad.
        </h2>
        <div className="lp-body">
          <Pieces boards={stats.top9Boards} words={stats.drawActWords.toLocaleString("en-IN")} />
        </div>
      </section>

      {/* 5. How many of you tonight? */}
      <section aria-labelledby="fit-title" className="lp-section lp-wrap">
        <h2 id="fit-title" className="lp-display lp-h2 lp-reveal text-center">
          Three of you, or fifteen.
        </h2>
        <div className="lp-body">
          <PlayerPicker games={allGames} />
        </div>
      </section>

      {/* 6. FAQ */}
      <section id="faq" aria-labelledby="faq-title" className="lp-section lp-wrap">
        <div className="grid gap-12 lg:grid-cols-[0.8fr_1.3fr] lg:gap-24">
          <h2 id="faq-title" className="lp-display lp-h2 lp-reveal lg:sticky lg:top-28 lg:self-start">
            Questions, answered.
          </h2>
          <div className="lp-faq lp-reveal">
            <Faq items={faqs} />
          </div>
        </div>
      </section>

      {/* 7. Closing: everyone leaning in */}
      <section aria-labelledby="cta-title" className="lp-wrap">
        <div className="closing">
          <h2 id="cta-title" className="lp-display closing-title">
            <span className="block">Everyone&rsquo;s here.</span> <span className="block">Pick a game.</span>
          </h2>
          <div className="lp-ctas">
            <CtaLink href="/games" className="btn-pill">
              Browse all {stats.gameCount} games
            </CtaLink>
            <SurpriseCta className="btn-pill btn-pill-quiet" />
          </div>
          <div aria-hidden="true" className="closing-row">
            {KINDS.map((kind, i) => (
              <Buddy
                key={kind}
                kind={kind}
                bare
                className="closing-buddy"
                style={{ "--i": i, "--blink": `${i * -1.3}s` } as React.CSSProperties}
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
