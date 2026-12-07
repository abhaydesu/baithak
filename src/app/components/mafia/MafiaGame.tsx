"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useMafia } from "@/store/mafiaStore";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import {
  Dawn,
  Discuss,
  NarratorNight,
  NightAct,
  NightPass,
  Pass,
  Reveal,
  RoundOver,
  Verdict,
  Vote,
} from "./RoundScreens";
import Scoreboard from "./Scoreboard";
import Setup from "./Setup";

export default function MafiaGame() {
  const phase = useMafia((s) => s.phase);
  const { hydrated, inGame } = useGameLifecycle("mafia-werewolf", useMafia, phase);

  if (!hydrated) {
    return <Stage slug="mafia-werewolf" loading="Dealing the roles…" />;
  }

  // Every player sees the same brick colour during the round, so nobody can
  // tell roles apart from across the room.
  const tone = phase === "setup" || phase === "gameover" ? "white" : "purple";

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="mafia-werewolf" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "pass" && <Pass />}
        {phase === "reveal" && <Reveal />}
        {phase === "night-pass" && <NightPass />}
        {phase === "night-act" && <NightAct />}
        {phase === "narrator-night" && <NarratorNight />}
        {phase === "dawn" && <Dawn />}
        {phase === "discuss" && <Discuss />}
        {phase === "vote" && <Vote />}
        {phase === "verdict" && <Verdict />}
        {phase === "roundover" && <RoundOver />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
