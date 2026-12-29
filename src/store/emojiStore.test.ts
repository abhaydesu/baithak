import { beforeEach, describe, expect, it } from "vitest";

import { firstLetters, movieBank, movieCount, movieOf, moviePacks, wordsIn } from "@/lib/emoji/movies";
import { isLastMovie, pointsFor, scoreOf, useEmoji } from "./emojiStore";

const initial = useEmoji.getState();
beforeEach(() => {
  useEmoji.setState(initial, true);
  localStorage.clear();
});
const s = () => useEmoji.getState();
const ids = () => s().players.map((p) => p.id);

describe("movies", () => {
  const all = moviePacks.flatMap((p) => p.movies);

  it("has plenty, each with its own title and its own emoji", () => {
    expect(movieCount).toBeGreaterThan(150);
    expect(new Set(all.map((x) => x.title)).size).toBe(all.length);
    expect(new Set(all.map((x) => x.emoji)).size).toBe(all.length);
    for (const pack of movieBank.packs) for (const t of pack.prompts) expect(movieOf(t), t).toBeTruthy();
  });

  it("uses only emoji an older phone can show", () => {
    // Added in Unicode 14 or later, so an empty box on phones from before 2022.
    const tooNew =
      /[\u{1FAE0}-\u{1FAFF}\u{1F979}\u{1F9CC}\u{1F6DC}-\u{1F6DF}\u{1F7F0}\u{1FA75}-\u{1FA77}\u{1FA7B}\u{1FA7C}\u{1FA87}-\u{1FA8F}\u{1FAA9}-\u{1FAAF}\u{1FAB7}-\u{1FABF}\u{1FAC3}-\u{1FACF}\u{1FAD7}-\u{1FADF}]/u;
    for (const x of all) {
      expect(x.emoji, x.title).not.toMatch(tooNew);
      expect(x.emoji, x.title).not.toMatch(/[a-z ]/i);
    }
  });

  it("never gives the title away in the hint", () => {
    for (const x of all) expect(x.hint.toLowerCase(), x.title).not.toContain(x.title.toLowerCase());
  });

  it("counts words and shows first letters", () => {
    expect(wordsIn("The Lion King")).toBe(3);
    expect(firstLetters("The Lion King")).toBe("T__ L___ K___");
    expect(firstLetters("Enthiran (Robot)")).toBe("E_______");
    expect(firstLetters("K.G.F")).toBe("K._._");
    expect(firstLetters("Spider-Man")).toBe("S_____-___");
  });
});

describe("playing", () => {
  beforeEach(() => s().startGame());

  it("takes a point off for each hint", () => {
    expect([0, 1, 2].map(pointsFor)).toEqual([3, 2, 1]);
    s().hint();
    s().hint();
    s().hint();
    expect(s().hints).toBe(2);
    s().showAnswer();
    s().pickWinner(ids()[1]);
    s().next();
    expect(scoreOf(s().history, ids()[1])).toBe(1);
    expect(s().hints).toBe(0);
  });

  it("gives it to one person, who can be swapped or taken back", () => {
    s().pickWinner(ids()[0]);
    expect(s().winnerId).toBeNull();
    s().showAnswer();
    expect(s().endsAt).toBeNull();
    s().pickWinner(ids()[0]);
    s().pickWinner(ids()[2]);
    expect(s().winnerId).toBe(ids()[2]);
    s().pickWinner(ids()[2]);
    expect(s().winnerId).toBeNull();
    s().next();
    expect(s().history[0]).toMatchObject({ playerId: null, points: 0 });
  });

  it("restarts the clock for each movie, and can go without one", () => {
    expect(s().endsAt).toBeGreaterThan(Date.now() + 50_000);
    s().updateSettings({ seconds: null });
    s().showAnswer();
    s().next();
    expect(s().endsAt).toBeNull();
  });

  it("plays ten different movies, then stops", () => {
    for (let i = 0; i < 10; i++) {
      expect(isLastMovie(s())).toBe(i === 9);
      s().showAnswer();
      s().next();
    }
    expect(s().phase).toBe("gameover");
    expect(new Set(s().history.map((h) => h.title)).size).toBe(10);
  });
});
