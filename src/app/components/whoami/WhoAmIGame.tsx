"use client";

import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { scoreOf, totalTurns, useWhoAmI } from "@/store/whoamiStore";
import { TopBar } from "../play/PromptPieces";
import { PlayerStandings } from "../play/PlayerScores";
import Stage from "../play/Stage";
import Forehead from "./Forehead";
import { Ready, Review } from "./Screens";
import Setup from "./Setup";

export default function WhoAmIGame() {
  const s = useWhoAmI();
  const { phase } = s;
  const { hydrated, inGame } = useGameLifecycle("who-am-i", useWhoAmI, phase);

  if (!hydrated) {
    return <Stage slug="who-am-i" loading="Forgetting who you are…" />;
  }

  return (
    <div className="play-game">
      {inGame && (
        <TopBar muted={s.muted} onToggleMuted={s.toggleMuted} onEnd={s.endGame}>
          Turn {s.turn + 1} of {totalTurns(s)}
        </TopBar>
      )}
      <Stage slug="who-am-i" phase={phase} tone={phase === "review" ? "green" : "blue"}>
        {phase === "setup" && <Setup />}
        {phase === "ready" && <Ready />}
        {phase === "play" && <Forehead />}
        {phase === "review" && <Review />}
        {phase === "gameover" && (
          <PlayerStandings
            players={s.players.map((p) => ({ ...p, score: scoreOf(s.history, p.id) }))}
            glyph="forehead"
            onRematch={s.rematch}
            onNewSetup={s.newSetup}
          />
        )}
      </Stage>
    </div>
  );
}
