"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useWeakest } from "@/store/weakestStore";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import Scoreboard from "./Scoreboard";
import { Final, Intro, RoundOver, RoundScreen, Vote } from "./Screens";
import Setup from "./Setup";

export default function WeakestGame() {
  const phase = useWeakest((s) => s.phase);
  const { hydrated, inGame } = useGameLifecycle("weakest-link", useWeakest, phase);

  if (!hydrated) {
    return <Stage slug="weakest-link" loading="Warming up the quizmaster…" />;
  }

  const tone = phase === "vote" ? "red" : "blue";

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="weakest-link" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "intro" && <Intro />}
        {phase === "round" && <RoundScreen />}
        {phase === "roundover" && <RoundOver />}
        {phase === "vote" && <Vote />}
        {phase === "final" && <Final />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
