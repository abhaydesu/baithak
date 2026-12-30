import { beforeEach, describe, expect, it } from "vitest";

import { oddQuestionBank, oddQuestionCount, splitPair } from "@/lib/oddQuestion/pairs";
import { AFTER_DARK_ID, defaultPrompts, promptPool } from "@/lib/prompts";
import { currentPlayer, questionFor, useOddQuestion } from "./oddQuestionStore";

const initial = useOddQuestion.getState();

beforeEach(() => {
  localStorage.clear();
  useOddQuestion.setState(initial, true);
});

describe("odd question out pairs", () => {
  it("has well-formed distinct pairs and keeps After dark opt-in", () => {
    expect(oddQuestionCount).toBeGreaterThanOrEqual(100);
    const all = [...oddQuestionBank.packs, oddQuestionBank.afterDark!].flatMap((p) => p.prompts);
    const seen = new Set<string>();
    for (const line of all) {
      const [main, odd] = splitPair(line);
      expect(main.length).toBeGreaterThan(5);
      expect(odd.length).toBeGreaterThan(5);
      expect(main.toLowerCase()).not.toBe(odd.toLowerCase());
      seen.add(line.toLowerCase());
    }
    expect(seen.size).toBe(all.length);
    expect(
      promptPool(oddQuestionBank, defaultPrompts(oddQuestionBank)).some((c) => c.packId === AFTER_DARK_ID),
    ).toBe(false);
  });

  it("cleans custom lines and drops malformed or identical pairs", () => {
    expect(oddQuestionBank.clean("How old? | How tall?")).toBe("How old? | How tall?");
    expect(oddQuestionBank.clean("No separator here")).toBe("");
    expect(oddQuestionBank.clean("Same? | same?")).toBe("");
  });
});

describe("odd question out store", () => {
  it("deals one odd question per round, collects typed answers, and awards points on catch", () => {
    useOddQuestion.getState().updateSettings({ rounds: 2, answerMode: "type" });
    useOddQuestion.getState().startGame();

    const s0 = useOddQuestion.getState();
    expect(s0.phase).toBe("handoff");
    expect(s0.oddId).toBeTruthy();
    const [mainQ, oddQ] = splitPair(s0.card!.text);

    // Every player gets either main or odd; exactly one gets odd.
    const seenOdd = s0.players.filter((p) => questionFor(s0, p.id) === oddQ);
    const seenMain = s0.players.filter((p) => questionFor(s0, p.id) === mainQ);
    expect(seenOdd).toHaveLength(1);
    expect(seenMain).toHaveLength(s0.players.length - 1);

    // Each player answers in turn
    for (let i = 0; i < s0.players.length; i++) {
      expect(useOddQuestion.getState().phase).toBe("handoff");
      const p = currentPlayer(useOddQuestion.getState())!;
      useOddQuestion.getState().showQuestion();
      expect(useOddQuestion.getState().phase).toBe("question");
      // Blank answer ignored
      useOddQuestion.getState().submitAnswer("   ");
      expect(useOddQuestion.getState().phase).toBe("question");
      useOddQuestion.getState().submitAnswer(`Ans ${i + 1} for ${p.name}`);
    }

    const rev = useOddQuestion.getState();
    expect(rev.phase).toBe("reveal");
    expect(rev.questionShown).toBe(true);
    expect(Object.keys(rev.answers)).toHaveLength(rev.players.length);

    useOddQuestion.getState().goToVote();
    expect(useOddQuestion.getState().phase).toBe("vote");

    const oddId = useOddQuestion.getState().oddId!;
    useOddQuestion.getState().accuse(oddId);
    const v = useOddQuestion.getState();
    expect(v.phase).toBe("verdict");
    expect(v.history).toHaveLength(1);
    expect(v.history[0].caught).toBe(true);
    for (const p of v.players) {
      expect(p.score).toBe(p.id === oddId ? 0 : 1);
    }
  });

  it("awards +2 to the odd player when the group accuses the wrong person, and works in speak mode", () => {
    useOddQuestion.getState().updateSettings({ rounds: 1, answerMode: "speak" });
    useOddQuestion.getState().startGame();
    const n = useOddQuestion.getState().players.length;
    for (let i = 0; i < n; i++) {
      useOddQuestion.getState().showQuestion();
      useOddQuestion.getState().submitAnswer();
    }
    expect(useOddQuestion.getState().phase).toBe("reveal");
    // In speak mode, main question stays hidden until tapped
    expect(useOddQuestion.getState().questionShown).toBe(false);
    useOddQuestion.getState().goToVote();
    expect(useOddQuestion.getState().phase).toBe("reveal");

    useOddQuestion.getState().revealGroupQuestion();
    useOddQuestion.getState().goToVote();
    expect(useOddQuestion.getState().phase).toBe("vote");

    const oddId = useOddQuestion.getState().oddId!;
    const innocent = useOddQuestion.getState().players.find((p) => p.id !== oddId)!;
    useOddQuestion.getState().accuse(innocent.id);

    const v = useOddQuestion.getState();
    expect(v.history[0].caught).toBe(false);
    expect(v.players.find((p) => p.id === oddId)?.score).toBe(2);
    expect(v.players.find((p) => p.id === innocent.id)?.score).toBe(0);

    useOddQuestion.getState().nextRound();
    expect(useOddQuestion.getState().phase).toBe("gameover");
  });
});
