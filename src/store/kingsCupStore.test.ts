import { beforeEach, describe, expect, it } from "vitest";

import type { Card } from "@/lib/hilo/cards";
import { CATEGORY_IDEAS, KINGS_CUP_RULES, RHYME_STARTERS, RULE_IDEAS, ruleFor } from "@/lib/kingsCup/rules";
import { drawer, isFinalCard, useKingsCup } from "./kingsCupStore";

const initial = useKingsCup.getState();

beforeEach(() => {
  localStorage.clear();
  useKingsCup.setState(initial, true);
});

const card = (rank: number, suit: Card["suit"] = "spades"): Card => ({ rank, suit });

describe("king's cup rules", () => {
  it("covers all 13 ranks with distinct titles and non-empty copy", () => {
    expect(KINGS_CUP_RULES).toHaveLength(13);
    for (let rank = 2; rank <= 14; rank++) {
      const r = ruleFor(rank);
      expect(r.rank).toBe(rank);
      expect(r.sips.title.length).toBeGreaterThan(0);
      expect(r.clean.title.length).toBeGreaterThan(0);
    }
    expect(RHYME_STARTERS.length).toBeGreaterThanOrEqual(20);
    expect(CATEGORY_IDEAS.length).toBeGreaterThanOrEqual(20);
    expect(RULE_IDEAS.length).toBeGreaterThanOrEqual(12);
  });
});

describe("king's cup store", () => {
  it("deals a full 52-card deck and advances turns round the circle", () => {
    useKingsCup.getState().startGame();
    const s0 = useKingsCup.getState();
    expect(s0.phase).toBe("draw");
    expect(s0.pile).toHaveLength(52);
    const first = drawer(s0)!;

    useKingsCup.getState().drawCard();
    const s1 = useKingsCup.getState();
    expect(s1.phase).toBe("card");
    expect(s1.current).not.toBeNull();
    expect(s1.pile).toHaveLength(51);
    expect(s1.drawnCount).toBe(1);

    useKingsCup.getState().nextTurn();
    const s2 = useKingsCup.getState();
    expect(s2.phase).toBe("draw");
    expect(drawer(s2)?.id).not.toBe(first.id);
  });

  it("tracks Question Master, Mates, and House Rules on Q, 8, and J", () => {
    useKingsCup.getState().startGame();
    const [p1, p2, p3] = useKingsCup.getState().players;
    useKingsCup.setState({ pile: [card(12), card(8), card(11), card(2)] });

    // p1 draws Queen -> Question Master
    useKingsCup.getState().drawCard();
    expect(useKingsCup.getState().questionMasterId).toBe(p1.id);
    useKingsCup.getState().nextTurn();

    // p2 draws 8 -> picks p3 as mate (cannot pick self)
    useKingsCup.getState().drawCard();
    useKingsCup.getState().pickMate(p2.id);
    expect(useKingsCup.getState().mates).toHaveLength(0);
    useKingsCup.getState().pickMate(p3.id);
    expect(useKingsCup.getState().mates).toEqual([{ aId: p2.id, bId: p3.id }]);
    useKingsCup.getState().nextTurn();

    // p3 draws Jack -> adds a rule, then can remove it
    useKingsCup.getState().drawCard();
    useKingsCup.getState().addRule("   ");
    expect(useKingsCup.getState().rules).toHaveLength(0);
    useKingsCup.getState().addRule("No saying bhai");
    expect(useKingsCup.getState().rules).toHaveLength(1);
    // Only one rule per Jack
    useKingsCup.getState().addRule("Second rule ignored");
    expect(useKingsCup.getState().rules).toHaveLength(1);
    const ruleId = useKingsCup.getState().rules[0].id;
    useKingsCup.getState().removeRule(ruleId);
    expect(useKingsCup.getState().rules).toHaveLength(0);
  });

  it("ends on the 4th King in classic mode, or keeps going in full-deck mode", () => {
    useKingsCup.getState().startGame();
    useKingsCup.setState({
      pile: [card(13, "spades"), card(13, "hearts"), card(13, "clubs"), card(13, "diamonds"), card(7)],
    });

    for (let i = 0; i < 3; i++) {
      useKingsCup.getState().drawCard();
      expect(isFinalCard(useKingsCup.getState())).toBe(false);
      useKingsCup.getState().nextTurn();
    }
    // 4th King
    useKingsCup.getState().drawCard();
    expect(useKingsCup.getState().kings).toHaveLength(4);
    expect(isFinalCard(useKingsCup.getState())).toBe(true);
    useKingsCup.getState().nextTurn();
    expect(useKingsCup.getState().phase).toBe("gameover");

    // Full-deck mode plays through the remaining card after the 4th King
    useKingsCup.getState().newSetup();
    useKingsCup.getState().updateSettings({ endMode: "full-deck" });
    useKingsCup.getState().startGame();
    useKingsCup.setState({
      pile: [card(13, "spades"), card(13, "hearts"), card(13, "clubs"), card(13, "diamonds"), card(7)],
    });
    for (let i = 0; i < 4; i++) {
      useKingsCup.getState().drawCard();
      useKingsCup.getState().nextTurn();
    }
    expect(useKingsCup.getState().phase).toBe("draw");
    useKingsCup.getState().drawCard();
    expect(isFinalCard(useKingsCup.getState())).toBe(true);
    useKingsCup.getState().nextTurn();
    expect(useKingsCup.getState().phase).toBe("gameover");
  });

  it("supports cards-only mode with no names", () => {
    useKingsCup.getState().updateSettings({ withNames: false });
    useKingsCup.getState().startGame();
    expect(drawer(useKingsCup.getState())).toBeUndefined();
    useKingsCup.getState().drawCard();
    expect(useKingsCup.getState().phase).toBe("card");
    useKingsCup.getState().nextTurn();
    expect(useKingsCup.getState().phase).toBe("draw");
  });
});
