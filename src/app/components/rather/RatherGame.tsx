"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useRather } from "@/store/ratherStore";
import { TopBar } from "../play/PromptPieces";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { CardScreen, ResultScreen, SidesScreen, SpeakScreen, SwitchScreen } from "./Screens";
import Setup from "./Setup";

export default function RatherGame() {
  const s = useRather();
  const { phase, settings } = s;
  const { hydrated, inGame } = useGameLifecycle("would-you-rather", useRather, phase);

  if (!hydrated) {
    return <Stage slug="would-you-rather" loading="Finding something impossible…" />;
  }

  return (
    <div className="play-game">
      {inGame && (
        <TopBar muted={s.muted} onToggleMuted={s.toggleMuted} onEnd={s.endGame}>
          Card {s.history.length + 1}
          {settings.cards !== null && ` of ${settings.cards}`}
        </TopBar>
      )}
      <Stage slug="would-you-rather" phase={phase} tone="yellow">
        {phase === "setup" && <Setup />}
        {phase === "card" && <CardScreen />}
        {phase === "sides" && <SidesScreen />}
        {phase === "speak" && <SpeakScreen key={s.speech} />}
        {phase === "switch" && <SwitchScreen />}
        {phase === "result" && <ResultScreen />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
