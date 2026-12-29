"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useNever } from "@/store/neverStore";
import { TopBar } from "../play/PromptPieces";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { CardScreen, ResultScreen } from "./Screens";
import Setup from "./Setup";

export default function NeverGame() {
  const s = useNever();
  const { phase } = s;
  const { hydrated, inGame } = useGameLifecycle("never-have-i-ever", useNever, phase);

  if (!hydrated) {
    return <Stage slug="never-have-i-ever" loading="Digging up secrets…" />;
  }

  return (
    <div className="play-game">
      {inGame && (
        <TopBar muted={s.muted} onToggleMuted={s.toggleMuted} onEnd={s.endGame}>
          Card {s.history.length + 1}
        </TopBar>
      )}
      <Stage slug="never-have-i-ever" phase={phase} tone={phase === "result" ? "yellow" : "orange"}>
        {phase === "setup" && <Setup />}
        {phase === "card" && <CardScreen />}
        {phase === "result" && <ResultScreen />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
