"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useLikely } from "@/store/likelyStore";
import { TopBar } from "../play/PromptPieces";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { CardScreen, PointScreen, ResultScreen, VoteScreen } from "./Screens";
import Setup from "./Setup";

export default function LikelyGame() {
  const s = useLikely();
  const { phase, settings } = s;
  const { hydrated, inGame } = useGameLifecycle("most-likely-to", useLikely, phase);

  if (!hydrated) {
    return <Stage slug="most-likely-to" loading="Rounding up suspects…" />;
  }

  return (
    <div className="play-game">
      {inGame && (
        <TopBar muted={s.muted} onToggleMuted={s.toggleMuted} onEnd={s.endGame}>
          Card {s.history.length + 1}
          {settings.cards !== null && ` of ${settings.cards}`}
        </TopBar>
      )}
      <Stage slug="most-likely-to" phase={phase} tone={phase === "result" ? "yellow" : "purple"}>
        {phase === "setup" && <Setup />}
        {phase === "card" && <CardScreen />}
        {phase === "point" && <PointScreen />}
        {phase === "vote" && <VoteScreen />}
        {phase === "result" && <ResultScreen />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
