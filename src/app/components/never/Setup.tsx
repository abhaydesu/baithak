"use client";

import { neverBank } from "@/lib/never/statements";
import { MAX_PLAYERS, MIN_PLAYERS, useNever, type Mode } from "@/store/neverStore";
import PlayersSetup from "../play/PlayersSetup";
import PromptSetup from "../play/PromptSetup";
import StartButton from "../play/StartButton";
import { Choices, Label } from "../play/TeamsSetup";

const MODE_NOTE: Record<Mode, string> = {
  fingers:
    "Lose a finger each time you've done it. The game ends when someone runs out, and whoever has the most left wins.",
  sips: "Take a sip each time you've done it: beer, chai, water, anything. The phone keeps count, and you stop when you like.",
  cards: "No names and no counting, just one statement after another. Best for a big group.",
};

export default function Setup() {
  const s = useNever();
  const { settings } = s;
  const { mode } = settings;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Put the phone in the middle and read each statement out loud. If
          you&apos;ve done it, you have to own up.
        </p>
      </div>

      <section>
        <Label>How do you want to play?</Label>
        <Choices
          options={[
            { value: "fingers" as const, label: "Fingers" },
            { value: "sips" as const, label: "Sips" },
            { value: "cards" as const, label: "Cards only" },
          ]}
          value={mode}
          onChange={(value) => s.updateSettings({ mode: value })}
        />
        <p className="mt-2 text-sm text-ink-soft">{MODE_NOTE[mode]}</p>
      </section>

      {mode === "fingers" && (
        <section>
          <Label hint="5 for a quicker game">Fingers each</Label>
          <Choices
            options={[
              { value: 5 as const, label: "5" },
              { value: 10 as const, label: "10" },
            ]}
            value={settings.fingers}
            onChange={(fingers) => s.updateSettings({ fingers })}
          />
        </section>
      )}

      {mode !== "cards" && (
        <PlayersSetup
          players={s.players}
          min={MIN_PLAYERS}
          max={MAX_PLAYERS}
          onRename={s.renamePlayer}
          onRemove={s.removePlayer}
          onAdd={s.addPlayer}
          onMove={s.movePlayer}
        />
      )}

      <PromptSetup
        bank={neverBank}
        settings={settings}
        played={s.played}
        noun="statements"
        afterDarkHint="Adults only: drinking, dating and bad decisions."
        own={{
          hint: "Things only your group would get. One per line; the card adds “Never have I ever”.",
          placeholder: "cancelled on the Goa trip\nlost Kabir's car keys",
        }}
        onToggle={s.togglePack}
        onCustom={s.setCustom}
        onReset={s.resetPlayed}
      />

      <StartButton onStart={s.startGame} />
    </div>
  );
}
