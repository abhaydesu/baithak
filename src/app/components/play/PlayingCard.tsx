import type { ReactElement } from "react";

import { cardName, rankLabel, type Card, type Suit } from "@/lib/hilo/cards";

/* Drawn rather than typed: phones turn the ♥ character into an emoji. */
const SHAPES: Record<Suit, ReactElement> = {
  hearts: <path d="M12 21C5 15.8 1 12.2 1 7.4 1 3.8 3.7 1 7 1c2 0 3.9 1 5 2.7C13.1 2 15 1 17 1c3.3 0 6 2.8 6 6.4 0 4.8-4 8.4-11 13.6Z" />,
  diamonds: <path d="M12 0.5 21.5 12 12 23.5 2.5 12Z" />,
  spades: (
    <path d="M12 1c7 5.2 11 8.8 11 12.9 0 3-2.3 5.1-5 5.1-1.6 0-3.1-.7-4.2-1.9.3 2.4 1.1 4.3 2.7 5.9h-9c1.6-1.6 2.4-3.5 2.7-5.9C9.1 18.3 7.6 19 6 19c-2.7 0-5-2.1-5-5.1C1 9.8 5 6.2 12 1Z" />
  ),
  clubs: (
    <path d="M12 1a5 5 0 0 1 4.3 7.55A5.2 5.2 0 1 1 13.6 17.2c.3 2.3 1.1 4.2 2.7 5.8H7.7c1.6-1.6 2.4-3.5 2.7-5.8A5.2 5.2 0 1 1 7.7 8.55 5 5 0 0 1 12 1Z" />
  ),
};

const isRed = (suit: Suit) => suit === "hearts" || suit === "diamonds";

function Pip({ suit, className }: { suit: Suit; className: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className={className}>
      {SHAPES[suit]}
    </svg>
  );
}

/** A playing card. Set its size with a width; everything inside follows. */
export default function PlayingCard({ card, className = "" }: { card: Card; className?: string }) {
  return (
    <div
      role="img"
      aria-label={cardName(card)}
      className={`playing-card ${className}`}
      data-red={isRed(card.suit) || undefined}
    >
      <span className="playing-card-corner">
        {rankLabel(card.rank)}
        <Pip suit={card.suit} className="playing-card-small" />
      </span>
      <Pip suit={card.suit} className="playing-card-big" />
      <span className="playing-card-corner playing-card-flip">
        {rankLabel(card.rank)}
        <Pip suit={card.suit} className="playing-card-small" />
      </span>
    </div>
  );
}
