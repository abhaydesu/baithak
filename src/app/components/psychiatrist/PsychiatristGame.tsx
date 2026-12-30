"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { psychiatrist, totalRounds, usePsychiatrist } from "@/store/psychiatristStore";
import { PlayerScoreboard } from "../play/PlayerScores";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { BriefingScreen, LeaveScreen, SessionScreen, VerdictScreen } from "./Screens";
import Setup from "./Setup";

export default function PsychiatristGame() {
  const s = usePsychiatrist();
  const { phase } = s;
  const { hydrated, inGame } = useGameLifecycle("psychiatrist", usePsychiatrist, phase);

  if (!hydrated) {
    return <Stage slug="psychiatrist" loading="Setting up the couch…" />;
  }

  const tone =
    phase === "verdict"
      ? s.outcome === "guessed"
        ? "green"
        : "red"
      : phase === "briefing"
        ? "yellow"
        : "blue";

  return (
    <div className="play-game">
      {inGame && (
        <PlayerScoreboard
          players={s.players}
          activeId={psychiatrist(s)?.id}
          round={s.turn + 1}
          rounds={totalRounds(s)}
          muted={s.muted}
          onToggleMuted={s.toggleMuted}
          onAdjust={s.adjustScore}
          onEnd={s.endGame}
        />
      )}
      <Stage slug="psychiatrist" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "leave" && <LeaveScreen />}
        {phase === "briefing" && <BriefingScreen />}
        {phase === "session" && <SessionScreen />}
        {phase === "verdict" && <VerdictScreen />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
