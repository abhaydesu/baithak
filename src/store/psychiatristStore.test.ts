import { beforeEach, describe, expect, it } from "vitest";

import { psychiatristBank, psychiatristCount } from "@/lib/psychiatrist/quirks";
import { guessesLeft, psychiatrist, totalRounds, usePsychiatrist } from "./psychiatristStore";

const initial = usePsychiatrist.getState();

beforeEach(() => {
  localStorage.clear();
  usePsychiatrist.setState(initial, true);
});

describe("psychiatrist quirks", () => {
  it("has at least 90 unique non-empty quirks across packs", () => {
    expect(psychiatristCount).toBeGreaterThanOrEqual(90);
    const all = psychiatristBank.packs.flatMap((p) => p.prompts);
    const seen = new Set(all.map((q) => q.toLowerCase()));
    expect(seen.size).toBe(all.length);
    for (const q of all) expect(q.length).toBeGreaterThan(10);
  });
});

describe("psychiatrist store", () => {
  it("runs a full turn where the psychiatrist cracks the quirk (+2)", () => {
    usePsychiatrist.getState().startGame();
    const s0 = usePsychiatrist.getState();
    expect(s0.phase).toBe("leave");
    expect(totalRounds(s0)).toBe(s0.players.length);
    const doc = psychiatrist(s0)!;

    usePsychiatrist.getState().showBriefing();
    expect(usePsychiatrist.getState().phase).toBe("briefing");
    const firstCard = usePsychiatrist.getState().card!.text;
    usePsychiatrist.getState().swapQuirk();
    expect(usePsychiatrist.getState().card!.text).not.toBe(firstCard);

    usePsychiatrist.getState().startSession();
    expect(usePsychiatrist.getState().phase).toBe("session");
    expect(guessesLeft(usePsychiatrist.getState())).toBe(3);

    usePsychiatrist.getState().wrongGuess();
    expect(guessesLeft(usePsychiatrist.getState())).toBe(2);

    usePsychiatrist.getState().guessedIt();
    const v = usePsychiatrist.getState();
    expect(v.phase).toBe("verdict");
    expect(v.outcome).toBe("guessed");
    expect(v.players.find((p) => p.id === doc.id)?.score).toBe(2);
    expect(v.players.filter((p) => p.id !== doc.id).every((p) => p.score === 0)).toBe(true);
  });

  it("awards +1 to each patient when the psychiatrist runs out of guesses", () => {
    usePsychiatrist.getState().updateSettings({ maxGuesses: 3, rounds: 1 });
    usePsychiatrist.getState().startGame();
    const doc = psychiatrist(usePsychiatrist.getState())!;

    usePsychiatrist.getState().showBriefing();
    usePsychiatrist.getState().startSession();
    usePsychiatrist.getState().wrongGuess();
    usePsychiatrist.getState().wrongGuess();
    expect(usePsychiatrist.getState().phase).toBe("session");
    usePsychiatrist.getState().wrongGuess();

    const v = usePsychiatrist.getState();
    expect(v.phase).toBe("verdict");
    expect(v.outcome).toBe("out-of-guesses");
    expect(v.players.find((p) => p.id === doc.id)?.score).toBe(0);
    expect(v.players.filter((p) => p.id !== doc.id).every((p) => p.score === 1)).toBe(true);
  });

  it("supports unlimited guesses, give up, and ends cleanly after all turns", () => {
    usePsychiatrist.getState().updateSettings({ maxGuesses: 0, rounds: 1 });
    usePsychiatrist.getState().startGame();
    const count = totalRounds(usePsychiatrist.getState());

    for (let i = 0; i < count; i++) {
      usePsychiatrist.getState().showBriefing();
      usePsychiatrist.getState().startSession();
      expect(guessesLeft(usePsychiatrist.getState())).toBeNull();
      usePsychiatrist.getState().wrongGuess();
      usePsychiatrist.getState().giveUp();
      expect(usePsychiatrist.getState().phase).toBe("verdict");
      usePsychiatrist.getState().nextTurn();
    }
    expect(usePsychiatrist.getState().phase).toBe("gameover");
    expect(usePsychiatrist.getState().history).toHaveLength(count);
  });
});
