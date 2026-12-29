import { beforeEach, describe, expect, it } from "vitest";

import { likelyBank } from "@/lib/likely/prompts";
import { AFTER_DARK_ID, defaultPrompts, promptPool } from "@/lib/prompts";
import { isLastCard, titlesOf, useLikely, voter, votesFor, winnersOf } from "./likelyStore";

const initial = useLikely.getState();
beforeEach(() => {
  useLikely.setState(initial, true);
  localStorage.clear();
});
const s = () => useLikely.getState();
const ids = () => s().players.map((p) => p.id);

describe("cards", () => {
  it("has plenty, with no repeats, and keeps After dark out of the default", () => {
    const all = [...likelyBank.packs, likelyBank.afterDark!].flatMap((p) => p.prompts);
    expect(all.length).toBeGreaterThan(180);
    expect(new Set(all.map((t) => t.toLowerCase())).size).toBe(all.length);
    expect(promptPool(likelyBank, defaultPrompts(likelyBank)).some((c) => c.packId === AFTER_DARK_ID)).toBe(false);
    // They finish "Who's most likely to…".
    for (const t of all) {
      expect(t, t).toMatch(/^[a-z“]/);
      expect(t, t).not.toMatch(/[.?]$/);
      expect(t.length, t).toBeLessThanOrEqual(90);
    }
  });

  it("drops the opening words people type out", () => {
    expect(likelyBank.clean("Who's most likely to lose their keys?")).toBe("lose their keys");
    expect(likelyBank.clean("Most likely to… sing at dinner")).toBe("sing at dinner");
    expect(likelyBank.clean("who is most likely to")).toBe("");
  });
});

describe("pointing", () => {
  beforeEach(() => s().startGame());

  it("gives the card to whoever is tapped, and allows a tie or nobody", () => {
    s().begin();
    expect(s().phase).toBe("point");
    s().togglePicked(ids()[2]);
    s().togglePicked(ids()[0]);
    s().showResult();
    expect(winnersOf(s())).toEqual([ids()[0], ids()[2]]);
    const text = s().card!.text;
    s().next();
    expect(titlesOf(s().history, ids()[2])).toEqual([text]);
    expect(s().picked).toEqual([]);

    s().begin();
    s().showResult();
    expect(winnersOf(s())).toEqual([]);
    s().next();
    expect(s().history).toHaveLength(2);
  });

  it("keeps the taps when going back to fix one", () => {
    s().begin();
    s().togglePicked(ids()[1]);
    s().showResult();
    s().redo();
    expect(s().phase).toBe("point");
    expect(s().picked).toEqual([ids()[1]]);
  });

  it("stops after the chosen number of cards", () => {
    for (let i = 0; i < 10; i++) {
      expect(isLastCard(s())).toBe(i === 9);
      s().begin();
      s().showResult();
      s().next();
    }
    expect(s().phase).toBe("gameover");
    expect(s().history).toHaveLength(10);
    expect(new Set(s().history.map((h) => h.text)).size).toBe(10);
  });

  it("counts a decided card when the game is ended early, but not an open one", () => {
    s().begin();
    s().togglePicked(ids()[0]);
    s().endGame();
    expect(s().history).toHaveLength(0);
    s().rematch();
    s().begin();
    s().togglePicked(ids()[0]);
    s().showResult();
    s().endGame();
    expect(s().history).toHaveLength(1);
    s().endGame();
    expect(s().history).toHaveLength(1);
  });
});

describe("voting in secret", () => {
  beforeEach(() => {
    s().updateSettings({ mode: "secret", cards: null });
    s().startGame();
    s().begin();
  });

  it("asks everyone once, then counts", () => {
    const [a, b, c] = ids();
    expect(voter(s())?.id).toBe(a);
    [b, c, b, a].forEach((id) => s().castVote(id));
    expect(s().phase).toBe("result");
    expect(votesFor(s().votes, b)).toBe(2);
    expect(winnersOf(s())).toEqual([b]);
    s().castVote(c);
    expect(s().votes).toHaveLength(4);
  });

  it("doesn't save who voted for whom, and can be voted again", () => {
    const [a, b, c, d] = ids();
    [d, c, b, a].forEach((id) => s().castVote(id));
    expect(winnersOf(s())).toHaveLength(4);
    s().redo();
    expect(s().votes).toEqual([]);
    [d, a, d, a].forEach((id) => s().castVote(id));
    s().next();
    expect(s().history[0].votes).toEqual([...s().history[0].votes].sort());
    expect(s().history[0].winners).toEqual([a, d]);
  });

  it("ignores votes for people who aren't playing", () => {
    s().castVote("nobody");
    expect(s().votes).toEqual([]);
  });
});

it("just deals cards in Cards only", () => {
  s().updateSettings({ mode: "cards" });
  s().startGame();
  s().begin();
  expect(s().phase).toBe("card");
  s().next();
  expect(s().history).toHaveLength(1);
  const before = s().card!.text;
  s().skip();
  expect(s().card!.text).not.toBe(before);
  expect(s().history).toHaveLength(1);
});
