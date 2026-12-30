import { useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import PlayersSetup from "./PlayersSetup";

afterEach(cleanup);

function Harness({ initial }: { initial: Array<{ id: string; name: string }> }) {
  const [players, setPlayers] = useState(initial);
  return (
    <PlayersSetup
      players={players}
      min={2}
      max={6}
      onRename={(id, name) => setPlayers((ps) => ps.map((p) => (p.id === id ? { ...p, name } : p)))}
      onRemove={(id) => setPlayers((ps) => ps.filter((p) => p.id !== id))}
      onAdd={() => setPlayers((ps) => [...ps, { id: `p${ps.length + 1}`, name: `Player ${ps.length + 1}` }])}
      onMove={() => {}}
    />
  );
}

describe("PlayersSetup", () => {
  it("renders default names as placeholders so users can type directly without backspacing", () => {
    render(
      <Harness
        initial={[
          { id: "p1", name: "Player 1" },
          { id: "p2", name: "Asha" },
          { id: "p3", name: "Player 3" },
        ]}
      />,
    );

    const first = screen.getByLabelText("Player 1 name") as HTMLInputElement;
    const second = screen.getByLabelText("Player 2 name") as HTMLInputElement;
    const third = screen.getByLabelText("Player 3 name") as HTMLInputElement;

    expect(first.value).toBe("");
    expect(first.placeholder).toBe("Player 1");
    expect(second.value).toBe("Asha");
    expect(third.value).toBe("");
    expect(third.placeholder).toBe("Player 3");

    // Focusing and typing directly replaces the default without needing backspace.
    fireEvent.focus(first);
    fireEvent.change(first, { target: { value: "Abhay" } });
    expect(first.value).toBe("Abhay");

    // Leaving whitespace clears back to placeholder on blur.
    fireEvent.focus(third);
    fireEvent.change(third, { target: { value: "   " } });
    fireEvent.blur(third);
    expect(third.value).toBe("");
    expect(third.placeholder).toBe("Player 3");
  });

  it("does not wipe a default-shaped name mid-typing", () => {
    render(
      <Harness
        initial={[
          { id: "p1", name: "Player 1" },
          { id: "p2", name: "Player 2" },
        ]}
      />,
    );

    const first = screen.getByLabelText("Player 1 name") as HTMLInputElement;
    fireEvent.focus(first);
    fireEvent.change(first, { target: { value: "Player 9" } });
    expect(first.value).toBe("Player 9");
  });

  it("moves focus to the next player on Enter and blurs on the last", () => {
    render(
      <Harness
        initial={[
          { id: "p1", name: "Player 1" },
          { id: "p2", name: "Player 2" },
        ]}
      />,
    );

    const first = screen.getByLabelText("Player 1 name") as HTMLInputElement;
    const second = screen.getByLabelText("Player 2 name") as HTMLInputElement;

    first.focus();
    expect(document.activeElement).toBe(first);

    fireEvent.keyDown(first, { key: "Enter" });
    expect(document.activeElement).toBe(second);

    fireEvent.keyDown(second, { key: "Enter" });
    expect(document.activeElement).not.toBe(second);
  });
});
