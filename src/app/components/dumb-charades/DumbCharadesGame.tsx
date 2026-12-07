"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { currentTeam, pickingTeam, useDumbCharades } from "@/store/dumbCharadesStore";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import Scoreboard from "./Scoreboard";
import Setup from "./Setup";
import { Acting, Choose, Handoff, Pass, Ready, Result } from "./TurnScreens";

export default function DumbCharadesGame() {
  const phase = useDumbCharades((s) => s.phase);
  // The stage takes the colour of whoever holds the phone right now.
  const tone = useDumbCharades((s) => {
    if (s.phase === "setup" || s.phase === "gameover") return "white";
    const holder = s.phase === "handoff" || s.phase === "choose" ? pickingTeam(s) : currentTeam(s);
    return holder?.tone ?? "white";
  });

  const { hydrated, inGame } = useGameLifecycle("dumb-charades", useDumbCharades, phase);

  if (!hydrated) {
    return <Stage slug="dumb-charades" loading="Warming up the room…" />;
  }

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="dumb-charades" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "handoff" && <Handoff />}
        {phase === "choose" && <Choose />}
        {phase === "pass" && <Pass />}
        {phase === "ready" && <Ready />}
        {phase === "acting" && <Acting />}
        {phase === "result" && <Result />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
