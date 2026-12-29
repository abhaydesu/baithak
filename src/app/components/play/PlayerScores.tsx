"use client";

import { useState, type ReactNode } from "react";

import type { GlyphKind } from "@/lib/gameArt";
import EndGameButton from "../EndGameButton";
import { Face, Winners } from "./Cast";
import { playerKind, seatKind } from "./kinds";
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
      <ol className="flex flex-wrap justify-center gap-1">
        {players.map((p, i) => {
          const active = p.id === activeId;
          return (
            <li
              key={p.id}
              title={p.name}
              aria-current={active ? "true" : undefined}
              className={`flex items-center gap-1.5 rounded-2xl py-0.5 pl-1 pr-2 ${active ? "tone-pink bg-[var(--tone)]" : ""}`}
            >
              <Face kind={seatKind(i)} className="play-face-sm" />
              <span className={`truncate font-bold ${editing ? "max-w-24 text-sm" : "max-w-16 text-xs"}`}>{p.name}</span>
              {editing && (
                <button
                  type="button"
                  aria-label={`Take a point from ${p.name}`}
                  onClick={() => onAdjust(p.id, -1)}
                  className="keycap tone-white h-8 w-8 text-base"
                >
                  −
                </button>
              )}
              <span className="font-display text-lg font-semibold tabular-nums">{p.score}</span>
              {editing && (
                <button
                  type="button"
                  aria-label={`Give a point to ${p.name}`}
                  onClick={() => onAdjust(p.id, 1)}
                  className="keycap tone-white h-8 w-8 text-base"
                >
                  +
                </button>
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
