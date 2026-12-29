import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { useWhoAmI } from "@/store/whoamiStore";
import WhoAmIGame from "./WhoAmIGame";

vi.mock("@/lib/analytics/client", () => ({ track: () => {} }));
vi.mock("@/lib/sfx", () => ({ sfx: new Proxy({}, { get: () => () => {} }) }));

const initial = useWhoAmI.getState();
const device = (computer: boolean) => vi.stubGlobal("matchMedia", () => ({ matches: computer }));
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));
const answers = () => useWhoAmI.getState().answers.map((a) => a.right);
const nodDown = () => {
  for (const beta of [90, 150]) fireEvent(window, Object.assign(new Event("deviceorientation"), { beta, gamma: 0 }));
};

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  useWhoAmI.setState(initial, true);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

async function play() {
  render(<WhoAmIGame />);
  await act(async () => {});
  act(() => useWhoAmI.getState().startGame());
}
function countDown() {
  for (let i = 0; i < 3; i++) wait(850);
}

it("puts the screen behind the guesser on a computer, with arrow keys", async () => {
  device(true);
  await play();
  expect(screen.getByText(/your back to the screen/)).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "No peeking, start" }));
  fireEvent.keyDown(window, { key: "ArrowRight" });
  expect(answers()).toEqual([]);
  countDown();
  fireEvent.keyDown(window, { key: "ArrowRight" });
  fireEvent.keyDown(window, { key: "ArrowRight" });
  expect(answers()).toEqual([true]);
  wait(700);
  fireEvent.keyDown(window, { key: "ArrowRight", repeat: true });
  fireEvent.keyDown(window, { key: "ArrowLeft", altKey: true });
  nodDown();
  expect(answers()).toEqual([true]);
  fireEvent.keyDown(window, { key: "ArrowLeft" });
  expect(answers()).toEqual([true, false]);
});

it("keeps a phone on the forehead, where nodding works", async () => {
  device(false);
  await play();
  await act(async () => fireEvent.click(screen.getByRole("button", { name: "It's on my forehead" })));
  countDown();
  nodDown();
  expect(answers()).toEqual([true]);
});

it("lets you pick, whatever the device", async () => {
  device(true);
  render(<WhoAmIGame />);
  await act(async () => {});
  expect(screen.getByRole("button", { name: "Behind you" }).getAttribute("aria-pressed")).toBe("true");
  fireEvent.click(screen.getByRole("button", { name: "On forehead" }));
  act(() => useWhoAmI.getState().startGame());
  expect(screen.getByRole("button", { name: "It's on my forehead" })).toBeTruthy();
});
