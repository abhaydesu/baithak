import { beforeEach, describe, expect, it } from "vitest";

import { cardName, freshPile, judge, rankLabel, type Card } from "@/lib/hilo/cards";
import { canPass, holder, taken, upNext, useHilo } from "./hiloStore";

const initial = useHilo.getState();
beforeEach(() => {
  useHilo.setState(initial, true);
  localStorage.clear();
});
const s = () => useHilo.getState();
const ids = () => s().players.map((p) => p.id);
const card = (rank: number, suit: Card["suit"] = "hearts") => ({ rank: rank as Card["rank"], suit });
/** Starts a game with these cards: the first is face up. */
function stack(...ranks: number[]) {
  s().startGame();
  const [current, ...pile] = ranks.map((r) => card(r));
  useHilo.setState({ current, pile });
}

describe("the deck", () => {
  it("has every card once per deck", () => {
    expect(new Set(freshPile(1).map(cardName)).size).toBe(52);
    expect(freshPile(3)).toHaveLength(156);
  });
  it("puts the ace on top", () => {
    expect(judge(card(13), card(14), "higher")).toBe("right");
    expect(judge(card(2), card(14), "lower")).toBe("wrong");
    expect(judge(card(9), card(9, "spades"), "higher")).toBe("same");
    expect([11, 12, 13, 14, 10].map((r) => rankLabel(r as Card["rank"]))).toEqual(["J", "Q", "K", "A", "10"]);
  });
});

describe("playing", () => {
  it("grows the pot and lets you pass after enough right guesses", () => {
    stack(5, 9, 3, 12, 12);
    s().guess("higher");
    expect(s().pot).toBe(2);
    expect(canPass(s())).toBe(false);
    s().passOn();
    expect(holder(s())!.id).toBe(ids()[0]);
    s().guess("lower");
    expect(canPass(s())).toBe(true);
    s().passOn();
    expect(holder(s())!.id).toBe(ids()[1]);
    // The pot travels with the phone; the streak doesn't.
    expect(s().pot).toBe(3);
    expect(s().streak).toBe(0);
    expect(canPass(s())).toBe(false);
  });

  it("gives you the pot when you're wrong, then starts again from one", () => {
    stack(5, 9, 12, 4, 6);
    s().guess("higher");
    s().guess("lower");
    expect(s().phase).toBe("bust");
    expect(taken(s().busts, ids()[0])).toBe(2);
    expect(upNext(s())!.id).toBe(ids()[1]);
    s().guess("higher");
    expect(s().pile).toHaveLength(2);
    s().next();
    expect(holder(s())!.id).toBe(ids()[1]);
    expect(s().pot).toBe(1);
  });

  it("doubles it for the same number", () => {
    stack(5, 9, 9, 2);
    s().guess("higher");
    s().guess("higher");
    expect(taken(s().busts, ids()[0])).toBe(4);
  });

  it("ends on the last card, right or wrong", () => {
    stack(5, 9);
    s().guess("higher");
    expect(s().phase).toBe("gameover");
    stack(5, 9);
    s().guess("lower");
    expect(s().phase).toBe("bust");
    s().next();
    expect(s().phase).toBe("gameover");
  });

  it("remembers the longest run in one turn", () => {
    stack(2, 3, 4, 5, 6, 7);
    s().guess("higher");
    s().guess("higher");
    s().passOn();
    [1, 2, 3].forEach(() => s().guess("higher"));
    expect(s().best).toEqual({ playerId: ids()[1], streak: 3 });
  });

  it("plays a whole deck through", () => {
    s().updateSettings({ need: 3 });
    s().startGame();
    for (let i = 0; i < 200 && s().phase !== "gameover"; i++) {
      if (s().phase === "bust") s().next();
      else if (canPass(s())) s().passOn();
      else s().guess(s().current!.rank < 8 ? "higher" : "lower");
    }
    expect(s().phase).toBe("gameover");
    expect(s().pile).toHaveLength(0);
  });
});
