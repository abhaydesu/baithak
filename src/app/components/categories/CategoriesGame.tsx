"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useCategories } from "@/store/categoriesStore";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import Scoreboard from "./Scoreboard";
import { Handoff, Live, Result } from "./Screens";
import Setup from "./Setup";

export default function CategoriesGame() {
  const phase = useCategories((s) => s.phase);
  const { hydrated, inGame } = useGameLifecycle("categories-quickfire", useCategories, phase);

  if (!hydrated) {
    return <Stage slug="categories-quickfire" loading="Shuffling the categories…" />;
  }

  const tone = "pink";

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="categories-quickfire" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "handoff" && <Handoff />}
        {phase === "live" && <Live />}
        {phase === "result" && <Result />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
