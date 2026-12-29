"use client";

import { useHold } from "@/lib/whoami/hold";
import { nameBank } from "@/lib/whoami/names";
import { MAX_PLAYERS, MIN_PLAYERS, useWhoAmI } from "@/store/whoamiStore";
import PlayersSetup from "../play/PlayersSetup";
import PromptSetup from "../play/PromptSetup";
import StartButton from "../play/StartButton";
import { Choices, Label } from "../play/TeamsSetup";

export default function Setup() {
  const s = useWhoAmI();
  const { settings } = s;
  const hold = useHold(settings.hold);

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          {hold === "behind"
            ? "Sit with your back to the screen. Everyone can see who you are except you. They give clues, you guess, and one of them brings up the next one."
            : "Hold the phone to your forehead. Everyone can see who you are except you. They give clues, you guess, and you nod to get the next one."}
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
        <Label>Where the screen goes</Label>
        <Choices
          options={[
            { value: "forehead" as const, label: "On forehead" },
            { value: "behind" as const, label: "Behind you" },
          ]}
          value={hold}
          onChange={(next) => s.updateSettings({ hold: next })}
        />
        <p className="mt-2 text-sm text-ink-soft">
          {hold === "behind" ? "Best for a laptop, a TV or a tablet on a stand." : "Best for a phone."}
        </p>
      </section>

      <section>
        <Label>Time for each turn</Label>
        <Choices
          options={[
            { value: 60 as const, label: "60 sec" },
            { value: 90 as const, label: "90 sec" },
            { value: 120 as const, label: "2 min" },
          ]}
          value={settings.seconds}
          onChange={(seconds) => s.updateSettings({ seconds })}
        />
      </section>

      <section>
        <Label>Turns each</Label>
        <Choices
          options={[
            { value: 1 as const, label: "1" },
            { value: 2 as const, label: "2" },
            { value: 3 as const, label: "3" },
          ]}
          value={settings.rounds}
          onChange={(rounds) => s.updateSettings({ rounds })}
        />
      </section>

      <PromptSetup
        bank={nameBank}
        settings={settings}
        played={s.played}
        noun="names"
        own={{
          hint: "One per line. Your own friends, teachers and cousins are the best ones.",
          placeholder: "Sharma ji from the second floor\nOur maths teacher",
        }}
        onToggle={s.togglePack}
        onCustom={s.setCustom}
        onReset={s.resetPlayed}
      />

      <StartButton onStart={s.startGame} />
    </div>
  );
}
