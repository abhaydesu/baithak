import { beforeEach, describe, expect, it } from "vitest";

import { AFTER_DARK_ID, defaultPrompts, promptPool } from "@/lib/prompts";
import { ratherBank, sidesOf } from "@/lib/rather/prompts";
import { convertsTo, mindsChanged, pairs, payers, timesPaid, useRather } from "./ratherStore";

const initial = useRather.getState();
beforeEach(() => {
  useRather.setState(initial, true);
  localStorage.clear();
});
const s = () => useRather.getState();
const ids = () => s().players.map((p) => p.id);

/** One card, with these seats on the pink side. */
function sides(...seats: number[]) {
  s().begin();
  seats.forEach((i) => s().toggleSide(ids()[i]));
  s().lockSides();
}

describe("cards", () => {
  it("always has two short choices, no repeats, and After dark off", () => {
    const all = [...ratherBank.packs, ratherBank.afterDark!].flatMap((p) => p.prompts);
    expect(all.length).toBeGreaterThan(150);
    expect(new Set(all.map((t) => t.toLowerCase())).size).toBe(all.length);
    expect(promptPool(ratherBank, defaultPrompts(ratherBank)).some((c) => c.packId === AFTER_DARK_ID)).toBe(false);
    for (const t of all) {
      expect(t.split(" | "), t).toHaveLength(2);
      for (const side of sidesOf(t)) {
        expect(side, t).toMatch(/^[a-z]/);
        expect(side, t).not.toMatch(/[.?]$/);
        expect(side.length, t).toBeLessThanOrEqual(75);
      }
    }
  });

  it("reads the ways people type a choice", () => {
    expect(ratherBank.clean("Would you rather fly or be invisible?")).toBe("fly | be invisible");
    expect(ratherBank.clean("tea / coffee")).toBe("tea | coffee");
    expect(ratherBank.clean("dogs or cats | birds")).toBe("dogs or cats | birds");
    expect(ratherBank.clean("a, or b or c")).toBe("a | b or c");
    expect(ratherBank.clean("work for more orders")).toBe("");
    expect(ratherBank.clean("just one thing")).toBe("");
    expect(ratherBank.clean("this or ")).toBe("");
  });
});

describe("quick", () => {
  beforeEach(() => s().startGame());

  it("makes the smaller side pay", () => {
    sides(0);
    expect(s().phase).toBe("result");
    expect(payers(s().players, s())).toEqual([ids()[0]]);
    s().next();
    sides(0, 1, 2);
    expect(payers(s().players, s())).toEqual([ids()[3]]);
    s().next();
    expect(timesPaid(s().players, s().history, ids()[0])).toBe(1);
  });

  it("makes everyone pay when level, and nobody when all agree", () => {
    sides(0, 1);
    expect(payers(s().players, s())).toHaveLength(4);
    s().next();
    sides();
    expect(payers(s().players, s())).toEqual([]);
    s().next();
    sides(0, 1, 2, 3);
    expect(payers(s().players, s())).toEqual([]);
  });

  it("knows who thinks alike once there are enough cards", () => {
    sides(0, 1);
    s().next();
    sides(0, 1);
    s().next();
    expect(pairs(s().players, s().history)).toBeNull();
    sides(0, 1, 2);
    s().next();
    const p = pairs(s().players, s().history)!;
    expect(p.alike).toEqual({ ids: [ids()[0], ids()[1]], same: 3 });
    expect(p.apart).toEqual({ ids: [ids()[0], ids()[3]], same: 0 });
  });
});

describe("debate", () => {
  beforeEach(() => {
    s().updateSettings({ mode: "debate" });
    s().startGame();
  });

  it("gives each side a speech, then counts who moved", () => {
    sides(0, 1);
    expect(s().phase).toBe("speak");
    expect(s().speakers).toEqual([ids()[0], ids()[2]]);
    s().startSpeech();
    expect(s().endsAt).toBeGreaterThan(Date.now());
    s().endSpeech();
    expect(s().speech).toBe(1);
    expect(s().endsAt).toBeNull();
    s().endSpeech();
    expect(s().phase).toBe("switch");
    s().toggleSwitched(ids()[0]);
    expect(s().switched).toEqual([]);
    s().toggleSwitched(ids()[3]);
    s().showResult();
    expect([convertsTo(s(), 0), convertsTo(s(), 1)]).toEqual([1, 0]);
    s().next();
    expect(mindsChanged(s().history, ids()[0])).toBe(1);
    expect(mindsChanged(s().history, ids()[2])).toBe(0);
    // Whoever has spoken least goes next.
    sides(0, 1);
    expect(s().speakers).toEqual([ids()[1], ids()[3]]);
  });

  it("has nothing to argue about when everyone agrees", () => {
    sides();
    expect(s().phase).toBe("result");
    expect(s().speakers).toBeNull();
    s().redo();
    expect(s().phase).toBe("sides");
  });

  it("only counts a card that was finished when the game is ended", () => {
    sides(0);
    s().endGame();
    expect(s().history).toEqual([]);
    expect(s().endsAt).toBeNull();
  });
});
