"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { currentTeam, useCharades } from "@/store/charadesStore";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import Scoreboard from "./Scoreboard";
import Setup from "./Setup";
import { Acting, Handoff, Result } from "./TurnScreens";

export default function CharadesGame() {
  const phase = useCharades((s) => s.phase);
  // The stage takes the colour of the team that's acting.
  const tone = useCharades((s) =>
    s.phase === "setup" || s.phase === "gameover" ? "white" : (currentTeam(s)?.tone ?? "white"),
  );

  const { hydrated, inGame } = useGameLifecycle("charades", useCharades, phase);

  if (!hydrated) {
    return <Stage slug="charades" loading="Getting the props ready…" />;
  }

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="charades" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "handoff" && <Handoff />}
        {phase === "acting" && <Acting />}
        {phase === "result" && <Result />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
