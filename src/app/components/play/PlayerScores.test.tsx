import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { PlayerScoreboard } from "./PlayerScores";

afterEach(cleanup);

const PLAYERS = [
  { id: "p1", name: "Player 1", score: 0 },
  { id: "p2", name: "Player 2", score: 2 },
  { id: "p3", name: "Player 3", score: 1 },
  { id: "p4", name: "Player 4", score: 3 },
  { id: "p5", name: "Player 5", score: 0 },
];

describe("PlayerScoreboard", () => {
  it("highlights the active player with their own regular's tone", () => {
    const { rerender } = render(
      <PlayerScoreboard
        players={PLAYERS}
        activeId="p1"
        round={1}
        rounds={3}
        muted={false}
        onToggleMuted={() => {}}
        onAdjust={() => {}}
        onEnd={() => {}}
      />,
    );

    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveAttribute("aria-current", "true");
    expect(items[0].className).toContain("tone-blue");
    expect(items[0].className).not.toContain("tone-pink");
    expect(items[1].className).toContain("tone-white");
    expect(items[1].className).toContain("opacity-75");

    rerender(
      <PlayerScoreboard
        players={PLAYERS}
        activeId="p3"
        round={1}
        rounds={3}
        muted={false}
        onToggleMuted={() => {}}
        onAdjust={() => {}}
        onEnd={() => {}}
      />,
    );

    expect(items[2]).toHaveAttribute("aria-current", "true");
    expect(items[2].className).toContain("tone-yellow");
    expect(items[0].className).toContain("tone-white");
  });

  it("keeps all players at full opacity when no player is active", () => {
    render(
      <PlayerScoreboard
        players={PLAYERS.slice(0, 4)}
        activeId={undefined}
        round={1}
        rounds={3}
        muted={false}
        onToggleMuted={() => {}}
        onAdjust={() => {}}
        onEnd={() => {}}
      />,
    );

    for (const item of screen.getAllByRole("listitem")) {
      expect(item).not.toHaveAttribute("aria-current");
      expect(item.className).toContain("tone-white");
      expect(item.className).not.toContain("opacity-75");
    }
  });

  it("toggles score editing and calls onAdjust", () => {
    const onAdjust = vi.fn();
    render(
      <PlayerScoreboard
        players={PLAYERS.slice(0, 2)}
        activeId="p1"
        round={1}
        rounds={3}
        muted={false}
        onToggleMuted={() => {}}
        onAdjust={onAdjust}
        onEnd={() => {}}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Scores" }));
    fireEvent.click(screen.getByRole("button", { name: "Give a point to Player 1" }));
    fireEvent.click(screen.getByRole("button", { name: "Take a point from Player 2" }));

    expect(onAdjust).toHaveBeenNthCalledWith(1, "p1", 1);
    expect(onAdjust).toHaveBeenNthCalledWith(2, "p2", -1);
  });
});
