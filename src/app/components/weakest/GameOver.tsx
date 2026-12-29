"use client";

import { nameOf, useWeakest } from "@/store/weakestStore";
import { Face, Winners } from "../play/Cast";
import { playerKind } from "../play/kinds";

export default function GameOver() {
  const s = useWeakest();
  const order = [...s.out].reverse();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <Winners kinds={s.winnerId ? [playerKind(s.players, s.winnerId)] : []} glyph="chain" />
        <p className="mt-4 font-medium text-ink-soft">
          {s.winnerId ? "The strongest link" : "Game over"}
        </p>
        <h2 className="mt-1 font-display text-[clamp(2.2rem,10vw,3.5rem)] font-semibold leading-none tracking-[-0.04em]">
          {s.winnerId ? nameOf(s, s.winnerId) : "No winner"}
        </h2>
      </div>

      {order.length > 0 && (
        <div>
          <p className="mb-2 font-medium text-ink-soft">
            Voted out, latest first
          </p>
          <ol className="flex flex-col gap-2">
            {order.map((id, i) => (
              <li key={id} className="brick brick-flat tone-white flex items-center gap-3 px-4 py-2.5">
                <span className="w-6 font-display font-semibold text-ink/65">{i + 2}</span>
                <Face kind={playerKind(s.players, id)} className="play-face-sm" />
                <span className="min-w-0 flex-1 truncate font-bold">{nameOf(s, id)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button type="button" onClick={s.rematch} className="btn tone-game min-h-14 sm:flex-1">
          Play again
        </button>
        <button type="button" onClick={s.newSetup} className="btn tone-white min-h-14 sm:flex-1">
          Change quizmaster or players
        </button>
      </div>
    </div>
  );
}
