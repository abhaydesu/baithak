"use client";

import { useState, type ReactNode } from "react";

import type { GlyphKind } from "@/lib/gameArt";
import type { Tone } from "@/lib/games";
import EndGameButton from "../EndGameButton";
import { Face, Winners } from "./Cast";
import { toneKind } from "./kinds";
import SoundIcon from "./SoundIcon";

/* The scoreboard and the final standings, shared by the team games. */

interface ScoredTeam {
  id: string;
  name: string;
  tone: Tone;
  score: number;
}

export function TeamScoreboard({
  teams,
  activeId,
  round,
  rounds,
  muted,
  onToggleMuted,
  onAdjust,
  onEnd,
}: {
  teams: ScoredTeam[];
  activeId: string | undefined;
  round: number;
  rounds: number;
  muted: boolean;
  onToggleMuted: () => void;
  onAdjust: (teamId: string, delta: number) => void;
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

      <ol className="grid gap-2" style={{ gridTemplateColumns: `repeat(${teams.length}, minmax(0, 1fr))` }}>
        {teams.map((team) => {
          const isActive = team.id === activeId;
          return (
            <li
              key={team.id}
              className={`brick brick-flat tone-${team.tone} team-tile px-1.5 pb-2 pt-2 text-center ${isActive ? "" : "opacity-60 saturate-50"}`}
              aria-current={isActive ? "true" : undefined}
            >
              <span className="w-full truncate text-xs font-bold leading-tight">{team.name}</span>
              <Face kind={toneKind(team.tone)} className="play-face-sm" />
              <span className="font-display text-3xl font-semibold tabular-nums leading-none">{team.score}</span>
              {editing && (
                <span className="mt-2 flex gap-1">
                  <button
                    type="button"
                    aria-label={`Take a point from ${team.name}`}
                    onClick={() => onAdjust(team.id, -1)}
                    className="keycap tone-white h-8 w-8 text-base"
                  >
                    −
                  </button>
                  <button
                    type="button"
                    aria-label={`Give a point to ${team.name}`}
                    onClick={() => onAdjust(team.id, 1)}
                    className="keycap tone-white h-8 w-8 text-base"
                  >
                    +
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </section>
  );
}

const CONFETTI = ["#ff5a36", "#ffbf2f", "#5a8bff", "#1fb57a", "#7c5cff", "#ff8abf"];

export function TeamStandings({
  teams,
  glyph,
  history,
  onRematch,
  onNewSetup,
}: {
  teams: ScoredTeam[];
  glyph: GlyphKind;
  /** The "every turn" breakdown, if there is one. */
  history?: ReactNode;
  onRematch: () => void;
  onNewSetup: () => void;
}) {
  const ranked = [...teams].sort((a, b) => b.score - a.score);
  const top = ranked[0]?.score ?? 0;
  const winners = ranked.filter((t) => t.score === top);
  const tie = winners.length > 1;

  return (
    <div className="relative flex flex-col gap-7">
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 -top-4 h-48 overflow-hidden">
        {Array.from({ length: 18 }, (_, i) => (
          <span
            key={i}
            className="absolute top-0 block h-3 w-2 rounded-sm"
            style={{
              left: `${(i * 37) % 100}%`,
              background: CONFETTI[i % CONFETTI.length],
              animation: `confetti-fall ${1.6 + (i % 5) * 0.35}s ${(i % 6) * 0.15}s ease-in forwards`,
            }}
          />
        ))}
      </div>

      <div className="flex flex-col items-center text-center">
        <Winners kinds={winners.map((w) => toneKind(w.tone))} glyph={glyph} />
        <p className="mt-4 font-medium text-ink-soft">{tie ? "It's a tie!" : "And the winner is"}</p>
        <h2 className="mt-1 font-display text-[clamp(2.2rem,10vw,3.5rem)] font-semibold leading-none tracking-[-0.04em]">
          {winners.map((w) => w.name).join(" & ")}
        </h2>
      </div>

      <ol className="flex flex-col gap-3">
        {ranked.map((team, i) => (
          <li key={team.id} className={`brick brick-flat tone-${team.tone} flex items-center gap-3 px-4 py-3`}>
            <span className="font-display text-lg font-semibold text-ink/65">
              {team.score === top ? "★" : `#${i + 1}`}
            </span>
            <Face kind={toneKind(team.tone)} className="play-face-sm" />
            <span className="flex-1 font-display text-lg font-semibold">{team.name}</span>
            <span className="font-display text-3xl font-semibold tabular-nums">{team.score}</span>
          </li>
        ))}
      </ol>

      {history}

      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={onRematch} className="btn tone-game min-h-14 text-lg">
          Rematch
        </button>
        <button type="button" onClick={onNewSetup} className="btn tone-white min-h-14">
          Change teams & settings
        </button>
      </div>
    </div>
  );
}

/** A collapsible "every turn" list under the final standings. */
export function TurnHistory({ count, children }: { count: number; children: ReactNode }) {
  if (count === 0) return null;
  return (
    <details className="inset-well group p-4">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-bold [&::-webkit-details-marker]:hidden">
        <span className="inline-block transition-transform group-open:rotate-90">▸</span> Every turn ({count})
      </summary>
      <ul className="mt-3 flex flex-col gap-3 text-sm">{children}</ul>
    </details>
  );
}
