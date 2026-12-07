import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let mockedPathname = "/games";
vi.mock("next/navigation", () => ({
  usePathname: () => mockedPathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
}));
vi.mock("next/font/google", () => ({
  Anek_Devanagari: () => ({ variable: "a", className: "a" }),
}));
vi.mock("@/lib/sfx", () => ({ sfx: new Proxy({}, { get: () => () => {} }) }));

import { monkey } from "@/test/monkey";
import { allGames } from "@/lib/games";
import { offlineGames } from "@/lib/offlineGames";
import { faqs } from "@/lib/faq";
import type { GlyphKind } from "@/lib/gameArt";
import { GAME_ART } from "@/lib/gameArt";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import * as Icons from "./Icons";
import EndGameButton from "./EndGameButton";
import Faq from "./Faq";
import Footer from "./Footer";
import GameCard from "./GameCard";
import GameCatalogue from "./GameCatalogue";
import GameDetails from "./GameDetails";
import GameGlyph from "./GameGlyph";
import { HandTransition, handCardVariants } from "./HandTransition";
import JsonLd from "./JsonLd";
import KitChecklist from "./KitChecklist";
import Logo, { LogoMark } from "./Logo";
import NavDock from "./NavDock";
import PlayLink from "./PlayLink";
import RandomWordGenerator from "./RandomWordGenerator";

beforeEach(() => {
  mockedPathname = "/games";
  vi.useFakeTimers({ shouldAdvanceTime: true });
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("static components", () => {
  it("renders every icon", () => {
    for (const [name, Icon] of Object.entries(Icons)) {
      if (typeof Icon !== "function") continue;
      const { container, unmount } = render((Icon as (p: object) => React.ReactElement)({}));
      expect(container.querySelector("svg"), name).toBeTruthy();
      unmount();
    }
  });
  it("renders every glyph", () => {
    const kinds = new Set<GlyphKind>(Object.values(GAME_ART).map((a) => a.glyph));
    for (const kind of kinds) render(<GameGlyph kind={kind} />);
    expect(document.querySelectorAll("svg").length).toBeGreaterThan(0);
  });
  it("renders simple pieces", () => {
    render(<><Footer /><Logo /><LogoMark /></>);
    render(<JsonLd data={{ a: "</script>" }} />);
    expect(document.querySelector("script[type='application/ld+json']")!.innerHTML).not.toContain("</script>");
  });
  it("shows FAQ answers on toggle", () => {
    render(<Faq items={faqs.slice(0, 3)} />);
    monkey(20, 3);
    expect(document.body.textContent).toContain(faqs[0].question);
  });
  it("renders game cards", () => {
    for (const g of allGames) render(<GameCard game={g} className="x" />);
  });
  it("filters the catalogue", () => {
    render(<GameCatalogue games={allGames} />);
    monkey(80, 7);
    expect(document.body.textContent).toBeTruthy();
  });
  it("checks off a kit list", () => {
    render(<KitChecklist items={["Pen", "Paper"]} builtIn={["Timer"]} />);
    fireEvent.click(screen.getByText("Pen"));
    fireEvent.click(screen.getByText("Pen"));
    monkey(10, 2);
  });
  it("confirms before ending a game", () => {
    const onEnd = vi.fn();
    render(<EndGameButton onEnd={onEnd} />);
    fireEvent.click(screen.getByText("End game"));
    const buttons = screen.getAllByRole("button");
    fireEvent.click(buttons[buttons.length - 1]);
    expect(onEnd).toHaveBeenCalled();
  });
  it("animates hands", () => {
    const { rerender } = render(<HandTransition handKey="a" className="c">x</HandTransition>);
    rerender(<HandTransition handKey="b">y</HandTransition>);
    expect(handCardVariants).toHaveProperty("show");
  });
});

describe("GameDetails", () => {
  const base = { slug: "imposter", title: "Imposter", description: "d", players: "3-8", duration: "20m", kit: ["Pen"], steps: ["Setup: do it", "Just play"] };
  it("renders with and without play, tools, notes", () => {
    render(<GameDetails {...base} />);
    expect(screen.queryByText("Nothing to bring")).toBeNull();
    render(<GameDetails {...base} kit={[]} />);
    expect(screen.getByText("Nothing to bring")).toBeInTheDocument();
    render(<GameDetails {...base} details="more" onScreen builtIn={["Timer"]} note="small print" tools={<p>tools</p>} play={{ href: "/p", storageKey: STORAGE_KEYS.imposter }} />);
    for (const g of offlineGames) render(<GameDetails {...base} slug={g.slug} title={g.title} />);
    expect(screen.getAllByText("Imposter").length).toBeGreaterThan(0);
  });
});

describe("PlayLink", () => {
  it("offers resume when a game is in progress", () => {
    localStorage.setItem("k", JSON.stringify({ state: { phase: "discuss" } }));
    render(<PlayLink href="/play" storageKey="k" restart />);
    expect(screen.getByText(/Resume/i)).toBeInTheDocument();
    monkey(5, 1);
  });
  it("starts fresh when none or finished or corrupt", () => {
    render(<PlayLink href="/play" storageKey="none" restart />);
    expect(screen.queryByText(/Resume/i)).toBeNull();
    cleanup();
    localStorage.setItem("k", JSON.stringify({ state: { phase: "gameover" } }));
    render(<PlayLink href="/play" storageKey="k" />);
    expect(screen.queryByText(/Resume/i)).toBeNull();
    cleanup();
    localStorage.setItem("k", "{bad");
    render(<PlayLink href="/play" storageKey="k" />);
    expect(screen.queryByText(/Resume/i)).toBeNull();
  });
  it("reacts to storage events", () => {
    render(<PlayLink href="/play" storageKey="k" />);
    localStorage.setItem("k", JSON.stringify({ state: { phase: "play" } }));
    act(() => void window.dispatchEvent(new Event("storage")));
    expect(screen.getByText(/Resume/i)).toBeInTheDocument();
  });
});

describe("interactive components", () => {
  it("nav dock", () => {
    render(<NavDock />);
    monkey(10, 1);
  });
  it("header marks the tapped page current immediately and clears stale pending on return", () => {
    mockedPathname = "/";
    const { rerender } = render(<NavDock />);
    const link = (name: string) => screen.getByRole("link", { name });
    expect(link("Games")).not.toHaveAttribute("aria-current");
    expect(link("Tools")).not.toHaveAttribute("aria-current");
    // In-page sections never claim to be the current page.
    expect(link("How it works")).not.toHaveAttribute("aria-current");

    fireEvent.click(link("Games"));
    expect(link("Games")).toHaveAttribute("aria-current", "page");

    // Route arrives at /games, clearing pending.
    mockedPathname = "/games";
    rerender(<NavDock />);
    act(() => {
      vi.advanceTimersByTime(10);
    });
    expect(link("Games")).toHaveAttribute("aria-current", "page");

    // Back on home (via browser Back or another link): nothing stale stays current.
    mockedPathname = "/";
    rerender(<NavDock />);
    expect(link("Games")).not.toHaveAttribute("aria-current");

    // Cancelled/stalled navigation falls back to the actual pathname after a timeout.
    fireEvent.click(link("Tools"));
    expect(link("Tools")).toHaveAttribute("aria-current", "page");
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(link("Tools")).not.toHaveAttribute("aria-current");
  });
  it("toggles the mobile menu drawer and closes on Escape or route change", () => {
    mockedPathname = "/";
    const { rerender } = render(<NavDock />);
    const toggle = screen.getByRole("button", { name: "Open menu" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("navigation", { name: "Mobile" })).toBeNull();

    fireEvent.click(toggle);
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("navigation", { name: "Mobile" })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("navigation", { name: "Mobile" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Open menu" }));
    expect(screen.getByRole("navigation", { name: "Mobile" })).toBeInTheDocument();
    mockedPathname = "/tools";
    rerender(<NavDock />);
    expect(screen.queryByRole("navigation", { name: "Mobile" })).toBeNull();
  });
  it("random word generator", () => {
    for (const seed of [1, 2, 3]) {
      render(<RandomWordGenerator />);
      monkey(150, seed);
      cleanup();
    }
    render(<RandomWordGenerator words={["a", "b", "c"]} title="Mine" />);
    monkey(30, 9);
    localStorage.setItem("vybrid_custom_words", "{bad");
    cleanup();
    render(<RandomWordGenerator />);
  });
});

describe("Footer", () => {
  it("links the main pages and every game, with the regulars standing about", () => {
    const { container } = render(<Footer />);
    for (const name of ["All games", "How it works", "Timer & word deck", "Questions"]) {
      expect(screen.getByRole("link", { name })).toBeInTheDocument();
    }
    for (const game of allGames) {
      expect(screen.getByRole("link", { name: game.title })).toHaveAttribute("href", game.href);
    }
    expect(container.querySelectorAll(".lp-crowd .buddy")).toHaveLength(5);
    cleanup();
  });
});
