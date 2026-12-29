import { beforeEach, describe, expect, it, vi } from "vitest";

import { shrinkSketch, strokePath, type Stroke } from "@/lib/sketch";
import { phraseBank } from "@/lib/telephone/phrases";
import { holder, totalChains, totalSteps, useTelephone } from "./telephoneStore";

const initial = useTelephone.getState();
beforeEach(() => {
  useTelephone.setState(initial, true);
  localStorage.clear();
});
const s = () => useTelephone.getState();
const seat = () => s().players.findIndex((p) => p.id === holder(s())!.id);

const line: Stroke[] = [
  { paths: [{ x: 1.4, y: 2.6 }, { x: 2, y: 3 }, { x: 40.2, y: 50.7 }], strokeColor: "#000", strokeWidth: 4, drawMode: true },
];

/** Plays a whole chain and says who had the phone at each step. */
function chain() {
  s().open();
  expect(s().phase).toBe("pick");
  const seats = [seat()];
  s().pick(s().options[0]);
  while (s().phase !== "reveal") {
    if (s().phase === "handoff") s().open();
    if (s().phase === "draw") {
      seats.push(seat());
      s().setSketch(line);
      s().submitDrawing();
    } else {
      expect(s().phase).toBe("guess");
      seats.push(seat());
      s().submitGuess("a cow");
    }
  }
  return seats;
}

describe("the way round", () => {
  it("lets the starter draw when there's an even number, and ends on a guess", () => {
    s().startGame();
    expect(chain()).toEqual([0, 0, 1, 2, 3]);
    expect(s().steps.map((x) => x.kind)).toEqual(["draw", "guess", "draw", "guess"]);
  });

  it("has the starter only choose when there's an odd number", () => {
    s().addPlayer();
    s().startGame();
    expect(totalSteps(s().players)).toBe(4);
    expect(chain()).toEqual([0, 1, 2, 3, 4]);
    expect(s().steps.at(-1)!.kind).toBe("guess");
  });

  it("works with three, and moves the start along each time", () => {
    s().removePlayer(s().players[3].id);
    s().updateSettings({ chains: "everyone" });
    s().startGame();
    expect(totalChains(s())).toBe(3);
    const starts = [];
    for (let i = 0; i < 3; i++) {
      starts.push(chain()[0]);
      while (s().shown < s().steps.length) s().showMore();
      s().judge(i === 0);
      s().next();
    }
    expect(starts).toEqual([0, 1, 2]);
    expect(s().phase).toBe("gameover");
    expect(s().history.map((c) => c.survived)).toEqual([true, false, false]);
  });
});

describe("small things", () => {
  it("offers three different ideas, or takes your own", () => {
    s().startGame();
    s().open();
    expect(new Set(s().options).size).toBe(3);
    const before = s().options;
    s().moreOptions();
    expect(s().options.some((o) => before.includes(o))).toBe(false);
    s().pick("   ");
    expect(s().phase).toBe("pick");
    s().pick("  a goat   on a boat. ");
    expect(s().phrase).toBe("a goat on a boat");
  });

  it("won't take an empty guess or move on before the whole chain is shown", () => {
    s().startGame();
    s().open();
    s().pick("a cow");
    s().submitDrawing();
    s().open();
    s().submitGuess("  ");
    expect(s().phase).toBe("guess");
    s().submitGuess("dog");
    s().open();
    s().submitDrawing();
    s().open();
    s().submitGuess("cat");
    s().judge(true);
    expect(s().survived).toBeNull();
    s().next();
    expect(s().phase).toBe("reveal");
  });

  it("keeps playing when the browser has no room to save", () => {
    const full = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("full", "QuotaExceededError");
    });
    expect(() => s().startGame()).not.toThrow();
    expect(s().phase).toBe("handoff");
    full.mockRestore();
  });

  it("has ideas that are all short and different", () => {
    const all = phraseBank.packs.flatMap((p) => p.prompts);
    expect(all.length).toBeGreaterThan(100);
    expect(new Set(all.map((t) => t.toLowerCase())).size).toBe(all.length);
    for (const t of all) expect(t.length, t).toBeLessThanOrEqual(50);
  });

  it("shrinks a drawing without losing either end of a line", () => {
    const small = shrinkSketch(line);
    expect(small.strokes[0].points).toEqual([1, 3, 40, 51]);
    expect(strokePath(small.strokes[0])).toBe("M1 3L40 51");
    expect(strokePath({ color: "#000", width: 4, points: [5, 5] })).toBe("M5 5l0 0");
    expect(shrinkSketch([]).box).toBeNull();
  });
});
