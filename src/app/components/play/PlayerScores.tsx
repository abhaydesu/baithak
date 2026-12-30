"use client";

import { useState, type ReactNode } from "react";

import type { GlyphKind } from "@/lib/gameArt";
import EndGameButton from "../EndGameButton";
import { Face, Winners } from "./Cast";
import { kindTone, playerKind, seatKind } from "./kinds";
import SoundIcon from "./SoundIcon";

/* The scoreboard and the final standings when everyone plays for themselves.
   TeamScores.tsx is the same thing for teams. */

interface ScoredPlayer {
  id: string;
  name: string;
  score: number;
}

export function PlayerScoreboard({
  players,
  activeId,
  round,
  rounds,
  muted,
  onToggleMuted,
  onAdjust,
  onEnd,
}: {
  players: ScoredPlayer[];
  activeId: string | undefined;
  round: number;
  rounds: number;
  muted: boolean;
  onToggleMuted: () => void;
  onAdjust: (playerId: string, delta: number) => void;
  onEnd: () => void;
}) {
  const [editing, setEditing] = useState(false);
  const hasActive = activeId !== undefined;

  return (
    <section aria-label="Scoreboard" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="chip tone-white mr-auto">
          Round {Math.min(round, rounds)} of {rounds}
        </span>
        <button
          type="button"
          onClick={onToggleMuted}
          aria-label={muted ? "Turn sound on" : "Mute sound"}
          className="keycap tone-white h-9 w-9 text-sm"
        >
          <SoundIcon muted={muted} />
        </button>
        <button
          type="button"
          onClick={() => setEditing((e) => !e)}
          aria-pressed={editing}
          className="keycap tone-white h-9 px-3 text-xs"
        >
          {editing ? "Done" : "Scores"}
        </button>
        <EndGameButton onEnd={onEnd} />
      </div>
      <ol className={editing ? "grid grid-cols-1 gap-2 sm:grid-cols-2" : "flex flex-wrap justify-center gap-2"}>
        {players.map((p, i) => {
          const active = p.id === activeId;
          const kind = seatKind(i);
          const tone = active ? `tone-${kindTone(kind)}` : "tone-white";
          return (
            <li
              key={p.id}
              title={p.name}
              aria-current={active ? "true" : undefined}
              className={
                editing
                  ? `brick brick-flat ${tone} flex items-center gap-2 px-3 py-2 ${
                      active ? "shadow-[inset_0_0_0_2px_var(--tone-solid)]" : ""
                    }`
                  : `flex items-center gap-1.5 rounded-full py-1.5 pl-2 pr-1.5 transition-opacity ${tone} bg-[var(--tone)] ${
                      active
                        ? "shadow-[inset_0_0_0_2px_var(--tone-solid)]"
                        : hasActive
                          ? "opacity-75"
                          : ""
                    }`
              }
            >
              <Face kind={kind} className="play-face-sm" />
              <span
                className={
                  editing
                    ? "min-w-0 flex-1 truncate text-sm font-bold leading-tight"
                    : "max-w-24 truncate text-xs font-bold leading-tight"
                }
              >
                {p.name}
              </span>
              {editing ? (
                <span className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Take a point from ${p.name}`}
                    onClick={() => onAdjust(p.id, -1)}
                    className="keycap tone-white [--key:var(--well)] text-base"
                  >
                    −
                  </button>
                  <span className="min-w-6 text-center font-display text-lg font-semibold leading-none tabular-nums">
                    {p.score}
                  </span>
                  <button
                    type="button"
                    aria-label={`Give a point to ${p.name}`}
                    onClick={() => onAdjust(p.id, 1)}
                    className="keycap tone-white [--key:var(--well)] text-base"
                  >
                    +
                  </button>
                </span>
              ) : (
                <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-full bg-[var(--well)] px-2 font-display text-sm font-bold leading-none tabular-nums">
                  {p.score}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

export function PlayerStandings({
  players,
  glyph,
  history,
  onRematch,
  onNewSetup,
}: {
  /** In seating order, so everyone keeps their face. */
  players: ScoredPlayer[];
  glyph: GlyphKind;
  history?: ReactNode;
  onRematch: () => void;
  onNewSetup: () => void;
}) {
  const ranked = [...players].sort((a, b) => b.score - a.score);
  const top = ranked[0]?.score ?? 0;
  const winners = ranked.filter((p) => p.score === top && top > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <Winners kinds={winners.map((p) => playerKind(players, p.id))} glyph={glyph} />
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em]">
          {winners.length === 1 ? `${winners[0].name} wins!` : winners.length > 1 ? "It's a tie!" : "Game over"}
        </h2>
      </div>
      <ol className="flex flex-col gap-2">
        {ranked.map((p) => (
          <li
            key={p.id}
            className={`brick brick-flat ${p.score === top && top > 0 ? "tone-yellow" : "tone-white"} flex items-center gap-3 px-4 py-2.5`}
          >
            <span className="w-6 font-display font-semibold text-ink/65">
              {ranked.findIndex((q) => q.score === p.score) + 1}
            </span>
            <Face kind={playerKind(players, p.id)} className="play-face-sm" />
            <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
            <span className="font-display text-2xl font-semibold tabular-nums">{p.score}</span>
          </li>
        ))}
      </ol>
      {history}
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={onRematch} className="btn tone-game min-h-14 text-lg">
          Rematch
        </button>
        <button type="button" onClick={onNewSetup} className="btn tone-white min-h-14">
          Change players & settings
        </button>
      </div>
    </div>
  );
}
