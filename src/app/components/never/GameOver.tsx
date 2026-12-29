"use client";

import { joinNames } from "@/lib/joinNames";
import { doneCount, fingersLeft, useNever } from "@/store/neverStore";
import { Face, Winners } from "../play/Cast";
import { playerKind } from "../play/kinds";

export default function GameOver() {
  const s = useNever();
  const { mode } = s.settings;
  const cards = s.history.length;
  const counted = mode !== "cards" && cards > 0;

  const table = s.players
    .map((p) => ({ ...p, done: doneCount(s, p.id), left: fingersLeft(s, p.id) }))
    .sort((a, b) => (mode === "fingers" ? a.done - b.done : b.done - a.done));
  const top = table.filter((p) => p.done === table[0].done);
  const names = joinNames(top.map((p) => p.name));
  const allSame = top.length === table.length;
  // Sorted the other way round in each mode, so the last row is the other extreme.
  const other = table.filter((p) => p.done === table[table.length - 1].done);
  const otherNames = joinNames(other.map((p) => p.name));

  const title = !counted
    ? "That's a wrap"
    : allSame
      ? "It's a tie!"
      : mode === "fingers"
        ? `${names} ${top.length === 1 ? "wins!" : "win!"}`
        : `${names} ${top.length === 1 ? "has" : "have"} done it all`;
  const line = !counted
    ? cards === 0
      ? "No confessions this time."
      : `${cards} ${cards === 1 ? "card" : "cards"}, and hopefully some good stories.`
    : allSame
      ? "You're all exactly as bad as each other."
      : mode === "fingers"
        ? `Most fingers left. ${otherNames} ${other.length === 1 ? "has" : "have"} lived the most.`
        : `And ${otherNames} ${other.length === 1 ? "claims" : "claim"} to be the innocent ${other.length === 1 ? "one" : "ones"}.`;

  const onlyOne = s.history.filter((h) => h.who.length === 1);
  const nameOf = (id: string) => s.players.find((p) => p.id === id)?.name ?? "Someone";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <Winners kinds={counted && !allSame ? top.map((p) => playerKind(s.players, p.id)) : []} glyph="fingers" />
        <h2 className="mt-3 max-w-full text-balance break-words font-display text-4xl font-semibold tracking-[-0.04em]">{title}</h2>
        <p className="mt-2 max-w-md text-balance text-ink/75">{line}</p>
      </div>

      {counted && (
        <ol className="flex flex-col gap-2">
          {table.map((p) => (
            <li
              key={p.id}
              className={`brick brick-flat ${!allSame && p.done === top[0].done ? "tone-yellow" : "tone-white"} flex items-center gap-3 px-4 py-2.5`}
            >
              <Face kind={playerKind(s.players, p.id)} className="play-face-sm" />
              <span className="min-w-0 flex-1 truncate font-bold">{p.name}</span>
              <span className="shrink-0 text-sm text-ink/75">
                <strong className="font-display text-xl font-semibold tabular-nums text-ink">
                  {mode === "fingers" ? p.left : p.done}
                </strong>{" "}
                {mode === "fingers" ? "left" : `of ${cards}`}
              </span>
            </li>
          ))}
        </ol>
      )}

      {counted && onlyOne.length > 0 && s.players.length > 2 && (
        <section>
          <h3 className="play-label mb-3">Only one of you has…</h3>
          <ul className="flex flex-col gap-2">
            {onlyOne.slice(-6).map((h, i) => (
              <li key={i} className="inset-well px-4 py-3">
                <strong>{nameOf(h.who[0])}</strong>
                <span className="block text-ink/75">“{h.text}”</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {cards > 0 && (
        <details className="inset-well group p-4">
          <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-bold [&::-webkit-details-marker]:hidden">
            <span className="inline-block transition-transform group-open:rotate-90">▸</span> Every card ({cards})
          </summary>
          <ul className="mt-3 flex flex-col gap-3 text-sm">
            {s.history.map((h, i) => (
              <li key={i}>
                <p className="font-bold">{h.text}</p>
                {counted && (
                  <p className="mt-0.5 text-ink/65">{h.who.length ? joinNames(h.who.map(nameOf)) : "Nobody"}</p>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={s.rematch} className="btn tone-game min-h-14 text-lg">
          Play again
        </button>
        <button type="button" onClick={s.newSetup} className="btn tone-white min-h-14">
          Change players & packs
        </button>
      </div>
    </div>
  );
}
