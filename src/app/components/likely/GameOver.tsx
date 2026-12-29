"use client";

import { joinNames, shortNames } from "@/lib/joinNames";
import { titlesOf, useLikely } from "@/store/likelyStore";
import { Face, Winners } from "../play/Cast";
import { playerKind } from "../play/kinds";
import { AgainButtons, Fold } from "../play/PromptPieces";

/** The yearbook: what everyone turned out to be most likely to do. */
export default function GameOver() {
  const s = useLikely();
  const cards = s.history.length;
  const table = s.players
    .map((p) => ({ ...p, titles: titlesOf(s.history, p.id) }))
    .sort((a, b) => b.titles.length - a.titles.length);
  const missed = table.filter((p) => p.titles.length === 0);
  const most = table[0]?.titles.length ?? 0;
  const counted = s.settings.mode !== "cards" && most > 0;
  const top = table.filter((p) => p.titles.length === most);
  const names = shortNames(top.map((p) => p.name));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <Winners kinds={counted ? top.map((p) => playerKind(s.players, p.id)) : []} glyph="point" />
        <h2 className="mt-3 max-w-full text-balance break-words font-display text-4xl font-semibold tracking-[-0.04em]">
          {!counted ? "That's a wrap" : top.length === table.length ? "It's a tie!" : `It was ${names} all along`}
        </h2>
        <p className="mt-2 max-w-md text-balance text-ink/75">
          {counted
            ? `Picked ${most} ${most === 1 ? "time" : "times"} in ${cards} ${cards === 1 ? "card" : "cards"}.`
            : cards === 0
              ? "Nobody got accused of anything."
              : `${cards} ${cards === 1 ? "card" : "cards"}, and hopefully no lost friends.`}
        </p>
      </div>

      {counted && (
        <section>
          <h3 className="play-label mb-3">The yearbook</h3>
          <ul className="grid gap-2 sm:grid-cols-2">
            {table.filter((p) => p.titles.length > 0).map((p) => (
              <li key={p.id} className="brick brick-flat tone-white p-4">
                <div className="flex items-center gap-3">
                  <Face kind={playerKind(s.players, p.id)} className="play-face-sm" />
                  <span className="min-w-0 flex-1 truncate font-display text-lg font-semibold">{p.name}</span>
                  <span className="shrink-0 font-display text-xl font-semibold tabular-nums">{p.titles.length}</span>
                </div>
                <p className="mt-2 text-sm text-ink/75">
                  Most likely to {joinNames(p.titles.slice(-3))}
                </p>
              </li>
            ))}
          </ul>
          {missed.length > 0 && (
            <p className="inset-well mt-2 px-4 py-3 text-sm text-ink/75">
              <strong className="text-ink">Never picked:</strong> {joinNames(missed.map((p) => p.name))}. Suspicious.
            </p>
          )}
        </section>
      )}

      {cards > 0 && (
        <Fold title={`Every card (${cards})`}>
          {s.history.map((h, i) => (
            <li key={i}>
              <p className="font-bold">{h.text}</p>
              {counted && (
                <p className="mt-0.5 text-ink/65">
                  {h.winners.length
                    ? joinNames(h.winners.map((id) => s.players.find((p) => p.id === id)?.name ?? "Someone"))
                    : "Too close to call"}
                </p>
              )}
            </li>
          ))}
        </Fold>
      )}

      <AgainButtons onAgain={s.rematch} onSetup={s.newSetup} />
    </div>
  );
}
