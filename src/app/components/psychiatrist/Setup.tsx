"use client";

import { psychiatristBank } from "@/lib/psychiatrist/quirks";
import { MAX_PLAYERS, MIN_PLAYERS, totalRounds, usePsychiatrist } from "@/store/psychiatristStore";
import PlayersSetup from "../play/PlayersSetup";
import PromptSetup from "../play/PromptSetup";
import StartButton from "../play/StartButton";
import { Choices, Label } from "../play/TeamsSetup";

export default function Setup() {
  const s = usePsychiatrist();
  const { settings } = s;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          One person steps out as the Psychiatrist. Everyone else gets a secret
          shared quirk — answer their questions while sticking to the rule, and
          see if they can diagnose the room.
        </p>
      </div>

      <PlayersSetup
        players={s.players}
        min={MIN_PLAYERS}
        max={MAX_PLAYERS}
        onRename={s.renamePlayer}
        onRemove={s.removePlayer}
        onAdd={s.addPlayer}
        onMove={s.movePlayer}
      />

      <section>
        <Label hint={`${totalRounds(s)} rounds in all`}>Turns as Psychiatrist each</Label>
        <Choices
          options={[
            { value: 1, label: "1 each" },
            { value: 2, label: "2 each" },
          ]}
          value={settings.rounds}
          onChange={(rounds) => s.updateSettings({ rounds })}
        />
      </section>

      <section>
        <Label>Guesses allowed</Label>
        <Choices
          options={[
            { value: 3 as const, label: "3 · classic" },
            { value: 5 as const, label: "5" },
            { value: 0 as const, label: "Unlimited" },
          ]}
          value={settings.maxGuesses}
          onChange={(maxGuesses) => s.updateSettings({ maxGuesses })}
        />
      </section>

      <section>
        <Label>Round clock</Label>
        <Choices
          options={[
            { value: 0 as const, label: "No limit" },
            { value: 180 as const, label: "3 min" },
            { value: 300 as const, label: "5 min" },
            { value: 420 as const, label: "7 min" },
          ]}
          value={settings.seconds}
          onChange={(seconds) => s.updateSettings({ seconds })}
        />
      </section>

      <PromptSetup
        bank={psychiatristBank}
        settings={settings}
        played={s.played}
        noun="quirks"
        own={{
          hint: "One quirk per line. Keep it simple enough that everyone can follow it without notes.",
          placeholder:
            "Every answer must mention a Bollywood movie.\nAnswer every question as if you're talking to your boss.",
        }}
        onToggle={s.togglePack}
        onCustom={s.setCustom}
        onReset={s.resetPlayed}
      />

      <StartButton onStart={s.startGame} />
    </div>
  );
}
