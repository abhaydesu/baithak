"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { otherTeam, useTop9 } from "@/store/top9Store";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { Faceoff, Intro, Play, RoundEnd, Steal } from "./RoundScreens";
import Scoreboard from "./Scoreboard";
import Setup from "./Setup";

export default function Top9Game() {
  const phase = useTop9((s) => s.phase);
  // Stage colour follows whoever is on the clock.
  const tone = useTop9((s) => {
    if (s.phase === "play" && s.control !== null)
      return s.teams[s.control].tone;
    if (s.phase === "steal" && s.control !== null)
      return s.teams[otherTeam(s.control)].tone;
    if (s.phase === "roundEnd" && s.roundWinner !== null)
      return s.teams[s.roundWinner].tone;
    if (s.phase === "intro" || s.phase === "faceoff") return "yellow";
    return "white";
  });

  const { hydrated, inGame } = useGameLifecycle("top-9", useTop9, phase);

  if (!hydrated) {
    return <Stage slug="top-9" loading="Setting up the board…" />;
  }

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="top-9" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "intro" && <Intro />}
        {phase === "faceoff" && <Faceoff />}
        {phase === "play" && <Play />}
        {phase === "steal" && <Steal />}
        {phase === "roundEnd" && <RoundEnd />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
