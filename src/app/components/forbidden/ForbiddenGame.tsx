"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import {
  currentRound,
  currentTeam,
  gotCount,
  scoreOf,
  teamScore,
  useForbidden,
} from "@/store/forbiddenStore";
import Stage from "../play/Stage";
import { TeamScoreboard, TeamStandings, TurnHistory } from "../play/TeamScores";
import Setup from "./Setup";
import { Describing, Handoff, Result } from "./TurnScreens";

export default function ForbiddenGame() {
  const phase = useForbidden((s) => s.phase);
  // The stage takes the colour of the team taking its turn.
  const tone = useForbidden((s) =>
    s.phase === "setup" || s.phase === "gameover" ? "white" : (currentTeam(s)?.tone ?? "white"),
  );

  const { hydrated, inGame } = useGameLifecycle("forbidden-words", useForbidden, phase);

  if (!hydrated) {
    return <Stage slug="forbidden-words" loading="Shuffling the cards…" />;
  }

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="forbidden-words" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "handoff" && <Handoff />}
        {phase === "describing" && <Describing />}
        {phase === "result" && <Result />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}

function Scoreboard() {
  const s = useForbidden();
  return (
    <TeamScoreboard
      teams={s.teams.map((t) => ({ ...t, score: teamScore(t, s.history, s.settings) }))}
      activeId={currentTeam(s)?.id}
      round={currentRound(s)}
      rounds={s.settings.turnsPerTeam}
      muted={s.muted}
      onToggleMuted={s.toggleMuted}
      onAdjust={s.adjustScore}
      onEnd={s.endGame}
    />
  );
}

function GameOver() {
  const s = useForbidden();
  const nameOf = (id: string) => s.teams.find((t) => t.id === id)?.name;

  return (
    <TeamStandings
      teams={s.teams.map((t) => ({ ...t, score: teamScore(t, s.history, s.settings) }))}
      glyph="nosay"
      onRematch={s.rematch}
      onNewSetup={s.newSetup}
      history={
        <TurnHistory count={s.history.length}>
          {s.history.map((h, i) => {
            const score = scoreOf(h.cards, s.settings);
            return (
              <li key={i}>
                <p className="font-bold">
                  {nameOf(h.teamId)}
                  {h.describer ? ` · ${h.describer}` : ""}
                  <span className="text-ink/65">
                    {" "}
                    · {gotCount(h.cards)} guessed, {score < 0 ? `−${-score}` : score} points
                  </span>
                </p>
                <p className="mt-0.5 text-ink/65">
                  {h.cards.length === 0
                    ? "No cards"
                    : h.cards.map((c, j) => (
                        <span
                          key={j}
                          className={c.verdict === "got" ? "font-semibold text-ink" : "line-through"}
                        >
                          {c.word}
                          {j < h.cards.length - 1 ? ", " : ""}
                        </span>
                      ))}
                </p>
              </li>
            );
          })}
        </TurnHistory>
      }
    />
  );
}
