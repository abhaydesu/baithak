import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { paranoiaBank } from "@/lib/paranoia/questions";
import { AFTER_DARK_ID, defaultPrompts, promptPool } from "@/lib/prompts";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { asked, isOut, timesNamed, totalTurns, useParanoia, type Side } from "./paranoiaStore";

const initial = useParanoia.getState();
beforeEach(() => {
  useParanoia.setState(initial, true);
  localStorage.clear();
});
afterEach(() => vi.restoreAllMocks());
const s = () => useParanoia.getState();
const ids = () => s().players.map((p) => p.id);
const land = (side: Side) => vi.spyOn(Math, "random").mockReturnValue(side === "heads" ? 0.1 : 0.9);

/** Opens the question, names the next person round, and calls the coin. */
function turn(call: Side, coin: Side) {
  s().showQuestion();
  const text = s().card!.text;
  const other = ids()[(ids().indexOf(asked(s())!.id) + 1) % ids().length];
  s().nameSomeone(other);
  const spy = land(coin);
  s().callCoin(call);
  spy.mockRestore();
  return { text, other };
}

it("has plenty of questions, all about someone in the room, with After dark off", () => {
  const all = [...paranoiaBank.packs, paranoiaBank.afterDark!].flatMap((p) => p.prompts);
  expect(all.length).toBeGreaterThan(120);
  expect(new Set(all.map((t) => t.toLowerCase())).size).toBe(all.length);
  expect(promptPool(paranoiaBank, defaultPrompts(paranoiaBank)).some((c) => c.packId === AFTER_DARK_ID)).toBe(false);
  for (const t of all) {
    expect(t, t).toMatch(/\bwho/i);
    expect(t, t).toMatch(/\?$/);
    expect(t.length, t).toBeLessThanOrEqual(100);
  }
});

describe("a turn", () => {
  beforeEach(() => s().startGame());

  it("doesn't deal a question until the phone is in the right hands", () => {
    expect(s().phase).toBe("handoff");
    expect(s().card).toBeNull();
    s().showQuestion();
    expect(s().card).not.toBeNull();
  });

  it("won't let you name yourself or a stranger", () => {
    s().showQuestion();
    s().nameSomeone(asked(s())!.id);
    s().nameSomeone("nobody");
    expect(s().phase).toBe("question");
  });

  it("shows the question when they call it right", () => {
    const { text, other } = turn("heads", "heads");
    expect(isOut(s())).toBe(true);
    s().payUp();
    expect(s().paid).toBe(false);
    s().next();
    expect(s().history).toEqual([{ askedId: ids()[0], namedId: other, question: text }]);
    expect(asked(s())!.id).toBe(ids()[1]);
  });

  it("forgets the question when they call it wrong", () => {
    const { text } = turn("heads", "tails");
    expect(isOut(s())).toBe(false);
    s().next();
    expect(s().history[0].question).toBeNull();
    // Not in the save either, except as one of the questions already used.
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.paranoia)!).state;
    expect(JSON.stringify({ ...saved, played: [] })).not.toContain(text);
  });

  it("lets them pay to find out, only if that's allowed", () => {
    const { text } = turn("tails", "heads");
    s().payUp();
    expect(isOut(s())).toBe(true);
    s().next();
    expect(s().history[0].question).toBe(text);

    s().updateSettings({ payToKnow: false });
    turn("tails", "heads");
    s().payUp();
    expect(isOut(s())).toBe(false);
  });

  it("swaps the question on skip, without using up the turn", () => {
    s().showQuestion();
    const before = s().card!.text;
    s().skip();
    expect(s().card!.text).not.toBe(before);
    expect(s().turn).toBe(0);
  });
});

it("ends once everyone has had their questions", () => {
  s().updateSettings({ rounds: 1 });
  s().startGame();
  expect(totalTurns(s())).toBe(4);
  for (let i = 0; i < 4; i++) {
    turn("heads", "heads");
    s().next();
  }
  expect(s().phase).toBe("gameover");
  expect(ids().map((id) => timesNamed(s().history, id))).toEqual([1, 1, 1, 1]);
});

it("ending early keeps a finished turn and drops an unfinished one", () => {
  s().startGame();
  s().showQuestion();
  s().endGame();
  expect(s().history).toEqual([]);
  s().rematch();
  turn("heads", "tails");
  s().endGame();
  expect(s().history).toHaveLength(1);
  expect(s().history[0].question).toBeNull();
  expect(s().card).toBeNull();
});
