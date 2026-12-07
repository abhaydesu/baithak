"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { currentTeam, useHotSeat } from "@/store/hotSeatStore";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import Scoreboard from "./Scoreboard";
import Setup from "./Setup";
import { Acting, Handoff, Result } from "./TurnScreens";

export default function HotSeatGame() {
  const phase = useHotSeat((s) => s.phase);
  // The stage takes the colour of the team taking its turn.
  const tone = useHotSeat((s) =>
    s.phase === "setup" || s.phase === "gameover" ? "white" : (currentTeam(s)?.tone ?? "white"),
  );

  const { hydrated, inGame } = useGameLifecycle("hot-seat", useHotSeat, phase);

  if (!hydrated) {
    return <Stage slug="hot-seat" loading="Warming up the hot seat…" />;
  }

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="hot-seat" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "handoff" && <Handoff />}
        {phase === "acting" && <Acting />}
        {phase === "result" && <Result />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
