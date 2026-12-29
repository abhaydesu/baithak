import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { guesser, scoreOf, totalTurns, useWhoAmI } from "./whoamiStore";

const initial = useWhoAmI.getState();
beforeEach(() => {
  vi.useFakeTimers();
  useWhoAmI.setState(initial, true);
  localStorage.clear();
});
afterEach(() => vi.useRealTimers());
const s = () => useWhoAmI.getState();
const ids = () => s().players.map((p) => p.id);

function turn(...answers: boolean[]) {
  s().begin();
  s().go();
  answers.forEach((a) => s().answer(a));
  s().finishTurn();
}

it("shows no name until the countdown is over", () => {
  s().startGame();
  s().begin();
  expect(s().name).toBeNull();
  s().answer(true);
  expect(s().answers).toEqual([]);
  s().go();
  expect(s().name).toBeTruthy();
  const { endsAt } = s();
  s().go();
  expect(s().endsAt).toBe(endsAt);
});

it("scores right answers, and lists the last name in case it was shouted on the buzzer", () => {
  s().startGame();
  turn(true, false, true);
  expect(s().answers.map((a) => a.right)).toEqual([true, false, true, false]);
  expect(new Set(s().answers.map((a) => a.name)).size).toBe(4);
  s().toggleAnswer(3);
  s().next();
  expect(scoreOf(s().history, ids()[0])).toBe(3);
  expect(guesser(s())!.id).toBe(ids()[1]);
});

it("ignores answers after the time is up", () => {
  s().startGame();
  s().begin();
  s().go();
  vi.advanceTimersByTime(60_001);
  s().answer(true);
  expect(s().answers).toEqual([]);
});

it("ends after everyone's turns", () => {
  s().startGame();
  expect(totalTurns(s())).toBe(8);
  for (let i = 0; i < 8; i++) {
    turn(true);
    s().next();
  }
  expect(s().phase).toBe("gameover");
  expect(ids().map((id) => scoreOf(s().history, id))).toEqual([2, 2, 2, 2]);
});

it("keeps a finished turn when the game is ended early, and drops an open one", () => {
  s().startGame();
  turn(true);
  s().endGame();
  expect(scoreOf(s().history, ids()[0])).toBe(1);
  s().rematch();
  s().begin();
  s().go();
  s().answer(true);
  s().endGame();
  expect(s().history).toEqual([]);
});
