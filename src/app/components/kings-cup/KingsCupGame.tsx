"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useKingsCup } from "@/store/kingsCupStore";
import { TopBar } from "../play/PromptPieces";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { CardScreen, DrawScreen } from "./Screens";
import Setup from "./Setup";

export default function KingsCupGame() {
  const s = useKingsCup();
  const { phase, pile, kings, current } = s;
  const { hydrated, inGame } = useGameLifecycle("kings-cup", useKingsCup, phase);

  if (!hydrated) {
    return <Stage slug="kings-cup" loading="Shuffling the deck…" />;
  }

  const isFourthKing = phase === "card" && current?.rank === 13 && kings.length >= 4;
  const tone = isFourthKing ? "red" : phase === "card" && current?.rank === 13 ? "yellow" : "pink";

  return (
    <div className="play-game">
      {inGame && (
        <TopBar muted={s.muted} onToggleMuted={s.toggleMuted} onEnd={s.endGame}>
          {pile.length} left · {kings.length}/4 Kings
        </TopBar>
      )}
      <Stage slug="kings-cup" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "draw" && <DrawScreen />}
        {phase === "card" && <CardScreen key={s.drawnCount} />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
