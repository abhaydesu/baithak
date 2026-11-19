"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { otherTeam, useTop9 } from "@/store/top9Store";
import Studs from "../Studs";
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
    return (
      <div className="brick tone-white mt-3 grid min-h-[28rem] place-items-center p-6">
        <Studs count={3} />
        <p className="font-display text-lg font-bold text-ink/40">
          Setting up the board…
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {inGame && <Scoreboard />}
      <div
        className={`brick tone-${tone} mt-3 min-h-[28rem] p-5 transition-colors sm:p-7`}
      >
        <Studs count={3} />
        {phase === "setup" && <Setup />}
        {phase === "intro" && <Intro />}
        {phase === "faceoff" && <Faceoff />}
        {phase === "play" && <Play />}
        {phase === "steal" && <Steal />}
        {phase === "roundEnd" && <RoundEnd />}
        {phase === "gameover" && <GameOver />}
      </div>
    </div>
  );
}
