"use client";

import { playerScore, useCategories } from "@/store/categoriesStore";
import { Face, Winners } from "../play/Cast";
import { playerKind } from "../play/kinds";

export default function GameOver() {
  const s = useCategories();
  const standings = s.players
    .map((p) => ({ ...p, score: playerScore(s, p.id) }))
    .sort((a, b) => b.score - a.score);
  const top = standings[0]?.score ?? 0;
  const winners = standings.filter((p) => p.score === top && top > 0);
  const best = [...s.history].sort((a, b) => b.count - a.count)[0];
  const nameOf = (id: string) => s.players.find((p) => p.id === id)?.name;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <Winners kinds={winners.map((p) => playerKind(s.players, p.id))} glyph="bolt" />
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em]">
          {winners.length === 1
            ? `${winners[0].name} wins!`
            : winners.length > 1
              ? "It's a tie!"
              : "Game over"}
        </h2>
        {best && best.count > 0 && (
          <p className="mt-1 text-ink/65">
            Best turn: {nameOf(best.playerId)} with {best.count} on “{best.topic}”
          </p>
        )}
      </div>

      <ol className="flex flex-col gap-2">
        {standings.map((p, i) => (
          <li
            key={p.id}
            className={`brick brick-flat ${p.score === top && top > 0 ? "tone-yellow" : "tone-white"} flex items-center gap-3 px-4 py-2.5`}
          >
            <span className="w-6 font-display font-semibold text-ink/65">{i + 1}</span>
            <Face kind={playerKind(s.players, p.id)} className="play-face-sm" />
            <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
            <span className="font-display text-2xl font-semibold tabular-nums">
              {p.score}
            </span>
          </li>
        ))}
      </ol>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={s.rematch} className="btn tone-game min-h-14 sm:flex-1">
          Play again
        </button>
        <button type="button" onClick={s.newSetup} className="btn tone-white min-h-14 sm:flex-1">
          Change settings
        </button>
      </div>
    </div>
  );
}
