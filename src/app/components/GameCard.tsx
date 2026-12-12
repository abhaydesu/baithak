import Link from "next/link";

import type { CatalogGame } from "@/lib/games";
import GameScene from "./landing/GameScene";
import { fieldFor } from "./landing/scenes";
import "./game-card.css";

/**
 * A game as a block of its own colour, with one of the regulars already
 * playing it. `wide` lays it out sideways, words beside the picture.
 */
export default function GameCard({
  game,
  className = "",
  wide = false,
  style,
}: {
  game: CatalogGame;
  className?: string;
  /**
   * Sideways from the lg breakpoint, at every width with "always", or only
   * below lg with "small" (a lone last card that fills its own row on
   * phones, but sits in a narrow slot on the desktop grid).
   */
  wide?: boolean | "always" | "small";
  style?: React.CSSProperties;
}) {
  const field = fieldFor(game.slug);
  return (
    <Link
      href={game.href}
      data-wide={wide || undefined}
      className={`gcard scene-host ${className}`}
      style={{ "--field": field.color, "--on": field.on, ...style } as React.CSSProperties}
    >
      <span className="gcard-text">
        <span className="gcard-title">{game.title}</span>
        <span className="gcard-line">{game.tagline}</span>
        <span className="gcard-meta">
          <span>{game.players} players</span>
          <span>{game.duration}</span>
        </span>
      </span>
      <GameScene slug={game.slug} className="gcard-scene" />
    </Link>
  );
}
