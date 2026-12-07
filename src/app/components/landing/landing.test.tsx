import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { allGames } from "@/lib/games";
import { GAME_GROUPS } from "@/lib/homeStats";
import Buddy from "./Buddy";
import GameScene from "./GameScene";
import GameShelf from "./GameShelf";
import HeroStage from "./HeroStage";
import { SecretCard } from "./HowCards";
import Pieces, { outline } from "./Pieces";
import PlayerPicker, { playerRange } from "./PlayerPicker";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("GameShelf", () => {
  it("shows every game, and narrows by mood", () => {
    const { container } = render(<GameShelf games={allGames} groups={GAME_GROUPS} />);
    const cards = () => container.querySelectorAll(".shelf-card");
    expect(cards()).toHaveLength(allGames.length);
    expect(screen.getByText("Top 9").closest("a")).toHaveAttribute("href", "/games/top-9");

    const fast = GAME_GROUPS.find((g) => g.id === "fast")!;
    const filter = screen.getByRole("button", { name: "Fast and loud" });
    fireEvent.click(filter);
    expect(filter).toHaveAttribute("aria-pressed", "true");
    expect(cards()).toHaveLength(fast.slugs.length);
    expect(screen.queryByText("Imposter")).not.toBeInTheDocument();
  });

  it("gives every game its own scene", () => {
    const scenes = allGames.map((g) => {
      const html = render(<GameScene slug={g.slug} />).container.innerHTML;
      cleanup();
      return html;
    });
    expect(new Set(scenes).size).toBe(allGames.length);
  });
});

describe("Pieces", () => {
  it("traces a piece's outline, rounding corners both ways", () => {
    // a single square: four outward corners, so a circle
    expect(outline(["A"], "A").match(/A\.5 \.5 0 0 1/g)).toHaveLength(4);
    // an L: five outward corners and one inward
    const l = outline(["A.", "AA"], "A");
    expect(l.match(/A\.5 \.5 0 0 1/g)).toHaveLength(5);
    expect(l.match(/A\.5 \.5 0 0 0/g)).toHaveLength(1);
  });

  it("puts the real numbers on the decks piece", () => {
    render(<Pieces boards="8,500" words="850" />);
    expect(screen.getAllByText(/8,500\+ survey boards, 850\+ words/)).not.toHaveLength(0);
  });
});

describe("SecretCard", () => {
  it("shows the word only while held", () => {
    render(<SecretCard />);
    const card = screen.getByRole("button");
    expect(screen.queryByText("Golgappa")).not.toBeInTheDocument();
    fireEvent.pointerDown(card);
    expect(screen.getByText("Golgappa")).toBeInTheDocument();
    fireEvent.pointerUp(card);
    expect(screen.queryByText("Golgappa")).not.toBeInTheDocument();
    fireEvent.keyDown(card, { key: "Enter" });
    expect(screen.getByText("Golgappa")).toBeInTheDocument();
    fireEvent.keyUp(card, { key: "Enter" });
    expect(screen.queryByText("Golgappa")).not.toBeInTheDocument();
  });
});

describe("HeroStage", () => {
  it("is decoration, and exactly one of the five holds the phone", () => {
    const { container } = render(<HeroStage />);
    expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
    expect(container.querySelectorAll(".hero-buddy")).toHaveLength(5);
    expect(container.querySelectorAll('[data-holding="true"]')).toHaveLength(1);
  });
});

describe("Buddy", () => {
  it("draws every regular, and only blinks open eyes", () => {
    for (const kind of ["mukhiya", "chupa", "rangu", "dhoom", "chhotu"] as const) {
      const { container } = render(<Buddy kind={kind} />);
      expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
      expect(container.querySelector(".buddy-blink") === null).toBe(kind === "chupa" || kind === "rangu");
      cleanup();
    }
  });

  it("looks toward the pointer", () => {
    vi.stubGlobal("matchMedia", (q: string) => ({ matches: q === "(pointer: fine)" }));
    vi.stubGlobal("requestAnimationFrame", (cb: FrameRequestCallback) => {
      cb(0);
      return 1;
    });
    const { container } = render(<Buddy kind="rangu" />);
    const el = container.firstElementChild as HTMLElement;
    act(() => {
      window.dispatchEvent(new PointerEvent("pointermove", { clientX: 900, clientY: 0 }));
    });
    expect(Number(el.style.getPropertyValue("--lx"))).toBeGreaterThan(0);
  });
});

describe("PlayerPicker", () => {
  it("reads player ranges", () => {
    expect(playerRange("4–12")).toEqual([4, 12]);
    expect(playerRange("4+")).toEqual([4, Infinity]);
  });

  it("lists only the games that fit the head count", () => {
    render(<PlayerPicker games={allGames} />);
    const fits = (n: number) =>
      allGames.filter((g) => {
        const [lo, hi] = playerRange(g.players);
        return n >= lo && n <= hi;
      });
    expect(screen.getAllByRole("link")).toHaveLength(fits(3).length);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "12" } });
    expect(screen.getAllByRole("link")).toHaveLength(fits(12).length);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "3" } });
    expect(screen.getByRole("button", { name: "One fewer player" })).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "One more player" }));
    expect(screen.getAllByRole("link")).toHaveLength(fits(4).length);
  });
});
