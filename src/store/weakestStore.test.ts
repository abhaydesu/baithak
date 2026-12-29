import { beforeEach, describe, expect, it } from "vitest";

import { lapLevel, quizPacks } from "@/lib/weakest/questions";
import { contestants, useWeakest } from "./weakestStore";

const initial = useWeakest.getState();
beforeEach(() => {
  useWeakest.setState(initial, true);
  localStorage.clear();
});
const s = () => useWeakest.getState();

describe("weakest link players", () => {
  it("reorders players and keeps their names", () => {
    const [a, , c] = s().players;
    s().renamePlayer(a.id, "Asha");
    s().movePlayer(a.id, c.id);
    expect(s().players.map((p) => p.name)).toEqual(["Player 2", "Player 3", "Asha", "Player 4", "Player 5"]);
  });

  it("sits the quizmaster out, and swapping them keeps everyone in the list", () => {
    const [a, b] = s().players;
    s().setHost(a.id);
    s().startGame();
    expect(s().alive).toEqual(s().players.slice(1).map((p) => p.id));

    s().newSetup();
    s().setHost(b.id);
    s().startGame();
    expect(s().players).toHaveLength(5);
    expect(s().alive).toContain(a.id);
    expect(s().alive).not.toContain(b.id);
  });

  it("needs three players besides the quizmaster", () => {
    s().removePlayer(s().players[0].id);
    s().removePlayer(s().players[0].id);
    s().setHost(s().players[0].id);
    s().startGame();
    expect(s().phase).toBe("setup");
    s().setHost(null);
    s().startGame();
    expect(s().phase).toBe("round");
  });

  it("clears the quizmaster when they're removed", () => {
    const [a] = s().players;
    s().setHost(a.id);
    s().removePlayer(a.id);
    expect(s().hostId).toBeNull();
    expect(contestants(s())).toHaveLength(4);
  });
});

describe("weakest link difficulty on Mix", () => {
  it("gets harder as the game goes on", () => {
    expect([0, 1, 2].map((lap) => lapLevel(0, lap))).toEqual(["easy", "easy", "medium"]);
    expect([0, 1, 2].map((lap) => lapLevel(0.9, lap))).toEqual(["medium", "medium", "hard"]);
  });

  it("asks everyone the same level on one trip round the circle", () => {
    s().startGame();
    const levels: string[] = [];
    for (let i = 0; i < 15; i++) {
      levels.push(s().question!.d);
      if (i % 2) s().correct();
      else s().wrong();
    }
    expect(levels).toEqual([...Array(10).fill("easy"), ...Array(5).fill("medium")]);
  });

  it("gives both finalists the same level", () => {
    s().startGame();
    while (s().phase !== "final") {
      if (s().phase === "intro") s().startRound();
      s().timeUp();
      s().toVote();
      s().voteOut(s().alive[0]);
    }
    const levels: string[] = [];
    for (let i = 0; i < 10; i++) {
      levels.push(s().question!.d);
      s().finalAnswer(true);
    }
    for (let i = 0; i < 10; i += 2) expect(levels[i]).toBe(levels[i + 1]);
    expect(levels[0]).toBe("easy");
    expect(levels[9]).toBe("hard");
  });

  it("still asks questions when a level runs out", () => {
    const easy = quizPacks.flatMap((p) => p.questions).filter((q) => q.d === "easy").map((q) => q.q);
    useWeakest.setState({ played: easy });
    s().startGame();
    expect(s().question).not.toBeNull();
    expect(easy).not.toContain(s().question!.q);
  });
});
