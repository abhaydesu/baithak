"use client";

import { shortNames } from "@/lib/joinNames";
import { sidesOf } from "@/lib/rather/prompts";
import { mindsChanged, pairs, timesPaid, useRather } from "@/store/ratherStore";
import { Face, Winners } from "../play/Cast";
import { playerKind } from "../play/kinds";
import { AgainButtons, Fold } from "../play/PromptPieces";

export default function GameOver() {
  const s = useRather();
  const { mode } = s.settings;
  const cards = s.history.length;
  const debate = mode === "debate";
  const table = s.players
    .map((p) => ({ ...p, n: debate ? mindsChanged(s.history, p.id) : timesPaid(s.players, s.history, p.id) }))
    .sort((a, b) => b.n - a.n);
  const most = table[0]?.n ?? 0;
  const counted = mode !== "cards" && most > 0;
  const top = table.filter((p) => p.n === most);
  const tie = top.length === table.length;
  const names = shortNames(top.map((p) => p.name));
  const pair = mode === "cards" ? null : pairs(s.players, s.history);
  const nameOf = (id: string) => s.players.find((p) => p.id === id)?.name ?? "Someone";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <Winners kinds={counted && !tie ? top.map((p) => playerKind(s.players, p.id)) : []} glyph="signpost" />
        <h2 className="mt-3 max-w-full text-balance break-words font-display text-4xl font-semibold tracking-[-0.04em]">
          {!counted ? "That's a wrap" : tie ? "It's a tie!" : debate ? `${names} could sell anything` : `${names} against the world`}
        </h2>
        <p className="mt-2 max-w-md text-balance text-ink/75">
          {cards === 0
            ? "Nobody had to choose."
            : !counted
              ? `${cards} impossible ${cards === 1 ? "choice" : "choices"} made.`
              : debate
                ? `${most} ${most === 1 ? "mind" : "minds"} changed.`
                : `Took ${most} ${most === 1 ? "sip" : "sips"} in ${cards} ${cards === 1 ? "card" : "cards"}.`}
        </p>
      </div>

      {counted && (
        <section>
          <h3 className="play-label mb-3">{debate ? "Minds changed" : "Sips taken"}</h3>
          <ol className="flex flex-col gap-2">
            {table.map((p) => (
              <li
                key={p.id}
                className={`brick brick-flat ${!tie && p.n === most ? "tone-yellow" : "tone-white"} flex items-center gap-3 px-4 py-2.5`}
              >
                <Face kind={playerKind(s.players, p.id)} className="play-face-sm" />
                <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
                <span className="shrink-0 font-display text-xl font-semibold tabular-nums">{p.n}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {pair && (
        <ul className="grid gap-2 sm:grid-cols-2">
          {[
            { label: "Same brain", ...pair.alike },
            { label: "Never put them in a car together", ...pair.apart },
          ].map((p) => (
            <li key={p.label} className="inset-well px-4 py-3">
              <p className="text-sm text-ink/65">{p.label}</p>
              <p className="font-bold">
                {nameOf(p.ids[0])} and {nameOf(p.ids[1])}
              </p>
              <p className="text-sm text-ink/75">
                chose the same {p.same} of {cards} times
              </p>
            </li>
          ))}
        </ul>
      )}

      {cards > 0 && (
        <Fold title={`Every card (${cards})`}>
          {s.history.map((h, i) => {
            const [a, b] = sidesOf(h.text);
            const pink = h.first.length;
            return (
              <li key={i}>
                <p>
                  <strong>{a}</strong> or <strong>{b}</strong>
                </p>
                {mode !== "cards" && (
                  <p className="mt-0.5 text-ink/65">
                    {pink} to {s.players.length - pink}
                  </p>
                )}
              </li>
            );
          })}
        </Fold>
      )}

      <AgainButtons onAgain={s.rematch} onSetup={s.newSetup} />
    </div>
  );
}
