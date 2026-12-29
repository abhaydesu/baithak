import { describe, expect, it } from "vitest";

import { nameBank } from "./names";
import { nodReader, upVector, wordTurn } from "./tilt";

/* Browser angles: beta is the lean towards or away from you, gamma the roll. */
const upright = { beta: 90, gamma: 0 };
const flatFaceUp = { beta: 0, gamma: 0 };
const flatFaceDown = { beta: 180, gamma: 0 };
/** On its side with the right edge up, and the other way round. */
const rightEdgeUp = { beta: 0, gamma: -90 };
const leftEdgeUp = { beta: 0, gamma: 90 };
/** Right edge up, nodding by some degrees. Browsers flip both angles as the screen starts to face the floor. */
const sideways = (nod: number) => (nod > 0 ? { beta: 180, gamma: 90 - nod } : { beta: 0, gamma: -(90 + nod) });

describe("which way is up", () => {
  it("knows the screen's direction however the phone is held", () => {
    expect(upVector(flatFaceUp)!.z).toBeCloseTo(1);
    expect(upVector(flatFaceDown)!.z).toBeCloseTo(-1);
    for (const r of [upright, rightEdgeUp, leftEdgeUp]) expect(upVector(r)!.z).toBeCloseTo(0);
    expect(upVector({ beta: null, gamma: null })).toBeNull();
  });

  it("turns the words for a phone on its side", () => {
    expect(wordTurn(upright)).toBe(0);
    expect(wordTurn(rightEdgeUp)).toBe(90);
    expect(wordTurn(leftEdgeUp)).toBe(-90);
    expect(wordTurn(flatFaceUp)).toBeNull();
    // A nod must never flip the words over.
    for (const nod of [-80, -50, -25, -1, 1, 25, 50, 80]) expect([90, null]).toContain(wordTurn(sideways(nod)));
    expect(wordTurn(sideways(25))).toBe(90);
  });
});

describe("nods", () => {
  it("counts down as right and up as pass, once each", () => {
    const read = nodReader();
    expect(read(sideways(0))).toBeNull();
    expect(read(sideways(50))).toBe("right");
    expect(read(sideways(60))).toBeNull();
    expect(read(sideways(25))).toBeNull();
    expect(read(sideways(55))).toBeNull();
    expect(read(sideways(5))).toBeNull();
    expect(read(sideways(-50))).toBe("pass");
  });

  it("works upright too", () => {
    const read = nodReader();
    read(upright);
    expect(read({ beta: 140, gamma: 0 })).toBe("right");
    read(upright);
    expect(read({ beta: 40, gamma: 0 })).toBe("pass");
  });

  it("ignores a phone that starts on the table, small wobbles, and no sensor", () => {
    const read = nodReader();
    expect(read(flatFaceUp)).toBeNull();
    expect(read(flatFaceDown)).toBeNull();
    read(upright);
    expect(read({ beta: 110, gamma: 3 })).toBeNull();
    expect(read({ beta: null, gamma: null })).toBeNull();
  });
});

it("has plenty of names, with no repeats", () => {
  const all = nameBank.packs.flatMap((p) => p.prompts);
  expect(all.length).toBeGreaterThan(250);
  expect(new Set(all.map((n) => n.toLowerCase())).size).toBe(all.length);
  for (const n of all) expect(n.length, n).toBeLessThanOrEqual(32);
});
