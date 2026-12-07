"use client";

import { useState } from "react";

import type { CatalogGame } from "@/lib/games";
import GameCard from "./GameCard";
import Buddy from "./landing/Buddy";
import { KINDS } from "./landing/palette";
import "./catalogue.css";

const filters = [
  { id: "all", label: "All", test: () => true },
  {
    id: "on-screen",
    label: "On screen",
    test: (g: CatalogGame) => g.kind === "on-screen",
  },
  {
    id: "offline",
    label: "In person",
    test: (g: CatalogGame) => g.kind === "offline",
  },
  {
    id: "no-props",
    label: "Nothing to grab",
    test: (g: CatalogGame) => g.needs.length === 0,
  },
] as const;

type FilterId = (typeof filters)[number]["id"];

/* How rows fill up at lg, in sixths: a big one, three of a kind, and back */
const ROWS = [
  [4, 2],
  [2, 2, 2],
  [2, 4],
  [2, 2, 2],
];

/** A width for each of n cards, with the last row always filled edge to edge. */
export function spans(n: number) {
  const out: number[] = [];
  for (let r = 0; out.length < n; r++) {
    const left = n - out.length;
    const row = ROWS[r % ROWS.length];
    out.push(...(left >= row.length ? row : left === 1 ? [6] : [3, 3]));
  }
  return out;
}

export default function GameCatalogue({ games }: { games: CatalogGame[] }) {
  const [active, setActive] = useState<FilterId>("all");
  const filter = filters.find((f) => f.id === active) ?? filters[0];
  const visible = games.filter(filter.test);
  const widths = spans(visible.length);

  return (
    <>
      <div className="cat-bar">
        <div role="toolbar" aria-label="Filter games" className="cat-filters">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={active === f.id}
              onClick={() => setActive(f.id)}
              className="cat-filter"
            >
              {f.label}
              <span>{games.filter(f.test).length}</span>
            </button>
          ))}
        </div>
        {/* Everyone looking over the top of the games. They hop when you change your mind. */}
        <div key={active} aria-hidden="true" className="cat-peek">
          {KINDS.map((kind, i) => (
            <span key={kind} style={{ "--i": i, "--blink": `${i * -1.1}s` } as React.CSSProperties}>
              <Buddy kind={kind} bare className="w-full" />
            </span>
          ))}
        </div>
      </div>

      <ul key={`list-${active}`} className="cat-grid">
        {visible.map((game, i) => {
          const lonely = i === visible.length - 1 && visible.length % 2 === 1;
          return (
            <li
              key={game.slug}
              data-lonely={lonely || undefined}
              style={{ "--span": widths[i], "--i": Math.min(i, 8) } as React.CSSProperties}
            >
              <GameCard game={game} wide={lonely ? "always" : widths[i] > 2} />
            </li>
          );
        })}
      </ul>
    </>
  );
}
