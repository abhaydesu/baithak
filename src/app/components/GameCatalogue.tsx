"use client";

import { useState } from "react";

import { GAME_TYPES, type CatalogGame, type GameType } from "@/lib/games";
import GameCard from "./GameCard";
import Buddy from "./landing/Buddy";
import { CheckIcon } from "./Icons";
import { KINDS, TYPE_KIND, TYPE_PAINT } from "./landing/palette";
import "./catalogue.css";

const formatFilters = [
  { id: "all", label: "All", test: () => true },
  {
    id: "on-screen",
    label: "Digital games",
    test: (g: CatalogGame) => g.kind === "on-screen",
  },
  {
    id: "offline",
    label: "Offline games",
    test: (g: CatalogGame) => g.kind === "offline",
  },
] as const;

type FormatFilterId = (typeof formatFilters)[number]["id"];
type TypeFilterId = "all" | GameType;

const typeFilters: readonly { id: TypeFilterId; label: string }[] = [
  { id: "all", label: "All types" },
  ...GAME_TYPES,
];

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
  const [format, setFormat] = useState<FormatFilterId>("all");
  const [noProps, setNoProps] = useState(false);
  const [gameType, setGameType] = useState<TypeFilterId>("all");
  /* Which buddy hops next, and a count so the same one can hop again */
  const [hop, setHop] = useState({ who: -1, n: 0 });

  const formatTest = (formatFilters.find((f) => f.id === format) ?? formatFilters[0]).test;
  const propsTest = (g: CatalogGame, on: boolean) => !on || g.needs.length === 0;
  const typeTest = (g: CatalogGame, id: TypeFilterId) => id === "all" || g.type === id;
  const count = (test: (g: CatalogGame) => boolean) => games.filter(test).length;

  const visible = games.filter((g) => formatTest(g) && propsTest(g, noProps) && typeTest(g, gameType));
  const widths = spans(visible.length);
  const filtered = format !== "all" || noProps || gameType !== "all";
  const picked = gameType === "all" ? -1 : KINDS.indexOf(TYPE_KIND[gameType]);

  /* One buddy reacts per change, never the same one twice running; picking a
     game type wakes the buddy it belongs to */
  const nudge = (who?: number) =>
    setHop((h) => ({ n: h.n + 1, who: who ?? (h.who + 1 + (h.n % 3)) % KINDS.length }));
  const pickFormat = (id: FormatFilterId) => {
    if (id === format) return;
    setFormat(id);
    nudge();
  };
  const pickType = (id: TypeFilterId) => {
    setGameType(id);
    nudge(id === "all" ? undefined : KINDS.indexOf(TYPE_KIND[id]));
  };
  const reset = () => {
    setFormat("all");
    setNoProps(false);
    setGameType("all");
    nudge();
  };

  return (
    <>
      <div className="cat-bar">
        <div className="cat-controls">
          <div role="toolbar" aria-label="Format" className="cat-seg">
            {formatFilters.map((f) => {
              const n = count((g) => f.test(g) && propsTest(g, noProps) && typeTest(g, gameType));
              return (
                <button
                  key={f.id}
                  type="button"
                  aria-pressed={format === f.id}
                  data-empty={n === 0 || undefined}
                  onClick={() => pickFormat(f.id)}
                  className="cat-seg-btn"
                >
                  {f.label}
                  <span className="cat-count">{n}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            aria-pressed={noProps}
            onClick={() => {
              setNoProps((on) => !on);
              nudge();
            }}
            className="cat-toggle"
          >
            <span aria-hidden="true" className="cat-check">
              <CheckIcon />
            </span>
            No props needed
          </button>

          <label
            className="cat-select"
            data-active={gameType !== "all" || undefined}
            style={
              gameType === "all" ? undefined : ({ "--dot": TYPE_PAINT[gameType] } as React.CSSProperties)
            }
          >
            <i aria-hidden="true" className="cat-dot" />
            <select
              aria-label="Game type"
              value={gameType}
              onChange={(e) => pickType(e.target.value as TypeFilterId)}
            >
              {typeFilters.map((t) => {
                const n = count((g) => formatTest(g) && propsTest(g, noProps) && typeTest(g, t.id));
                return (
                  <option key={t.id} value={t.id} disabled={n === 0 && t.id !== gameType}>
                    {t.id === "all" ? "All game types" : t.label} ({n})
                  </option>
                );
              })}
            </select>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="cat-caret">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </label>

          {filtered && (
            <button type="button" onClick={reset} className="cat-clear">
              Clear
            </button>
          )}
        </div>

        {/* Everyone looking over the top of the games. They rise once on arrival;
            after that one of them reacts to each change, and whoever owns the
            picked game type stands up a little. */}
        <div aria-hidden="true" className="cat-peek">
          {KINDS.map((kind, i) => (
            <span
              key={kind}
              data-picked={picked === i || undefined}
              style={{ "--i": i, "--blink": `${i * -1.1}s` } as React.CSSProperties}
            >
              <span key={hop.who === i ? hop.n : 0} data-hop={hop.who === i || undefined} className="cat-buddy">
                <Buddy kind={kind} bare className="w-full" />
              </span>
            </span>
          ))}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="cat-empty">
          <p>No games match those filters.</p>
          <button
            type="button"
            onClick={reset}
            className="btn-pill btn-pill-quiet"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <ul className="cat-grid">
          {visible.map((game, i) => {
            const lonely = i === visible.length - 1 && visible.length % 2 === 1;
            return (
              <li
                key={game.slug}
                data-lonely={lonely || undefined}
                style={{ "--span": widths[i], "--i": Math.min(i, 8) } as React.CSSProperties}
              >
                <GameCard game={game} wide={lonely ? (widths[i] > 2 ? "always" : "small") : widths[i] > 2} />
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
