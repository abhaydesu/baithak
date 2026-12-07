"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { currentTeam, useFiveSecond } from "@/store/fiveSecondStore";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import Scoreboard from "./Scoreboard";
import { Handoff, Judge, Live } from "./Screens";
import Setup from "./Setup";

export default function FiveSecondGame() {
  const phase = useFiveSecond((s) => s.phase);
  const tone = useFiveSecond((s) =>
    s.phase === "setup" || s.phase === "gameover" ? "white" : currentTeam(s).tone,
  );
  const { hydrated, inGame } = useGameLifecycle("five-second-challenge", useFiveSecond, phase);

  if (!hydrated) {
    return <Stage slug="five-second-challenge" loading="Starting the clock…" />;
  }

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="five-second-challenge" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "handoff" && <Handoff />}
        {phase === "live" && <Live />}
        {phase === "judge" && <Judge />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
