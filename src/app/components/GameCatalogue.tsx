"use client";

import { useState } from "react";

import { GAME_TYPES, PHONE_USES, type CatalogGame, type GameType, type PhoneUse } from "@/lib/games";
import FilterMenu from "./FilterMenu";
import GameCard from "./GameCard";
import Buddy from "./landing/Buddy";
import { CheckIcon } from "./Icons";
import { KINDS, TYPE_KIND, TYPE_PAINT } from "./landing/palette";
import "./catalogue.css";

type PhoneFilterId = "all" | PhoneUse;
type TypeFilterId = "all" | GameType;

/* Little line drawings of the phone at the table, one per way of playing */
function PhoneMark({ use }: { use: PhoneFilterId }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {use === "all" && (
        <>
          <rect x="7" y="3" width="10" height="18" rx="2.5" />
          <path d="M11 17.5h2" />
        </>
      )}
      {use === "pass" && (
        <>
          <rect x="4" y="5" width="8" height="14" rx="2" />
          <path d="M15 8.5c2.5 0 5 1.5 5 4.5s-2.5 4.5-5 4.5" />
          <path d="m17 15.5-2 2 2 2" />
        </>
      )}
      {use === "middle" && (
        <>
          <rect x="7.5" y="7.5" width="9" height="9" rx="2" />
          <circle cx="12" cy="3" r="1.2" />
          <circle cx="12" cy="21" r="1.2" />
          <circle cx="3" cy="12" r="1.2" />
          <circle cx="21" cy="12" r="1.2" />
        </>
      )}
      {use === "host" && (
        <>
          <circle cx="8" cy="7" r="3" />
          <path d="M2.5 20c0-3.5 2.5-6 5.5-6s5.5 2.5 5.5 6" />
          <rect x="15" y="9" width="6" height="11" rx="1.5" />
        </>
      )}
      {use === "none" && (
        <>
          <rect x="7" y="3" width="10" height="18" rx="2.5" />
          <path d="m4 4 16 16" />
        </>
      )}
    </svg>
  );
}

const phoneFilters: readonly { id: PhoneFilterId; label: string; hint?: string }[] = [
  { id: "all", label: "Any way to play" },
  ...PHONE_USES,
];

const typeFilters: readonly { id: TypeFilterId; label: string }[] = [
  { id: "all", label: "All game types" },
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
  const [phone, setPhone] = useState<PhoneFilterId>("all");
  const [noProps, setNoProps] = useState(false);
  const [gameType, setGameType] = useState<TypeFilterId>("all");
  /* Which buddy hops next, and a count so the same one can hop again */
  const [hop, setHop] = useState({ who: -1, n: 0 });

  const phoneTest = (g: CatalogGame, id: PhoneFilterId) => id === "all" || g.phone.includes(id);
  const propsTest = (g: CatalogGame, on: boolean) => !on || g.needs.length === 0;
  const typeTest = (g: CatalogGame, id: TypeFilterId) => id === "all" || g.type === id;
  const count = (test: (g: CatalogGame) => boolean) => games.filter(test).length;

  const visible = games.filter((g) => phoneTest(g, phone) && propsTest(g, noProps) && typeTest(g, gameType));
  const widths = spans(visible.length);
  const filtered = phone !== "all" || noProps || gameType !== "all";
  const picked = gameType === "all" ? -1 : KINDS.indexOf(TYPE_KIND[gameType]);

  /* One buddy reacts per change, never the same one twice running; picking a
     game type wakes the buddy it belongs to */
  const nudge = (who?: number) =>
    setHop((h) => ({ n: h.n + 1, who: who ?? (h.who + 1 + (h.n % 3)) % KINDS.length }));
  const pickPhone = (id: PhoneFilterId) => {
    if (id === phone) return;
    setPhone(id);
    nudge();
  };
  const pickType = (id: TypeFilterId) => {
    if (id === gameType) return;
    setGameType(id);
    nudge(id === "all" ? undefined : KINDS.indexOf(TYPE_KIND[id]));
  };
  const reset = () => {
    setPhone("all");
    setNoProps(false);
    setGameType("all");
    nudge();
  };

  return (
    <>
      <div className="cat-bar">
        <div className="cat-controls">
          <FilterMenu
            label="How you play"
            value={phone}
            idle="all"
            icon={<PhoneMark use="all" />}
            onChange={pickPhone}
            options={phoneFilters.map((p) => ({
              ...p,
              mark: <PhoneMark use={p.id} />,
              count: count((g) => phoneTest(g, p.id) && propsTest(g, noProps) && typeTest(g, gameType)),
            }))}
          />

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

          <FilterMenu
            label="Game type"
            value={gameType}
            idle="all"
            icon={<i className="cat-dots" />}
            onChange={pickType}
            options={typeFilters.map((t) => ({
              ...t,
              paint: t.id === "all" ? undefined : TYPE_PAINT[t.id],
              mark:
                t.id === "all" ? (
                  <i className="cat-dots" />
                ) : (
                  <Buddy kind={TYPE_KIND[t.id]} bare watch={false} className="w-full" />
                ),
              count: count((g) => phoneTest(g, phone) && propsTest(g, noProps) && typeTest(g, t.id)),
            }))}
          />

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
