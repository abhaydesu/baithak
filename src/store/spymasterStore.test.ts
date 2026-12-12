import { beforeEach, describe, expect, it, vi } from "vitest";

import { spyPacks, wordPool } from "@/lib/spymaster/words";
import { dealBoard, guessesLeft, other, useSpymaster, wordsLeft, type Owner } from "./spymasterStore";

const initial = useSpymaster.getState();
beforeEach(() => {
  useSpymaster.setState(initial, true);
  localStorage.clear();
  vi.restoreAllMocks();
});
const s = () => useSpymaster.getState();

const indexOf = (owner: Owner) => s().board.findIndex((c) => c.owner === owner && !c.revealed);
function tap(owner: Owner) {
  s().select(indexOf(owner));
  s().reveal();
}

describe("spymaster board", () => {
  it("deals 9, 8, 7 bystanders and one trap", () => {
    const board = dealBoard(wordPool(["everyday"]), "b");
    expect(board).toHaveLength(25);
    expect(new Set(board.map((c) => c.word)).size).toBe(25);
    expect(board.filter((c) => c.owner === "b")).toHaveLength(9);
    expect(board.filter((c) => c.owner === "a")).toHaveLength(8);
    expect(board.filter((c) => c.owner === "neutral")).toHaveLength(7);
    expect(board.filter((c) => c.owner === "trap")).toHaveLength(1);
  });

  it("has no duplicate words within a pack", () => {
    for (const p of spyPacks) expect(new Set(p.words.map((w) => w.toLowerCase())).size, p.id).toBe(p.words.length);
  });
});

describe("spymaster turns", () => {
  it("lets a team keep guessing up to the clue number plus one", () => {
    s().startGame();
    const team = s().turn;
    s().setClueCount(1);
    s().startGuessing();
    expect(guessesLeft(s())).toBe(2);
    tap(team);
    expect(s().phase).toBe("guess");
    tap(team);
    // Out of guesses: the other team's turn.
    expect(s().phase).toBe("clue");
    expect(s().turn).toBe(other(team));
    expect(wordsLeft(s().board, team)).toBe(7);
  });

  it("ends the turn on a bystander or the other team's word", () => {
    s().startGame();
    const team = s().turn;
    s().startGuessing();
    tap("neutral");
    expect(s().turn).toBe(other(team));
    expect(s().last?.owner).toBe("neutral");
    s().startGuessing();
    tap(team);
    expect(s().turn).toBe(team);
    expect(s().last?.owner).toBe(team);
  });

  it("loses the game on the trap", () => {
    s().startGame();
    const team = s().turn;
    s().startGuessing();
    tap("trap");
    expect(s().phase).toBe("gameover");
    expect(s().winner).toBe(other(team));
    expect(s().ending).toBe("trap");
    expect(s().wins[other(team)]).toBe(1);
  });

  it("wins when a team's last word is found, and the other team starts the rematch", () => {
    s().startGame();
    const team = s().turn;
    s().setClueCount(null);
    s().startGuessing();
    for (let i = 0; i < 9; i++) tap(team);
    expect(s().phase).toBe("gameover");
    expect(s().winner).toBe(team);
    expect(s().ending).toBe("found");
    s().rematch();
    expect(s().phase).toBe("clue");
    expect(s().turn).toBe(other(team));
    expect(s().wins[team]).toBe(1);
    expect(s().board.every((c) => !c.revealed)).toBe(true);
  });

  it("ignores guesses outside the guessing phase", () => {
    s().startGame();
    s().select(0);
    s().reveal();
    expect(s().board.some((c) => c.revealed)).toBe(false);
  });
});
