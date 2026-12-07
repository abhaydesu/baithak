import { describe, expect, it } from "vitest";

import { CAST } from "./Crowd";
import { apart, stroll, type Room, type Walker } from "./stroll";

/** A repeatable stand-in for Math.random */
function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

const start = (): Walker[] =>
  CAST.map((c, i) => ({ x: c.x, y: c.y, tx: c.x, ty: c.y, rest: 0.1 + i * 0.3, speed: c.speed, walking: false }));

describe("stroll", () => {
  it.each<[string, Room]>([
    ["phone", { w: 3.6, h: 3.4 }],
    ["desktop", { w: 5, h: 6 }],
  ])("keeps everyone apart and uses the whole %s room", (_, room) => {
    const walkers = start();
    const random = seeded(7);
    const seen = walkers.map((w) => ({ x0: w.x, x1: w.x, y0: w.y, y1: w.y }));
    let least = Infinity;
    for (let t = 0; t < 60 * 240; t++) {
      stroll(walkers, 1 / 60, room, random);
      walkers.forEach((w, i) => {
        const s = seen[i];
        s.x0 = Math.min(s.x0, w.x);
        s.x1 = Math.max(s.x1, w.x);
        s.y0 = Math.min(s.y0, w.y);
        s.y1 = Math.max(s.y1, w.y);
        for (const o of walkers.slice(i + 1)) least = Math.min(least, apart(w.x, w.y, o.x, o.y, room));
      });
    }
    expect(least).toBeGreaterThan(0.99);
    for (const s of seen) {
      expect(s.x1 - s.x0).toBeGreaterThan(0.6);
      expect(s.y1 - s.y0).toBeGreaterThan(0.6);
    }
  });

  it("stands still while saying hello", () => {
    const walkers = start();
    walkers[0].held = true;
    const { x, y } = walkers[0];
    for (let t = 0; t < 600; t++) stroll(walkers, 1 / 60, { w: 5, h: 6 }, seeded(t + 1));
    expect(walkers[0]).toMatchObject({ x, y, walking: false });
  });
});
