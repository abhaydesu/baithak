"use client";

import { phraseBank } from "@/lib/telephone/phrases";
import { MAX_PLAYERS, MIN_PLAYERS, totalChains, useTelephone } from "@/store/telephoneStore";
import PlayersSetup from "../play/PlayersSetup";
import PromptSetup from "../play/PromptSetup";
import StartButton from "../play/StartButton";
import { Choices, Label } from "../play/TeamsSetup";

export default function Setup() {
  const s = useTelephone();
  const { settings } = s;
  // About a minute and a half per person, with the passing round.
  const minutes = Math.max(5, Math.round((totalChains(s) * s.players.length * 1.25) / 5) * 5);

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Draw it, pass it, guess it, pass it. Each person only sees what the
          last one did, so a cow on a scooter comes back as something else.
          Best on a tablet, fine on a phone.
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
        <Label hint={`About ${minutes} min`}>Rounds</Label>
        <Choices
          options={[
            { value: 1 as const, label: "1" },
            { value: 2 as const, label: "2" },
            { value: 3 as const, label: "3" },
            { value: "everyone" as const, label: "All start" },
          ]}
          value={settings.chains}
          onChange={(chains) => s.updateSettings({ chains })}
        />
        <p className="mt-2 text-sm text-ink-soft">
          A different person starts each time.
          {settings.chains === "everyone" && " Everyone gets one go at starting."}
        </p>
      </section>

      <section>
        <Label>Time to draw</Label>
        <Choices
          options={[
            { value: 45 as const, label: "45 sec" },
            { value: 90 as const, label: "90 sec" },
            { value: null, label: "No clock" },
          ]}
          value={settings.seconds}
          onChange={(seconds) => s.updateSettings({ seconds })}
        />
      </section>

      <PromptSetup
        bank={phraseBank}
        settings={settings}
        played={s.played}
        noun="ideas"
        own={{
          hint: "One per line. Two things that don't belong together work best.",
          placeholder: "Ravi riding a goat\nour maths teacher on the moon",
        }}
        onToggle={s.togglePack}
        onCustom={s.setCustom}
        onReset={s.resetPlayed}
      />

      <StartButton onStart={s.startGame} />
    </div>
  );
}
