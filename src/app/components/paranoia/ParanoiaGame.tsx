"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { totalTurns, useParanoia } from "@/store/paranoiaStore";
import { TopBar } from "../play/PromptPieces";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { CallScreen, Handoff, QuestionScreen, RevealScreen } from "./Screens";
import Setup from "./Setup";

export default function ParanoiaGame() {
  const s = useParanoia();
  const { phase } = s;
  const { hydrated, inGame } = useGameLifecycle("paranoia", useParanoia, phase);

  if (!hydrated) {
    return <Stage slug="paranoia" loading="Whispering…" />;
  }

  return (
    <div className="play-game">
      {inGame && (
        <TopBar muted={s.muted} onToggleMuted={s.toggleMuted} onEnd={s.endGame}>
          Question {s.turn + 1} of {totalTurns(s)}
        </TopBar>
      )}
      <Stage slug="paranoia" phase={phase} tone={phase === "call" || phase === "reveal" ? "pink" : "blue"}>
        {phase === "setup" && <Setup />}
        {phase === "handoff" && <Handoff />}
        {phase === "question" && <QuestionScreen />}
        {phase === "call" && <CallScreen />}
        {phase === "reveal" && <RevealScreen />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
