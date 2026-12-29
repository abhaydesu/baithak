"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useEmoji } from "@/store/emojiStore";
import { TopBar } from "../play/PromptPieces";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { AnswerScreen, GuessScreen } from "./Screens";
import Setup from "./Setup";

export default function EmojiGame() {
  const s = useEmoji();
  const { phase, settings } = s;
  const { hydrated, inGame } = useGameLifecycle("guess-the-movie-by-emoji", useEmoji, phase);

  if (!hydrated) {
    return <Stage slug="guess-the-movie-by-emoji" loading="Making popcorn…" />;
  }

  return (
    <div className="play-game">
      {inGame && (
        <TopBar muted={s.muted} onToggleMuted={s.toggleMuted} onEnd={s.endGame}>
          Movie {s.history.length + 1}
          {settings.movies !== null && ` of ${settings.movies}`}
        </TopBar>
      )}
      <Stage slug="guess-the-movie-by-emoji" phase={phase} tone={phase === "answer" ? "green" : "purple"}>
        {phase === "setup" && <Setup />}
        {phase === "guess" && <GuessScreen key={s.title} />}
        {phase === "answer" && <AnswerScreen />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
