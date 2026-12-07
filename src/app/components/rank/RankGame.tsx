"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useRank } from "@/store/rankStore";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import Scoreboard from "./Scoreboard";
import { RankScreen, Vote } from "./Screens";
import Setup from "./Setup";

export default function RankGame() {
  const phase = useRank((s) => s.phase);
  const { hydrated, inGame } = useGameLifecycle("rank-your-friends", useRank, phase);

  if (!hydrated) {
    return <Stage slug="rank-your-friends" loading="Lining everyone up…" />;
  }

  const tone = inGame ? "pink" : "white";

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="rank-your-friends" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "rank" && <RankScreen />}
        {phase === "vote" && <Vote />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
