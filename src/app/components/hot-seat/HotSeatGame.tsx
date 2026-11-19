"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { currentTeam, useHotSeat } from "@/store/hotSeatStore";
import Studs from "../Studs";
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
    return (
      <div className="brick tone-white mt-3 grid min-h-[28rem] place-items-center p-6">
        <Studs count={3} />
        <p className="font-display text-lg font-bold text-ink/40">Warming up the hot seat…</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      {inGame && <Scoreboard />}
      <div
        className={`brick tone-${tone} mt-3 min-h-[28rem] p-5 transition-colors sm:p-7`}
        aria-live="polite"
      >
        <Studs count={3} />
        {phase === "setup" && <Setup />}
        {phase === "handoff" && <Handoff />}
        {phase === "acting" && <Acting />}
        {phase === "result" && <Result />}
        {phase === "gameover" && <GameOver />}
      </div>
    </div>
  );
}
