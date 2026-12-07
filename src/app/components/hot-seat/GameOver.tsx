"use client";

import { scoreOf, teamScore, useHotSeat } from "@/store/hotSeatStore";
import { Face, Winners } from "../play/Cast";
import { toneKind } from "../play/kinds";

const CONFETTI = ["#ff5a36", "#ffbf2f", "#5a8bff", "#1fb57a", "#7c5cff", "#ff8abf"];

export default function GameOver() {
  const s = useHotSeat();

  const ranked = s.teams
    .map((team) => ({ team, score: teamScore(team, s.history) }))
    .sort((a, b) => b.score - a.score);
  const top = ranked[0]?.score ?? 0;
  const winners = ranked.filter((r) => r.score === top);
  const tie = winners.length > 1;
  const nameOf = (id: string) => s.teams.find((t) => t.id === id)?.name;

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
        <Winners kinds={winners.map((w) => toneKind(w.team.tone))} glyph="chair" />
        <p className="mt-4 font-medium text-ink-soft">
          {tie ? "It's a tie!" : "And the winner is"}
        </p>
        <h2 className="mt-1 font-display text-[clamp(2.2rem,10vw,3.5rem)] font-semibold leading-none tracking-[-0.04em]">
          {winners.map((w) => w.team.name).join(" & ")}
        </h2>
      </div>

      <ol className="flex flex-col gap-3">
        {ranked.map(({ team, score }, i) => (
          <li key={team.id} className={`brick brick-flat tone-${team.tone} flex items-center gap-3 px-4 py-3`}>
            <span className="font-display text-lg font-semibold text-ink/65">
              {score === top ? "★" : `#${i + 1}`}
            </span>
            <Face kind={toneKind(team.tone)} className="play-face-sm" />
            <span className="flex-1 font-display text-lg font-semibold">{team.name}</span>
            <span className="font-display text-3xl font-semibold tabular-nums">{score}</span>
          </li>
        ))}
      </ol>

      {s.history.length > 0 && (
        <details className="inset-well group p-4">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-bold [&::-webkit-details-marker]:hidden">
            <span className="inline-block transition-transform group-open:rotate-90">▸</span>{" "}
            Every turn ({s.history.length})
          </summary>
          <ul className="mt-3 flex flex-col gap-3 text-sm">
            {s.history.map((h, i) => (
              <li key={i}>
                <p className="font-bold">
                  {nameOf(h.teamId)}
                  {h.guesser ? ` · ${h.guesser}` : ""}
                  <span className="text-ink/65"> · {scoreOf(h.words)} scored</span>
                </p>
                <p className="mt-0.5 text-ink/65">
                  {h.words.length === 0
                    ? "No words"
                    : h.words.map((w, j) => (
                        <span key={j} className={w.verdict === "got" ? "font-semibold text-ink" : "line-through"}>
                          {w.word}
                          {j < h.words.length - 1 ? ", " : ""}
                        </span>
                      ))}
                </p>
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={s.rematch} className="btn tone-game min-h-14 text-lg">
          Rematch
        </button>
        <button type="button" onClick={s.newSetup} className="btn tone-white min-h-14">
          Change teams & settings
        </button>
      </div>
    </div>
  );
}
