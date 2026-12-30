"use client";

import { cardName } from "@/lib/hilo/cards";
import { useKingsCup } from "@/store/kingsCupStore";
import { Winners } from "../play/Cast";
import { playerKind } from "../play/kinds";
import { AgainButtons, Fold } from "../play/PromptPieces";

export default function GameOver() {
  const s = useKingsCup();
  const fourthKing = s.kings[3];
  const fourthPlayer = fourthKing?.playerId
    ? s.players.find((p) => p.id === fourthKing.playerId)
    : undefined;
  const nameOf = (id: string | null) =>
    (id ? s.players.find((p) => p.id === id)?.name : null) ?? "Someone";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <Winners
          kinds={fourthPlayer ? [playerKind(s.players, fourthPlayer.id)] : []}
          glyph="chalice"
        />
        <h2 className="mt-3 max-w-full text-balance break-words font-display text-4xl font-semibold tracking-[-0.04em]">
          {fourthPlayer
            ? `${fourthPlayer.name} pulled the 4th King!`
            : s.kings.length >= 4
              ? "The King's Cup is drained!"
              : "Deck finished!"}
        </h2>
        <p className="mt-2 max-w-md text-balance text-ink/75">
          {s.drawnCount === 0
            ? "No cards were drawn."
            : `${s.drawnCount} ${s.drawnCount === 1 ? "card" : "cards"} drawn, ${s.kings.length} ${s.kings.length === 1 ? "King" : "Kings"} pulled${s.rules.length > 0 ? `, and ${s.rules.length} house ${s.rules.length === 1 ? "rule" : "rules"} survived` : ""}.`}
        </p>
      </div>

      {s.kings.length > 0 && (
        <section>
          <h3 className="play-label mb-3">The Kings</h3>
          <ol className="flex flex-col gap-2">
            {s.kings.map((k, i) => (
              <li
                key={`${k.card.suit}-${i}`}
                className={`brick brick-flat ${i === 3 ? "tone-yellow" : "tone-white"} flex items-center justify-between gap-3 px-4 py-2.5`}
              >
                <span className="font-bold">
                  {i === 3 ? "4th King (Cup!)" : `King #${i + 1}`}
                </span>
                <span className="truncate text-sm text-ink/75">
                  {s.settings.withNames ? `${nameOf(k.playerId)} · ` : ""}
                  {cardName(k.card)}
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {s.rules.length > 0 && (
        <Fold title={`House rules invented (${s.rules.length})`}>
          {s.rules.map((r) => (
            <li key={r.id}>
              <strong className="text-ink">{r.text}</strong>
              {s.settings.withNames && r.authorId && (
                <span className="text-ink/65"> — {nameOf(r.authorId)}</span>
              )}
            </li>
          ))}
        </Fold>
      )}

      <AgainButtons onAgain={s.rematch} onSetup={s.newSetup} />
    </div>
  );
}
