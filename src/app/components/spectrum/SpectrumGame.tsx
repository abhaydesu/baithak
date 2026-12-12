"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import {
  currentRound,
  currentTeam,
  teamScore,
  useSpectrum,
} from "@/store/spectrumStore";
import Stage from "../play/Stage";
import { TeamScoreboard, TeamStandings, TurnHistory } from "../play/TeamScores";
import { Call, Guess, Handoff, Reveal, Secret } from "./Screens";
import Setup from "./Setup";

export default function SpectrumGame() {
  const phase = useSpectrum((s) => s.phase);
  // The stage takes the colour of the team taking its turn.
  const tone = useSpectrum((s) =>
    s.phase === "setup" || s.phase === "gameover" ? "white" : (currentTeam(s)?.tone ?? "white"),
  );

  const { hydrated, inGame } = useGameLifecycle("spectrum", useSpectrum, phase);

  if (!hydrated) {
    return <Stage slug="spectrum" loading="Tuning the dial…" />;
  }

  return (
    <div className="play-game">
      {inGame && <Scoreboard />}
      <Stage slug="spectrum" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "handoff" && <Handoff />}
        {phase === "secret" && <Secret />}
        {phase === "guess" && <Guess />}
        {phase === "call" && <Call />}
        {phase === "reveal" && <Reveal />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}

function Scoreboard() {
  const s = useSpectrum();
  return (
    <TeamScoreboard
      teams={s.teams.map((t) => ({ ...t, score: teamScore(t, s.history) }))}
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
  const s = useSpectrum();
  const nameOf = (id: string | null) => s.teams.find((t) => t.id === id)?.name;

  return (
    <TeamStandings
      teams={s.teams.map((t) => ({ ...t, score: teamScore(t, s.history) }))}
      glyph="dial"
      onRematch={s.rematch}
      onNewSetup={s.newSetup}
      history={
        <TurnHistory count={s.history.length}>
          {s.history.map((h, i) => (
            <li key={i}>
              <p className="font-bold">
                {nameOf(h.teamId)}
                {h.giver ? ` · ${h.giver}` : ""}
                <span className="text-ink/65"> · +{h.points}</span>
                {h.callerPoint && <span className="text-ink/65"> · +1 {nameOf(h.callerId)}</span>}
              </p>
              <p className="mt-0.5 text-ink/65">
                {h.scale.left} ↔ {h.scale.right}: target {h.target}, needle {h.needle}
              </p>
            </li>
          ))}
        </TurnHistory>
      }
    />
  );
}
