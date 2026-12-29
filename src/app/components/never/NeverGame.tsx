"use client";

import { sfx } from "@/lib/sfx";
import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { useNever } from "@/store/neverStore";
import EndGameButton from "../EndGameButton";
import SoundIcon from "../play/SoundIcon";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { CardScreen, ResultScreen } from "./Screens";
import Setup from "./Setup";

export default function NeverGame() {
  const phase = useNever((s) => s.phase);
  const { hydrated, inGame } = useGameLifecycle("never-have-i-ever", useNever, phase);

  if (!hydrated) {
    return <Stage slug="never-have-i-ever" loading="Digging up secrets…" />;
  }

  return (
    <div className="play-game">
      {inGame && <TopBar />}
      <Stage slug="never-have-i-ever" phase={phase} tone={phase === "result" ? "yellow" : "orange"}>
        {phase === "setup" && <Setup />}
        {phase === "card" && <CardScreen />}
        {phase === "result" && <ResultScreen />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}

function TopBar() {
  const s = useNever();
  return (
    <section aria-label="Game controls" className="flex flex-wrap items-center justify-end gap-2">
      <span className="chip tone-white mr-auto">Card {s.history.length + 1}</span>
      <button
        type="button"
        onClick={() => {
          if (s.muted) sfx.tap();
          s.toggleMuted();
        }}
        aria-label={s.muted ? "Turn sound on" : "Mute sound"}
        className="keycap tone-white h-9 w-9 text-sm"
      >
        <SoundIcon muted={s.muted} />
      </button>
      <EndGameButton onEnd={s.endGame} />
    </section>
  );
}
