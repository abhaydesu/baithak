import { shuffle } from "@/lib/words/deck";

export const SUITS = ["spades", "hearts", "clubs", "diamonds"] as const;
export type Suit = (typeof SUITS)[number];

/** 11 jack, 12 queen, 13 king, 14 ace. Aces are always high. */
export interface Card {
  rank: number;
  suit: Suit;
}

export type Direction = "higher" | "lower";
export type Outcome = "right" | "wrong" | "same";

const FACES: Record<number, [short: string, long: string]> = {
  11: ["J", "Jack"],
  12: ["Q", "Queen"],
  13: ["K", "King"],
  14: ["A", "Ace"],
};
export const rankLabel = (rank: number) => FACES[rank]?.[0] ?? String(rank);
export const cardName = (c: Card) => `${FACES[c.rank]?.[1] ?? c.rank} of ${c.suit}`;

/** One shuffled pile out of any number of 52-card decks. */
export function freshPile(decks: number): Card[] {
  const one = SUITS.flatMap((suit) => Array.from({ length: 13 }, (_, i) => ({ rank: i + 2, suit })));
  return shuffle(Array.from({ length: decks }, () => one).flat());
}

export function judge(current: Card, next: Card, guess: Direction): Outcome {
  if (next.rank === current.rank) return "same";
  return next.rank > current.rank === (guess === "higher") ? "right" : "wrong";
}
