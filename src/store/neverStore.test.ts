import { beforeEach, describe, expect, it } from "vitest";

import { neverBank } from "@/lib/never/statements";
import { AFTER_DARK_ID, CUSTOM_ID, defaultPrompts, promptPool } from "@/lib/prompts";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { doneCount, fingersLeft, outOfFingers, useNever } from "./neverStore";

const DEFAULT_PACK_IDS = defaultPrompts(neverBank).packs;
const initial = useNever.getState();
beforeEach(() => {
  useNever.setState(initial, true);
  localStorage.clear();
});
const s = () => useNever.getState();
const ids = () => s().players.map((p) => p.id);

/** Plays one card, with these seats owning up. */
function playCard(...seats: number[]) {
  seats.forEach((i) => s().togglePicked(ids()[i]));
  s().showResult();
  expect(s().phase).toBe("result");
  s().next();
}

describe("statements", () => {
  it("has plenty, with no repeats, and keeps After dark out of the default", () => {
    const all = [...neverBank.packs, neverBank.afterDark!].flatMap((p) => p.prompts);
    expect(all.length).toBeGreaterThan(200);
    expect(new Set(all.map((t) => t.toLowerCase())).size).toBe(all.length);
    const byDefault = promptPool(neverBank, defaultPrompts(neverBank));
    expect(byDefault.some((c) => c.packId === AFTER_DARK_ID)).toBe(false);
    // They finish a sentence, so no capitals (bar names) and no full stop.
    for (const t of all) {
      expect(t, t).toMatch(/^[a-z“]/);
      expect(t, t).not.toMatch(/\.$/);
      expect(t.length, t).toBeLessThanOrEqual(90);
    }
  });

  it("drops the opening words people type out", () => {
    expect(neverBank.clean(" Never have I ever… lost my keys ")).toBe("lost my keys");
    expect(neverBank.clean("I've never been to Goa")).toBe("been to Goa");
    expect(neverBank.clean("nevermind the rest")).toBe("nevermind the rest");
    expect(neverBank.clean("never have i ever")).toBe("");
  });
});

describe("playing with fingers", () => {
  beforeEach(() => {
    s().updateSettings({ fingers: 5 });
    s().startGame();
  });

  it("takes a finger from whoever owned up, and ends when one runs out", () => {
    for (let i = 0; i < 4; i++) playCard(0, 1);
    playCard(2);
    expect(ids().map((id) => fingersLeft(s(), id))).toEqual([1, 1, 4, 5]);
    s().togglePicked(ids()[0]);
    s().showResult();
    expect(outOfFingers(s()).map((p) => p.id)).toEqual([ids()[0]]);
    s().next();
    expect(s().phase).toBe("gameover");
    expect(s().history).toHaveLength(6);
    expect(fingersLeft(s(), ids()[0])).toBe(0);
  });

  it("lets a wrong tap be fixed before it counts", () => {
    s().togglePicked(ids()[0]);
    s().showResult();
    s().backToCard();
    expect(s().picked).toEqual([ids()[0]]);
    s().togglePicked(ids()[0]);
    s().togglePicked(ids()[1]);
    s().showResult();
    s().next();
    expect(ids().map((id) => doneCount(s(), id))).toEqual([0, 1, 0, 0]);
  });

  it("asks someone who owned up for the story, and shares stories out", () => {
    s().togglePicked("nobody");
    s().showResult();
    expect(s().tellerId).toBeNull();
    s().next();
    for (let i = 0; i < 4; i++) playCard(0, 1);
    const tellers = s().history.flatMap((h) => h.tellerId ?? []);
    expect(tellers.filter((id) => id === ids()[0])).toHaveLength(2);
    expect(tellers.filter((id) => id === ids()[1])).toHaveLength(2);
  });

  it("skips without counting, and clears the taps", () => {
    const before = s().card?.text;
    s().togglePicked(ids()[0]);
    s().skip();
    expect(s().card?.text).not.toBe(before);
    expect(s().picked).toEqual([]);
    expect(s().history).toHaveLength(0);
  });

  it("counts an answered card when ended early, but not an open one", () => {
    s().togglePicked(ids()[0]);
    s().showResult();
    s().endGame();
    expect(s().history).toHaveLength(1);
    s().rematch();
    s().togglePicked(ids()[0]);
    s().endGame();
    expect(s().history).toHaveLength(0);
  });
});

describe("other ways to play", () => {
  it("never ends on its own in Sips", () => {
    s().updateSettings({ mode: "sips", fingers: 5 });
    s().startGame();
    for (let i = 0; i < 12; i++) playCard(0);
    expect(s().phase).toBe("card");
    expect(doneCount(s(), ids()[0])).toBe(12);
  });

  it("goes straight from card to card without names", () => {
    s().updateSettings({ mode: "cards" });
    s().startGame();
    s().showResult();
    expect(s().phase).toBe("card");
    s().next();
    s().next();
    s().endGame();
    expect(s().history).toHaveLength(3);
  });

  it("doesn't repeat a card until the packs run out, then says so", () => {
    s().updateSettings({ mode: "cards", packs: ["travel"] });
    s().startGame();
    const size = neverBank.packs.find((p) => p.id === "travel")!.prompts.length;
    const seen = [s().card!.text];
    for (let i = 1; i < size; i++) {
      s().next();
      seen.push(s().card!.text);
    }
    expect(new Set(seen).size).toBe(size);
    expect(s().notice).toBeNull();
    s().next();
    expect(s().notice).toMatch(/reshuffled/);
    expect(s().card!.text).not.toBe(seen.at(-1));
  });

  it("plays your own statements, even just one", () => {
    s().setCustom(["Never have I ever lost Kabir's keys", "", "  Lost Kabir's keys "]);
    expect(s().settings.custom).toEqual(["lost Kabir's keys"]);
    expect(s().settings.packs).toContain(CUSTOM_ID);
    // Switched off by hand, it stays off while they keep typing.
    s().togglePack(CUSTOM_ID);
    s().setCustom(["lost Kabir's keys", "cancelled Goa"]);
    expect(s().settings.packs).not.toContain(CUSTOM_ID);

    s().updateSettings({ packs: [CUSTOM_ID], custom: ["cancelled Goa"], mode: "cards" });
    s().startGame();
    s().next();
    expect(s().card?.text).toBe("cancelled Goa");
    s().setCustom([]);
    expect(s().settings.packs).toEqual(DEFAULT_PACK_IDS);
  });

  it("survives a refresh in the middle of a card", async () => {
    s().startGame();
    s().togglePicked(ids()[1]);
    const saved = localStorage.getItem(STORAGE_KEYS.never)!;
    const card = s().card;
    const picked = s().picked;
    useNever.setState(initial, true);
    localStorage.setItem(STORAGE_KEYS.never, saved);
    await useNever.persist.rehydrate();
    expect(s().phase).toBe("card");
    expect(s().card).toEqual(card);
    expect(s().picked).toEqual(picked);
  });
});
