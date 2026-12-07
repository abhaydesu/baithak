"use client";

import { teamScore, useDumbCharades } from "@/store/dumbCharadesStore";
import { Face, Winners } from "../play/Cast";
import { toneKind } from "../play/kinds";

const CONFETTI = ["#ff5a36", "#ffbf2f", "#5a8bff", "#1fb57a", "#7c5cff", "#ff8abf"];

function formatTime(seconds: number) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function GameOver() {
  const s = useDumbCharades();

  const ranked = s.teams
    .map((team) => ({ team, score: teamScore(team, s.history) }))
    .sort((a, b) => b.score - a.score);
  const top = ranked[0]?.score ?? 0;
  const winners = ranked.filter((r) => r.score === top);
  const tie = winners.length > 1;
  const nameOf = (id: string) => s.teams.find((t) => t.id === id)?.name;
  const fastest = s.history
    .filter((h) => h.outcome === "guessed")
    .sort((a, b) => a.seconds - b.seconds)[0];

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
        <Winners kinds={winners.map((w) => toneKind(w.team.tone))} glyph="clapper" />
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

      {fastest && (
        <p className="inset-well px-4 py-3 text-center text-sm">
          Fastest guess: <strong>{fastest.word}</strong> in{" "}
          <strong>{formatTime(fastest.seconds)}</strong>
          {nameOf(fastest.teamId) && ` by ${nameOf(fastest.teamId)}`}
        </p>
      )}

      {s.history.length > 0 && (
        <details className="inset-well group p-4">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-bold [&::-webkit-details-marker]:hidden">
            <span className="inline-block transition-transform group-open:rotate-90">▸</span>{" "}
            Every movie ({s.history.length})
          </summary>
          <ul className="mt-3 flex flex-col gap-1.5 text-sm">
            {s.history.map((h, i) => (
              <li key={i} className="flex items-center justify-between gap-3">
                <span>
                  <strong>{h.word}</strong>
                  <span className="text-ink/65">
                    {" "}
                    · {nameOf(h.teamId)}
                    {h.actor ? ` (${h.actor})` : ""}
                  </span>
                </span>
                <span className="shrink-0 text-xs font-bold text-ink/65">
                  {h.outcome === "guessed" ? `✓ ${formatTime(h.seconds)}` : `✗ gave up ${formatTime(h.seconds)}`}
                </span>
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
