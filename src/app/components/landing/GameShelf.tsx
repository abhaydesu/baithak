"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import type { CatalogGame } from "@/lib/games";
import type { GameGroup } from "@/lib/homeStats";
import GameScene from "./GameScene";
import { Bubbly, CtaLink, useHoverState, type BubblyName } from "./Icons";

const MOOD_ICONS: Record<string, BubblyName> = { all: "sparkles", bluff: "eye", spill: "message", act: "edit", fast: "zap" };

function Mood({ id, title, pressed, onClick }: { id: string; title: string; pressed: boolean; onClick: () => void }) {
  const [state, hover] = useHoverState();
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={(e) => {
        onClick();
        // On phones the row scrolls sideways: bring the chosen one into view
        e.currentTarget.scrollIntoView?.({ behavior: "smooth", inline: "center", block: "nearest" });
      }}
      className="shelf-mood"
      {...hover}
    >
      <Bubbly name={MOOD_ICONS[id] ?? "sparkles"} state={state} size={18} />
      {title}
    </button>
  );
}

function Nudge({ dir, disabled, onClick }: { dir: "back" | "on"; disabled: boolean; onClick: () => void }) {
  const [state, hover] = useHoverState();
  return (
    <button
      type="button"
      aria-label={dir === "on" ? "More games" : "Previous games"}
      disabled={disabled}
      onClick={onClick}
      className="btn-pill btn-pill-quiet btn-pill-round"
      {...hover}
    >
      <Bubbly name="arrow" state={disabled ? "rest" : state} size={22} className={dir === "back" ? "-scale-x-100" : ""} />
    </button>
  );
}

/**
 * Every game on one long shelf that runs off the edge of the page: swipe it,
 * scroll it, or use the arrows. The moods narrow it down.
 */
export default function GameShelf({ games, groups }: { games: CatalogGame[]; groups: GameGroup[] }) {
  const [active, setActive] = useState("all");
  const [edge, setEdge] = useState({ start: true, end: false });
  const rail = useRef<HTMLUListElement>(null);

  const group = groups.find((g) => g.id === active);
  const list = group ? games.filter((g) => group.slugs.includes(g.slug)) : games;

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    el.scrollLeft = 0;
    let frame = 0;
    const check = () => {
      frame = 0;
      const start = el.scrollLeft < 8;
      const end = el.scrollLeft + el.clientWidth > el.scrollWidth - 8;
      setEdge((e) => (e.start === start && e.end === end ? e : { start, end }));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    el.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (frame) cancelAnimationFrame(frame);
      el.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [active]);

  const nudge = (by: number) => {
    const el = rail.current;
    const card = el?.firstElementChild as HTMLElement | null;
    if (!el || !card) return;
    const step = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
    const fit = Math.max(1, Math.floor((el.clientWidth * 0.85) / step));
    el.scrollBy({ left: by * fit * step, behavior: "smooth" });
  };

  return (
    <div>
      <div className="lp-wrap flex items-center justify-between gap-6">
        <div role="group" aria-label="Filter games by mood" className="shelf-moods">
          {[{ id: "all", title: "All games" }, ...groups].map((g) => (
            <Mood key={g.id} id={g.id} title={g.title} pressed={active === g.id} onClick={() => setActive(g.id)} />
          ))}
        </div>
        <div className="hidden shrink-0 gap-2 md:flex">
          <Nudge dir="back" disabled={edge.start} onClick={() => nudge(-1)} />
          <Nudge dir="on" disabled={edge.end} onClick={() => nudge(1)} />
        </div>
      </div>

      <ul key={active} ref={rail} className="shelf">
        {list.map((g, i) => (
          <li key={g.slug} className="shelf-slot" style={{ "--i": Math.min(i, 5) } as React.CSSProperties}>
            <Link href={g.href} className="shelf-card scene-host">
              <span className="shelf-text">
                <span className="shelf-players">{g.players} players</span>
                <span className="shelf-title">{g.title}</span>
                <span className="shelf-line">{g.tagline}</span>
              </span>
              <GameScene slug={g.slug} />
            </Link>
          </li>
        ))}
      </ul>

      <div className="lp-wrap mt-10 sm:mt-14">
        <CtaLink href="/games" className="btn-pill btn-pill-quiet">
          See all {games.length} games
        </CtaLink>
      </div>
    </div>
  );
}
