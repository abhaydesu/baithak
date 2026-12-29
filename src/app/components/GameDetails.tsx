import Link from "next/link";
import type { ReactNode } from "react";

import { allGames } from "@/lib/games";
import { guideFor } from "@/lib/gameGuides";
import { GAME_GROUPS } from "@/lib/homeStats";
import { occasionPath, occasionsForGame } from "@/lib/occasions";
import { listPath, listsForGame } from "@/lib/wordLists";
import BrandNote from "./BrandNote";
import Faq from "./Faq";
import GameCard from "./GameCard";
import { BackIcon, CheckIcon, ClockIcon, PhoneIcon, UsersIcon } from "./Icons";
import KitChecklist from "./KitChecklist";
import GameScene from "./landing/GameScene";
import { fieldFor } from "./landing/scenes";
import ShapeBadge from "./landing/ShapeBadge";
import PlayLink from "./PlayLink";
import "./landing/base.css";
import "./game-details.css";

export interface GameDetailsProps {
  /** Picks the game's colour and picture (see landing/scenes.ts). */
  slug: string;
  title: string;
  description: string;
  details?: string;
  players: string;
  duration: string;
  onScreen?: boolean;
  /** Things to gather. */
  kit: string[];
  /** Kit items the site already provides. */
  builtIn?: string[];
  steps: string[];
  /** Small print under the rules. */
  note?: string;
  /** Games with a full play mode get a "Play now" flow to their /play page. */
  play?: { href: string; storageKey: string };
  /** Loose tools, for games without a play mode yet. */
  tools?: ReactNode;
}

/** Splits "Setup: do the thing" into a title and body. */
function splitStep(step: string) {
  const match = step.match(/^([^:]{2,28}):\s*(.*)$/);
  if (!match) return { label: null, body: step };
  const body = match[2].charAt(0).toUpperCase() + match[2].slice(1);
  return { label: match[1], body };
}

/** Three more from the same kind of evening, topped up with the others. */
function moreLike(slug: string) {
  const group = GAME_GROUPS.find((g) => g.slugs.includes(slug));
  const near = allGames.filter((g) => g.slug !== slug && group?.slugs.includes(g.slug));
  const rest = allGames.filter((g) => g.slug !== slug && !near.includes(g));
  return [...near, ...rest].slice(0, 3);
}

/**
 * The details page every game shares, kept short enough to take in at a
 * glance. On desktop the game's block stays put while the rules sit beside it
 * in two columns. On phones it's a short header, then the rules, with the
 * play button always at the bottom of the screen.
 */
export default function GameDetails(props: GameDetailsProps) {
  const { title, play, tools, kit } = props;
  const field = fieldFor(props.slug);
  const guide = guideFor(props.slug);
  const more = [
    ...listsForGame(props.slug).map((l) => ({ href: listPath(l), label: l.label })),
    ...occasionsForGame(props.slug).map((o) => ({ href: occasionPath(o), label: o.label })),
  ];
  const action = play ? (
    <PlayLink
      href={play.href}
      storageKey={play.storageKey}
      className="btn-pill"
      restart
      restartClassName="btn-pill btn-pill-quiet"
    />
  ) : (
    tools && (
      <a href="#tools" className="btn-pill">
        Open the tools
      </a>
    )
  );

  return (
    <main className="landing">
      <div className="lp-wrap">
        <nav aria-label="Breadcrumb">
          <Link href="/games" className="gd-back">
            <BackIcon width={18} height={18} /> All games
          </Link>
        </nav>

        <div className="gd">
          <header
            className="gd-hero scene-host"
            data-deep={field.deep || undefined}
            style={{ "--field": field.color, "--on": field.on } as React.CSSProperties}
          >
            <h1 className="lp-display gd-title">{title}</h1>
            <p className="gd-lead">{props.description}</p>
            {action && <div className="gd-ctas">{action}</div>}
            <ul className="gd-facts">
              <li>
                <UsersIcon width={18} height={18} /> {props.players} players
              </li>
              <li>
                <ClockIcon width={18} height={18} /> {props.duration}
              </li>
              {(play || props.onScreen) && (
                <li>
                  <PhoneIcon width={18} height={18} /> One phone
                </li>
              )}
              {kit.length === 0 && (
                <li>
                  <CheckIcon width={18} height={18} /> Nothing to bring
                </li>
              )}
            </ul>
            <GameScene slug={props.slug} className="gd-scene" />
          </header>

          <div className="gd-main">
            <section aria-labelledby="rules-title">
              <h2 id="rules-title" className="lp-display gd-h2">
                How to play {title}
              </h2>
              {props.details && <p className="gd-details">{props.details}</p>}
              {guide.like && (
                <p className="gd-details">
                  <strong>If you know {guide.like.name}:</strong> {guide.like.line}
                </p>
              )}
              {kit.length > 0 && <KitChecklist items={kit} builtIn={props.builtIn} />}
              <ol className="gd-steps">
                {props.steps.map((step, i) => {
                  const { label, body } = splitStep(step);
                  return (
                    <li key={step} className="gd-step">
                      <ShapeBadge n={i + 1} className="gd-badge" />
                      <div>
                        {label && <h3>{label}</h3>}
                        <p>{body}</p>
                      </div>
                    </li>
                  );
                })}
              </ol>
              {props.note && <p className="gd-note">{props.note}</p>}
            </section>

            <section aria-labelledby="questions-title" className="gd-section">
              <h2 id="questions-title" className="lp-display gd-h2">
                Questions about {title}
              </h2>
              <div className="lp-faq gd-faq">
                <Faq items={guide.faqs} />
              </div>
              {more.length > 0 && (
                <nav aria-label={`More for ${title}`}>
                  <ul className="gd-links">
                    {more.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href} className="gd-link">
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}
              {guide.like && <BrandNote brand={guide.like.name} />}
            </section>

            {tools && (
              <section id="tools" aria-labelledby="tools-title" className="gd-tools-section">
                <h2 id="tools-title" className="lp-display gd-h2">
                  Everything on the table
                </h2>
                <div className="gd-tools">{tools}</div>
              </section>
            )}
          </div>

          {/* Phones and tablets: the same button, always in reach */}
          {action && <div className="gd-bar">{action}</div>}
        </div>
      </div>

      <section aria-labelledby="more-title" className="lp-wrap gd-next">
        <h2 id="more-title" className="lp-display gd-h2">
          Then play one of these
        </h2>
        <ul className="gd-more">
          {moreLike(props.slug).map((game) => (
            <li key={game.slug}>
              <GameCard game={game} wide="always" className="gd-more-card" />
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
