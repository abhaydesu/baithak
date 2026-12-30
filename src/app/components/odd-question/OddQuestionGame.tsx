"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { currentPlayer, useOddQuestion } from "@/store/oddQuestionStore";
import { PlayerScoreboard } from "../play/PlayerScores";
import Stage from "../play/Stage";
import GameOver from "./GameOver";
import { Handoff, QuestionScreen, RevealScreen, VerdictScreen, VoteScreen } from "./Screens";
import Setup from "./Setup";

export default function OddQuestionGame() {
  const s = useOddQuestion();
  const { phase } = s;
  const { hydrated, inGame } = useGameLifecycle("odd-question-out", useOddQuestion, phase);

  if (!hydrated) {
    return <Stage slug="odd-question-out" loading="Mixing up the questions…" />;
  }

  const last = s.history.at(-1);
  const tone =
    phase === "verdict"
      ? last?.caught
        ? "green"
        : "red"
      : phase === "vote"
        ? "pink"
        : phase === "reveal"
          ? "yellow"
          : "purple";

  const activeId = phase === "handoff" || phase === "question" ? currentPlayer(s)?.id : undefined;

  return (
    <div className="play-game">
      {inGame && (
        <PlayerScoreboard
          players={s.players}
          activeId={activeId}
          round={s.round}
          rounds={s.settings.rounds}
          muted={s.muted}
          onToggleMuted={s.toggleMuted}
          onAdjust={s.adjustScore}
          onEnd={s.endGame}
        />
      )}
      <Stage slug="odd-question-out" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "handoff" && <Handoff />}
        {phase === "question" && <QuestionScreen key={`${s.round}-${s.turnIndex}-${s.card?.text ?? ""}`} />}
        {phase === "reveal" && <RevealScreen />}
        {phase === "vote" && <VoteScreen />}
        {phase === "verdict" && <VerdictScreen />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}
