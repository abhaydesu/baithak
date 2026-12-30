import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

let mockedPathname = "/games";
const routerPush = vi.fn();
vi.mock("next/navigation", () => ({
  usePathname: () => mockedPathname,
  useRouter: () => ({ push: routerPush, replace: vi.fn(), back: vi.fn(), prefetch: vi.fn() }),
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
  routerPush.mockReset();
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
  it("filters the catalogue by how the phone is used and game type", () => {
    render(<GameCatalogue games={allGames} />);
    expect(screen.queryByRole("button", { name: /Digital games/i })).toBeNull();
    expect(screen.queryByRole("button", { name: /Offline games/i })).toBeNull();

    const pick = (menu: RegExp, option: RegExp) => {
      fireEvent.click(screen.getByRole("button", { name: menu }));
      fireEvent.click(screen.getByRole("option", { name: option }));
    };

    pick(/^Game type/, /Acting & drawing/);
    expect(screen.getByRole("button", { name: "Game type: Acting & drawing" })).toBeInTheDocument();
    expect(screen.getByText("Charades")).toBeInTheDocument();
    expect(screen.getByText("Dumb Charades")).toBeInTheDocument();
    expect(screen.getByText("Pictionary")).toBeInTheDocument();
    expect(screen.queryByText("Top 9")).toBeNull();

    // The newer games sit under the right types
    pick(/^Game type/, /Word games/);
    expect(screen.getByText("Spymaster")).toBeInTheDocument();
    expect(screen.getByText("Forbidden Words")).toBeInTheDocument();
    expect(screen.queryByText("Spectrum")).toBeNull();
    pick(/^Game type/, /Party & icebreakers/);
    expect(screen.getByText("Spectrum")).toBeInTheDocument();
    expect(screen.getByText("Blind Ranking")).toBeInTheDocument();
    expect(screen.queryByText("Spymaster")).toBeNull();
    pick(/^Game type/, /All game types/);

    // How the phone is used
    pick(/^How you play/, /Phone in the middle/);
    expect(screen.getByText("Spymaster")).toBeInTheDocument();
    expect(screen.getByText("Top 9")).toBeInTheDocument();
    expect(screen.queryByText("Imposter")).toBeNull();
    pick(/^How you play/, /One person hosts/);
    expect(screen.getByText("The Weakest Link")).toBeInTheDocument();
    expect(screen.getByText("Mafia / Werewolf")).toBeInTheDocument();
    pick(/^How you play/, /No phone/);
    expect(screen.getByText("Two Truths & a Lie")).toBeInTheDocument();
    expect(screen.queryByText("Charades")).toBeNull();

    // Escape closes the menu without changing anything
    fireEvent.click(screen.getByRole("button", { name: /^How you play/ }));
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
    expect(screen.queryByRole("listbox")).toBeNull();

    // Composing filters: acting games with no props leaves out Pictionary
    pick(/^How you play/, /Any way to play/);
    pick(/^Game type/, /Acting & drawing/);
    fireEvent.click(screen.getByRole("button", { name: /No props needed/i }));
    expect(screen.getByText("Charades")).toBeInTheDocument();
    expect(screen.queryByText("Pictionary")).toBeNull();

    // An option with nothing left in it can't be picked
    pick(/^How you play/, /No phone/);
    expect(screen.getByRole("button", { name: /^How you play: Any way to play/ })).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });

    // Options that would empty the page are greyed out; Clear resets everything
    fireEvent.click(screen.getByRole("button", { name: /No props needed/i }));
    pick(/^Game type/, /Quiz & trivia/);
    pick(/^How you play/, /Pass the phone/);
    expect(screen.getByText("Top 9")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("listbox"), { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Clear" }));
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    expect(screen.getByText("Pictionary")).toBeInTheDocument();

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
    const link = (name: string | RegExp) => screen.getByRole("link", { name });
    const toolsBtn = () => screen.getByRole("button", { name: "Tools" });
    const aboutBtn = () => screen.getByRole("button", { name: "About" });

    expect(link("Games")).not.toHaveAttribute("aria-current");
    expect(toolsBtn()).not.toHaveAttribute("data-active");

    // In-page sections inside About never claim to be the current page.
    fireEvent.click(aboutBtn());
    expect(aboutBtn()).toHaveAttribute("aria-expanded", "true");
    expect(link(/How it works/i)).not.toHaveAttribute("aria-current");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(aboutBtn()).toHaveAttribute("aria-expanded", "false");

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

    // Grouped page links under Tools highlight the group immediately and fall back on timeout.
    fireEvent.click(toolsBtn());
    expect(toolsBtn()).toHaveAttribute("aria-expanded", "true");
    fireEvent.click(link(/Timer & word deck/i));
    expect(toolsBtn()).toHaveAttribute("data-active", "true");
    expect(toolsBtn()).toHaveAttribute("aria-expanded", "false");
    act(() => {
      vi.advanceTimersByTime(1500);
    });
    expect(toolsBtn()).not.toHaveAttribute("data-active");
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
  it("opens game search on Ctrl+K / Cmd+K, filters, navigates with keyboard, and closes on Escape", () => {
    mockedPathname = "/";
    const { rerender } = render(<NavDock />);
    expect(screen.queryByRole("dialog", { name: "Search games" })).toBeNull();

    // Ctrl+K opens and focuses search input
    fireEvent.keyDown(window, { key: "k", ctrlKey: true });
    expect(screen.getByRole("dialog", { name: "Search games" })).toBeInTheDocument();
    const input = screen.getByRole("combobox", { name: "Search games" });
    expect(document.activeElement).toBe(input);

    // Filtering by keyword narrows results
    fireEvent.change(input, { target: { value: "family feud" } });
    expect(screen.getByRole("option", { name: /Top 9/i })).toHaveAttribute("aria-selected", "true");
    expect(screen.queryByRole("option", { name: /Pictionary/i })).toBeNull();

    // Enter navigates to highlighted game and closes dialog
    fireEvent.keyDown(input, { key: "Enter" });
    expect(routerPush).toHaveBeenCalledWith("/games/top-9");
    expect(screen.queryByRole("dialog", { name: "Search games" })).toBeNull();

    // Meta+K (Cmd+K) opens, ArrowDown / ArrowUp moves selection, Escape closes
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    const reopened = screen.getByRole("combobox", { name: "Search games" });
    const options = screen.getAllByRole("option");
    expect(options[0]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(reopened, { key: "ArrowDown" });
    expect(options[1]).toHaveAttribute("aria-selected", "true");
    fireEvent.keyDown(reopened, { key: "ArrowUp" });
    expect(options[0]).toHaveAttribute("aria-selected", "true");

    // No match empty state + clear
    fireEvent.change(reopened, { target: { value: "not-a-game" } });
    expect(screen.getByText(/No games match/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(screen.getAllByRole("option")).toHaveLength(allGames.length);

    // Escape closes
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Search games" })).toBeNull();

    // Trigger button opens and route change closes
    fireEvent.click(screen.getByRole("button", { name: "Search games" }));
    expect(screen.getByRole("dialog", { name: "Search games" })).toBeInTheDocument();
    mockedPathname = "/games";
    rerender(<NavDock />);
    expect(screen.queryByRole("dialog", { name: "Search games" })).toBeNull();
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
