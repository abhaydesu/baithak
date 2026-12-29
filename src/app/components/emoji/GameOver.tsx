"use client";

import { movieOf } from "@/lib/emoji/movies";
import { scoreOf, useEmoji } from "@/store/emojiStore";
import { Winners } from "../play/Cast";
import { PlayerStandings } from "../play/PlayerScores";
import { AgainButtons, Fold } from "../play/PromptPieces";

export default function GameOver() {
  const s = useEmoji();
  const { history } = s;
  const { scores } = s.settings;
  const nameOf = (id: string | null) => s.players.find((p) => p.id === id)?.name;

  const credits = history.length > 0 && (
    <Fold title={`Every movie (${history.length})`}>
      {history.map((h, i) => (
        <li key={i} className="flex flex-wrap items-baseline justify-between gap-x-3">
          <span>
            <strong>{h.title}</strong> <span className="text-base">{movieOf(h.title)?.emoji}</span>
          </span>
          {scores && <span className="text-ink/65">{nameOf(h.playerId) ?? "Nobody"}</span>}
        </li>
      ))}
    </Fold>
  );

  if (scores) {
    return (
      <PlayerStandings
        players={s.players.map((p) => ({ ...p, score: scoreOf(history, p.id) }))}
        glyph="popcorn"
        history={credits}
        onRematch={s.rematch}
        onNewSetup={s.newSetup}
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col items-center text-center">
        <Winners kinds={[]} glyph="popcorn" />
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em]">The end</h2>
        <p className="mt-2 text-ink/75">
          {history.length} {history.length === 1 ? "movie" : "movies"}. Roll the credits.
        </p>
      </div>
      {credits}
      <AgainButtons onAgain={s.rematch} onSetup={s.newSetup} />
    </div>
  );
}
