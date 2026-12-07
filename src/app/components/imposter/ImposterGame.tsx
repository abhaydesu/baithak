"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useImposter } from "@/store/imposterStore";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import {
  Discuss,
  Guess,
  Pass,
  Reveal,
  RoundOver,
  Verdict,
  Vote,
} from "./RoundScreens";
import Scoreboard from "./Scoreboard";
import Setup from "./Setup";

export default function ImposterGame() {
  const phase = useImposter((s) => s.phase);
  const { hydrated, inGame } = useGameLifecycle("imposter", useImposter, phase);

  if (!hydrated) {
    return <Stage slug="imposter" loading="Shuffling the cards…" />;
  }

  // Every player sees the same colours, so nobody can tell cards apart from
  // across the room.
  const tone = phase === "setup" || phase === "gameover" ? "white" : "yellow";

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="imposter" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "pass" && <Pass />}
        {phase === "reveal" && <Reveal />}
        {phase === "discuss" && <Discuss />}
        {phase === "vote" && <Vote />}
        {phase === "verdict" && <Verdict />}
        {phase === "guess" && <Guess />}
        {phase === "roundover" && <RoundOver />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
