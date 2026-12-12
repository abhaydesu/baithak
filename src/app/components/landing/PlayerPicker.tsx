"use client";

import { useState } from "react";
import Link from "next/link";

import type { CatalogGame } from "@/lib/games";
import { artFor } from "@/lib/gameArt";
import GameGlyph from "../GameGlyph";
import Buddy from "./Buddy";
import { KINDS } from "./palette";
import { Bubbly, useHoverState } from "./Icons";

const MIN = 3;
const MAX = 15;

/* Who sits in each seat, as indexes into KINDS: shuffled so the room doesn't
   repeat the same five in a row, nobody sits within two seats of their own
   double, and a seat keeps its regular as the room fills. One per seat up to MAX. */
const SEATS = [2, 1, 3, 4, 0, 2, 4, 3, 0, 1, 2, 0, 4, 1, 3].map((k) => KINDS[k]);

/** "4–12" → [4, 12]; "4+" → [4, ∞] */
export function playerRange(players: string): [number, number] {
  const [lo, hi] = players.split(/[–-]/).map((n) => parseInt(n, 10));
  return [lo, players.trim().endsWith("+") ? Infinity : (hi ?? lo)];
}

function Step({ dir, disabled, onClick }: { dir: "minus" | "plus"; disabled: boolean; onClick: () => void }) {
  const [state, hover] = useHoverState();
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={dir === "plus" ? "One more player" : "One fewer player"}
      className="btn-pill btn-pill-round"
      {...hover}
    >
      <Bubbly name={dir} state={disabled ? "rest" : state} size={26} />
    </button>
  );
}

function GameRow({ game }: { game: CatalogGame }) {
  const art = artFor(game.slug);
  return (
    <li className="fit-slot">
      <Link href={game.href} className="fit-link">
        <span className="how-thumb" style={{ background: art.color }}>
          <GameGlyph kind={art.glyph} className="w-full" />
        </span>
        <span className="min-w-0">
          <b>{game.title}</b>
          <small>{game.duration}</small>
        </span>
      </Link>
    </li>
  );
}

/**
 * "How many of you tonight?": slide the head count and the room fills up with
 * regulars, then the games that work for exactly that many.
 */
export default function PlayerPicker({ games }: { games: CatalogGame[] }) {
  const [count, setCount] = useState(MIN);
  const fits = games.filter((g) => {
    const [lo, hi] = playerRange(g.players);
    return count >= lo && count <= hi;
  });

  return (
    <div>
      <div className="fit">
        <div aria-hidden="true" className="fit-room">
          {Array.from({ length: count }, (_, i) => (
            <span key={i} className="fit-seat" style={{ "--blink": `${(i * -1.7) % 5}s` } as React.CSSProperties}>
              <Buddy kind={SEATS[i]} bare watch={false} className="w-full" />
            </span>
          ))}
        </div>

        <p id="count-label" className="sr-only">
          How many of you tonight?
        </p>
        <div className="fit-dial">
          <Step dir="minus" disabled={count <= MIN} onClick={() => setCount((c) => Math.max(MIN, c - 1))} />
          <output aria-labelledby="count-label" aria-live="polite" className="fit-count">
            {count}
            <small>players</small>
          </output>
          <Step dir="plus" disabled={count >= MAX} onClick={() => setCount((c) => Math.min(MAX, c + 1))} />
        </div>
        <input
          type="range"
          min={MIN}
          max={MAX}
          value={count}
          onChange={(e) => setCount(Number(e.target.value))}
          aria-labelledby="count-label"
          className="lp-range"
          style={
            // the fill stops under the middle of the 2rem thumb
            { "--p": `calc(1rem + ${(count - MIN) / (MAX - MIN)} * (100% - 2rem))` } as React.CSSProperties
          }
        />
      </div>

      <p className="mt-12 text-center text-[var(--lp-ink-soft)] sm:mt-16" aria-live="polite">
        {fits.length} {fits.length === 1 ? "game works" : "games work"} for {count}
      </p>
      <ul className="fit-list">
        {fits.map((g) => (
          <GameRow key={g.slug} game={g} />
        ))}
      </ul>
    </div>
  );
}
