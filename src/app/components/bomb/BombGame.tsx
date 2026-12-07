"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useBomb } from "@/store/bombStore";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { Boom, Live, Ready } from "./Screens";
import Scoreboard from "./Scoreboard";
import Setup from "./Setup";

export default function BombGame() {
  const phase = useBomb((s) => s.phase);
  const { hydrated, inGame } = useGameLifecycle("pass-the-bomb", useBomb, phase);

  if (!hydrated) {
    return <Stage slug="pass-the-bomb" loading="Finding the bomb…" />;
  }

  const tone =
    phase === "ready" ? "yellow" : "red";

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="pass-the-bomb" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "ready" && <Ready />}
        {phase === "live" && <Live />}
        {phase === "boom" && <Boom />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
