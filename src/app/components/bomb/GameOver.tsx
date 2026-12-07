"use client";

import { useBomb } from "@/store/bombStore";
import { Face, Lives, Winners } from "../play/Cast";
import { playerKind } from "../play/kinds";

export default function GameOver() {
  const s = useBomb();
  const standings = [...s.players].sort(
    (a, b) => (s.lives[b.id] ?? 0) - (s.lives[a.id] ?? 0),
  );
  const top = s.lives[standings[0]?.id] ?? 0;
  const winners = standings.filter((p) => (s.lives[p.id] ?? 0) === top && top > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <Winners kinds={winners.map((p) => playerKind(s.players, p.id))} glyph="bomb" />
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em]">
          {winners.length === 1
            ? `${winners[0].name} survives!`
            : winners.length > 1
              ? "It's a tie!"
              : "Game over"}
        </h2>
        <p className="mt-1 text-ink/65">
          {s.round} round{s.round === 1 ? "" : "s"} played
        </p>
      </div>

      <ol className="flex flex-col gap-2">
        {standings.map((p, i) => {
          const lives = s.lives[p.id] ?? 0;
          return (
            <li
              key={p.id}
              className={`brick brick-flat ${winners.includes(p) ? "tone-yellow" : "tone-white"} flex items-center gap-3 px-4 py-2.5`}
            >
              <span className="w-6 font-display font-semibold text-ink/65">
                {i + 1}
              </span>
              <Face kind={playerKind(s.players, p.id)} className="play-face-sm" />
              <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
              <Lives left={lives} />
            </li>
          );
        })}
      </ol>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={s.rematch} className="btn tone-game min-h-14 sm:flex-1">
          Play again
        </button>
        <button type="button" onClick={s.newSetup} className="btn tone-white min-h-14 sm:flex-1">
          Change players
        </button>
      </div>
    </div>
  );
}
