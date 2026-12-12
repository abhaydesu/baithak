import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildPool, forbiddenCategories, normalize } from "@/lib/forbidden/cards";
import { scoreOf, teamScore, useForbidden, watchingTeam } from "./forbiddenStore";

const initial = useForbidden.getState();
beforeEach(() => {
  useForbidden.setState(initial, true);
  localStorage.clear();
  vi.restoreAllMocks();
});
const s = () => useForbidden.getState();

describe("forbidden words cards", () => {
  it("has five banned words on every card, none of them the word itself", () => {
    for (const category of forbiddenCategories) {
      for (const [word, ...banned] of category.cards) {
        expect(banned, word).toHaveLength(5);
        expect(new Set(banned.map(normalize)).size, word).toBe(5);
        expect(banned.map(normalize), word).not.toContain(normalize(word));
      }
    }
  });

  it("builds a de-duplicated pool from the chosen categories", () => {
    const all = buildPool(forbiddenCategories.map((c) => c.id));
    expect(all.length).toBeGreaterThan(150);
    expect(new Set(all.map((c) => normalize(c.word))).size).toBe(all.length);
    expect(buildPool(["food"]).every((c) => c.categoryId === "food")).toBe(true);
  });
});

describe("forbidden words game flow", () => {
  it("scores guesses, takes a point per buzz, and lets results be fixed", () => {
    s().updateSettings({ turnsPerTeam: 1 });
    s().startGame();
    expect(watchingTeam(s()).id).toBe(s().teams[1].id);

    s().startTurn();
    expect(s().phase).toBe("describing");
    expect(s().current?.banned).toHaveLength(5);
    s().gotIt();
    s().gotIt();
    s().buzz();
    s().pass();
    s().endTurn();

    expect(s().phase).toBe("result");
    expect(s().turnCards.map((c) => c.verdict)).toEqual(["got", "got", "buzzed", "passed", "timeout"]);
    expect(scoreOf(s().turnCards, s().settings)).toBe(1);

    // Tap the buzzed card: buzzed → passed, so the penalty goes away.
    s().cycleVerdict(2);
    expect(scoreOf(s().turnCards, s().settings)).toBe(2);

    s().nextTurn();
    expect(teamScore(s().teams[0], s().history, s().settings)).toBe(2);
    expect(s().phase).toBe("handoff");
  });

  it("drops the buzz penalty when it's switched off", () => {
    const cards = [
      { word: "a", banned: [], categoryId: "x", verdict: "got" as const },
      { word: "b", banned: [], categoryId: "x", verdict: "buzzed" as const },
    ];
    expect(scoreOf(cards, { buzzPenalty: true })).toBe(0);
    expect(scoreOf(cards, { buzzPenalty: false })).toBe(1);
  });

  it("limits passes per turn", () => {
    s().updateSettings({ passes: 1 });
    s().startGame();
    s().startTurn();
    s().pass();
    const card = s().current;
    s().pass();
    expect(s().current).toEqual(card);
    expect(s().passesUsed).toBe(1);
  });

  it("doesn't repeat a card within a game", () => {
    s().setCategories(["food"]);
    s().startGame();
    s().startTurn();
    const seen = new Set<string>();
    for (let i = 0; i < 20; i++) {
      seen.add(s().current!.word);
      s().gotIt();
    }
    expect(seen.size).toBe(20);
  });
});
