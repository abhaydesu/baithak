"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useCategories } from "@/store/categoriesStore";
import Studs from "../Studs";
import GameOver from "./GameOver";
import Scoreboard from "./Scoreboard";
import { Handoff, Live, Result } from "./Screens";
import Setup from "./Setup";

export default function CategoriesGame() {
  const phase = useCategories((s) => s.phase);
  const { hydrated, inGame } = useGameLifecycle("categories-quickfire", useCategories, phase);

  if (!hydrated) {
    return (
      <div className="brick tone-white mt-3 grid min-h-[28rem] place-items-center p-6">
        <Studs count={3} />
        <p className="font-display text-lg font-bold text-ink/40">
          Shuffling the categories…
        </p>
      </div>
    );
  }

  const tone = phase === "live" ? "green" : "white";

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
        {phase === "live" && <Live />}
        {phase === "result" && <Result />}
        {phase === "gameover" && <GameOver />}
      </div>
    </div>
  );
}
