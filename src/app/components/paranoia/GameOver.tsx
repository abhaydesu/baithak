"use client";

import { shortNames } from "@/lib/joinNames";
import { timesNamed, useParanoia } from "@/store/paranoiaStore";
import { Face, Winners } from "../play/Cast";
import { playerKind } from "../play/kinds";
import { AgainButtons } from "../play/PromptPieces";

export default function GameOver() {
  const s = useParanoia();
  const table = s.players
    .map((p) => ({ ...p, times: timesNamed(s.history, p.id) }))
    .sort((a, b) => b.times - a.times);
  const most = table[0]?.times ?? 0;
  const top = most > 0 ? table.filter((p) => p.times === most) : [];
  const names = shortNames(top.map((p) => p.name));
  const shown = s.history.filter((h) => h.question !== null);
  const secret = s.history.length - shown.length;
  const nameOf = (id: string) => s.players.find((p) => p.id === id)?.name ?? "Someone";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <Winners kinds={top.map((p) => playerKind(s.players, p.id))} glyph="coin" />
        <h2 className="mt-3 max-w-full text-balance break-words font-display text-4xl font-semibold tracking-[-0.04em]">
          {top.length === 0 ? "Game over" : top.length === table.length ? "Everyone's a suspect" : `Everyone had ${names} in mind`}
        </h2>
        <p className="mt-2 max-w-md text-balance text-ink/75">
          {s.history.length === 0
            ? "No names were named."
            : secret === 0
              ? "Every question came out. Nothing left to wonder about."
              : `${secret} ${secret === 1 ? "question" : "questions"} nobody will ever explain. Sleep well.`}
        </p>
      </div>

      {s.history.length > 0 && (
        <ol className="flex flex-col gap-2">
          {table.map((p) => (
            <li
              key={p.id}
              className={`brick brick-flat ${p.times === most ? "tone-yellow" : "tone-white"} flex items-center gap-3 px-4 py-2.5`}
            >
              <Face kind={playerKind(s.players, p.id)} className="play-face-sm" />
              <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
              <span className="shrink-0 text-sm text-ink/75">
                named{" "}
                <strong className="font-display text-xl font-semibold tabular-nums text-ink">{p.times}</strong>{" "}
                {p.times === 1 ? "time" : "times"}
              </span>
            </li>
          ))}
        </ol>
      )}

      {shown.length > 0 && (
        <section>
          <h3 className="play-label mb-3">Out in the open</h3>
          <ul className="flex flex-col gap-2">
            {shown.map((h, i) => (
              <li key={i} className="inset-well px-4 py-3">
                <strong className="block">{h.question}</strong>
                <span className="text-sm text-ink/75">
                  {nameOf(h.askedId)} said {nameOf(h.namedId)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <AgainButtons onAgain={s.rematch} onSetup={s.newSetup} />
    </div>
  );
}
