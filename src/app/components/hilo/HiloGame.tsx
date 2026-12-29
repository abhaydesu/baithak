"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useHilo } from "@/store/hiloStore";
import { TopBar } from "../play/PromptPieces";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { BustScreen, PlayScreen } from "./Screens";
import Setup from "./Setup";

export default function HiloGame() {
  const s = useHilo();
  const { phase, pile } = s;
  const { hydrated, inGame } = useGameLifecycle("higher-or-lower", useHilo, phase);

  if (!hydrated) {
    return <Stage slug="higher-or-lower" loading="Shuffling the deck…" />;
  }

  return (
    <div className="play-game">
      {inGame && (
        <TopBar muted={s.muted} onToggleMuted={s.toggleMuted} onEnd={s.endGame}>
          {pile.length} {pile.length === 1 ? "card" : "cards"} left
        </TopBar>
      )}
      <Stage slug="higher-or-lower" phase={phase} tone={phase === "bust" ? "red" : "green"}>
        {phase === "setup" && <Setup />}
        {phase === "play" && <PlayScreen />}
        {phase === "bust" && <BustScreen />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
