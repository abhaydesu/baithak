import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildScalePool, pointsFor, randomTarget, spectrumPacks } from "@/lib/spectrum/prompts";
import { callerScores, callingTeam, currentTeam, targetSide, teamScore, useSpectrum } from "./spectrumStore";

const initial = useSpectrum.getState();
beforeEach(() => {
  useSpectrum.setState(initial, true);
  localStorage.clear();
  vi.restoreAllMocks();
});
const s = () => useSpectrum.getState();

/** Plays one turn: target set by hand, needle placed, optional call. */
function playTurn(target: number, needle: number, call?: "left" | "right") {
  s().revealSecret();
  useSpectrum.setState({ target });
  s().hideSecret();
  s().setNeedle(needle);
  s().lockIn();
  if (s().phase === "call") s().callSide(call ?? "left");
  expect(s().phase).toBe("reveal");
  s().nextTurn();
}

describe("spectrum scoring", () => {
  it("scores 4, 3, 2 or 0 by distance from the target", () => {
    expect(pointsFor(50, 50)).toBe(4);
    expect(pointsFor(50, 53)).toBe(4);
    expect(pointsFor(50, 54)).toBe(3);
    expect(pointsFor(50, 42)).toBe(3);
    expect(pointsFor(50, 63)).toBe(2);
    expect(pointsFor(50, 64)).toBe(0);
  });

  it("keeps targets on the dial", () => {
    expect(randomTarget(() => 0)).toBe(5);
    expect(randomTarget(() => 1)).toBe(95);
  });

  it("gives the caller a point only for the right side, and never on a bullseye", () => {
    expect(targetSide(30, 50)).toBe("left");
    expect(targetSide(70, 50)).toBe("right");
    expect(targetSide(50, 50)).toBeNull();
    expect(callerScores(30, 50, "left")).toBe(true);
    expect(callerScores(30, 50, "right")).toBe(false);
    expect(callerScores(51, 50, "right")).toBe(false);
    expect(callerScores(30, 50, null)).toBe(false);
  });

  it("builds a pool from the chosen packs, without duplicates", () => {
    const all = buildScalePool(spectrumPacks.map((p) => p.id));
    expect(all.length).toBeGreaterThan(80);
    expect(new Set(all.map((x) => `${x.left}|${x.right}`)).size).toBe(all.length);
    expect(buildScalePool(["desi"]).every((x) => x.packId === "desi")).toBe(true);
  });
});

describe("spectrum game flow", () => {
  it("plays turns, awards dial and call points, and ends the game", () => {
    s().updateSettings({ turnsPerTeam: 1 });
    s().startGame();
    expect(s().phase).toBe("handoff");
    const [a, b] = s().teams;

    // Team A lands 3 points; team B calls the right side.
    expect(currentTeam(s()).id).toBe(a.id);
    expect(callingTeam(s()).id).toBe(b.id);
    playTurn(60, 55, "right");
    expect(teamScore(s().teams[0], s().history)).toBe(3);
    expect(teamScore(s().teams[1], s().history)).toBe(1);

    // Team B hits the bullseye: no call, straight to the reveal.
    playTurn(20, 20);
    expect(s().phase).toBe("gameover");
    expect(teamScore(s().teams[1], s().history)).toBe(5);
  });

  it("hides the target before the team can touch the dial", () => {
    s().startGame();
    s().setNeedle(10);
    expect(s().needle).toBe(50);
    s().revealSecret();
    expect(s().phase).toBe("secret");
    s().setNeedle(10);
    expect(s().needle).toBe(50);
    s().hideSecret();
    s().setNeedle(140);
    expect(s().needle).toBe(100);
  });

  it("allows one card swap per turn", () => {
    s().startGame();
    s().revealSecret();
    const first = s().scale;
    s().swapCard();
    expect(s().scale).not.toEqual(first);
    const second = s().scale;
    s().swapCard();
    expect(s().scale).toEqual(second);
  });

  it("skips the call when it's switched off", () => {
    s().updateSettings({ leftRight: false });
    s().startGame();
    s().revealSecret();
    useSpectrum.setState({ target: 80 });
    s().hideSecret();
    s().lockIn();
    expect(s().phase).toBe("reveal");
  });

  it("counts a revealed turn when the game is ended early", () => {
    s().startGame();
    s().revealSecret();
    useSpectrum.setState({ target: 50 });
    s().hideSecret();
    s().lockIn();
    s().endGame();
    expect(s().phase).toBe("gameover");
    expect(s().history).toHaveLength(1);
    expect(s().history[0].points).toBe(4);
  });
});
