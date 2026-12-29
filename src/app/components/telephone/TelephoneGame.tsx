"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { totalChains, useTelephone } from "@/store/telephoneStore";
import { TopBar } from "../play/PromptPieces";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { DrawScreen, GuessScreen, Handoff, PickScreen, RevealScreen } from "./Screens";
import Setup from "./Setup";

export default function TelephoneGame() {
  const s = useTelephone();
  const { phase } = s;
  const { hydrated, inGame } = useGameLifecycle("drawing-telephone", useTelephone, phase);

  if (!hydrated) {
    return <Stage slug="drawing-telephone" loading="Sharpening pencils…" />;
  }

  return (
    <div className="play-game">
      {inGame && (
        <TopBar muted={s.muted} onToggleMuted={s.toggleMuted} onEnd={s.endGame}>
          Chain {s.history.length + 1} of {totalChains(s)}
        </TopBar>
      )}
      <Stage slug="drawing-telephone" phase={phase} tone={phase === "reveal" ? "yellow" : "purple"}>
        {phase === "setup" && <Setup />}
        {phase === "handoff" && <Handoff />}
        {phase === "pick" && <PickScreen />}
        {phase === "draw" && <DrawScreen />}
        {phase === "guess" && <GuessScreen />}
        {phase === "reveal" && <RevealScreen />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
