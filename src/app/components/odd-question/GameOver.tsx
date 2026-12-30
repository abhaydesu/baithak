"use client";

import { useOddQuestion } from "@/store/oddQuestionStore";
import { PlayerStandings } from "../play/PlayerScores";
import { Fold } from "../play/PromptPieces";

export default function GameOver() {
  const s = useOddQuestion();
  const nameOf = (id: string) => s.players.find((p) => p.id === id)?.name ?? "Someone";

  return (
    <PlayerStandings
      players={s.players}
      glyph="oddq"
      onRematch={s.rematch}
      onNewSetup={s.newSetup}
      history={
        s.history.length > 0 ? (
          <Fold title={`Every round's twist (${s.history.length})`}>
            {s.history.map((h) => (
              <li key={h.round} className="flex flex-col gap-0.5">
                <p className="font-bold text-ink">
                  Round {h.round}: {nameOf(h.oddId)} ({h.caught ? "caught" : "got away"})
                </p>
                <p className="text-ink/75">Group: {h.mainQuestion}</p>
                <p className="text-ink/75">Odd: {h.oddQuestion}</p>
              </li>
            ))}
          </Fold>
        ) : undefined
      }
    />
  );
}
