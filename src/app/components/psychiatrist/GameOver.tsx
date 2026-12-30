"use client";

import { usePsychiatrist } from "@/store/psychiatristStore";
import { PlayerStandings } from "../play/PlayerScores";
import { Fold } from "../play/PromptPieces";

function formatClock(sec: number) {
  const m = Math.floor(sec / 60);
  const r = sec % 60;
  return m > 0 ? `${m}m ${r}s` : `${r}s`;
}

export default function GameOver() {
  const s = usePsychiatrist();
  const nameOf = (id: string) => s.players.find((p) => p.id === id)?.name ?? "Someone";

  return (
    <PlayerStandings
      players={s.players}
      glyph="clipboard"
      onRematch={s.rematch}
      onNewSetup={s.newSetup}
      history={
        s.history.length > 0 ? (
          <Fold title={`Every diagnosis from tonight (${s.history.length})`}>
            {s.history.map((h) => (
              <li key={h.round} className="flex flex-col gap-0.5">
                <p className="font-bold text-ink">
                  Round {h.round}: {nameOf(h.psychiatristId)} (
                  {h.outcome === "guessed" ? `cracked in ${formatClock(h.elapsedSec)}` : "stumped"})
                </p>
                <p className="text-ink/75">{h.quirk}</p>
              </li>
            ))}
          </Fold>
        ) : undefined
      }
    />
  );
}
