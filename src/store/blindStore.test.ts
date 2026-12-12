import { beforeEach, describe, expect, it } from "vitest";

import { blindTopics } from "@/lib/blind/topics";
import { placer, upNext, useBlind } from "./blindStore";

const initial = useBlind.getState();
beforeEach(() => {
  useBlind.setState(initial, true);
  localStorage.clear();
});
const s = () => useBlind.getState();

describe("blind ranking topics", () => {
  it("has ten distinct things in every topic, and unique ids", () => {
    for (const t of blindTopics) {
      expect(t.items, t.title).toHaveLength(10);
      expect(new Set(t.items).size, t.title).toBe(10);
    }
    expect(new Set(blindTopics.map((t) => t.id)).size).toBe(blindTopics.length);
  });
});

describe("blind ranking flow", () => {
  it("places things one at a time into empty slots only", () => {
    s().startGame();
    expect(s().phase).toBe("ranking");
    const first = upNext(s().round)!;
    s().place(3);
    expect(s().round!.slots[3]).toBe(first);
    // A taken slot can't be reused.
    const second = upNext(s().round)!;
    s().place(3);
    expect(s().round!.slots[3]).toBe(first);
    expect(upNext(s().round)).toBe(second);
    s().place(99);
    expect(s().round!.placed).toBe(1);
  });

  it("finishes the list, moves to the next topic, and keeps the history", () => {
    s().updateSettings({ size: 5 });
    s().startGame();
    const title = s().round!.title;
    for (let i = 0; i < 5; i++) s().place(i);
    expect(s().phase).toBe("done");
    expect(s().round!.slots.every(Boolean)).toBe(true);
    s().nextRound();
    expect(s().phase).toBe("ranking");
    expect(s().round!.title).not.toBe(title);
    expect(s().history).toHaveLength(1);
    expect(s().history[0].slots).toHaveLength(5);
  });

  it("undoes one wrong tap, even from the finished list", () => {
    s().updateSettings({ size: 5 });
    s().startGame();
    for (let i = 0; i < 5; i++) s().place(i);
    s().undo();
    expect(s().phase).toBe("ranking");
    expect(s().round!.slots[4]).toBeNull();
    s().undo();
    expect(s().round!.placed).toBe(4);
  });

  it("only allows a different topic before anything is placed", () => {
    s().startGame();
    const title = s().round!.title;
    s().skipTopic();
    expect(s().round!.title).not.toBe(title);
    s().place(0);
    const now = s().round!.title;
    s().skipTopic();
    expect(s().round!.title).toBe(now);
  });

  it("rotates who places in take-turns mode", () => {
    s().updateSettings({ mode: "turns" });
    s().setPlayers(["Asha", "Ravi"]);
    s().startGame();
    expect(placer(s())).toBe("Asha");
    s().place(0);
    expect(placer(s())).toBe("Ravi");
    s().place(1);
    expect(placer(s())).toBe("Asha");
  });

  it("keeps a finished list when the game ends, and drops a half-done one", () => {
    s().updateSettings({ size: 5 });
    s().startGame();
    for (let i = 0; i < 5; i++) s().place(i);
    s().endGame();
    expect(s().phase).toBe("gameover");
    expect(s().history).toHaveLength(1);

    s().startGame();
    s().place(0);
    s().endGame();
    expect(s().history).toHaveLength(0);
  });
});
