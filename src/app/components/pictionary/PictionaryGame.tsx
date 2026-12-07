"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import {
  currentTeam,
  pickingTeam,
  usePictionary,
} from "@/store/pictionaryStore";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import Scoreboard from "./Scoreboard";
import Setup from "./Setup";
import { Choose, Drawing, Handoff, Pass, Ready, Result } from "./TurnScreens";

export default function PictionaryGame() {
  const phase = usePictionary((s) => s.phase);
  // The stage takes the colour of whoever holds the phone right now.
  const tone = usePictionary((s) => {
    if (s.phase === "setup" || s.phase === "gameover") return "white";
    const holder =
      s.phase === "handoff" || s.phase === "choose"
        ? pickingTeam(s)
        : currentTeam(s);
    return holder?.tone ?? "white";
  });

  const { hydrated, inGame } = useGameLifecycle("pictionary", usePictionary, phase);

  if (!hydrated) {
    return <Stage slug="pictionary" loading="Setting up the table…" />;
  }

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="pictionary" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "handoff" && <Handoff />}
        {phase === "choose" && <Choose />}
        {phase === "pass" && <Pass />}
        {phase === "ready" && <Ready />}
        {phase === "drawing" && <Drawing />}
        {phase === "result" && <Result />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
