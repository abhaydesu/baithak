"use client";

import { ratherBank } from "@/lib/rather/prompts";
import { MAX_PLAYERS, MIN_PLAYERS, useRather, type Mode } from "@/store/ratherStore";
import PlayersSetup from "../play/PlayersSetup";
import PromptSetup from "../play/PromptSetup";
import StartButton from "../play/StartButton";
import { Choices, Label } from "../play/TeamsSetup";

const MODE_NOTE: Record<Mode, string> = {
  quick: "Everyone picks a side at once, and the smaller side takes a sip. Dead even? Everyone sips.",
  debate: "One person from each side gets 30 seconds to convince the others. Every mind they change is a point.",
  cards: "No names and no points, just one card after another. Best for a car or a big group.",
};

export default function Setup() {
  const s = useRather();
  const { settings } = s;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Two choices, and you have to take one. “Neither” isn&apos;t an answer,
          and you&apos;ll probably have to explain yourself.
        </p>
      </div>

      <section>
        <Label>How do you want to play?</Label>
        <Choices
          options={[
            { value: "quick" as const, label: "Quick" },
            { value: "debate" as const, label: "Debate" },
            { value: "cards" as const, label: "Cards only" },
          ]}
          value={settings.mode}
          onChange={(mode) => s.updateSettings({ mode })}
        />
        <p className="mt-2 text-sm text-ink-soft">{MODE_NOTE[settings.mode]}</p>
      </section>

      {settings.mode !== "cards" && (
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

      <section>
        <Label>How many cards?</Label>
        <Choices
          options={[
            { value: 10 as const, label: "10" },
            { value: 20 as const, label: "20" },
            { value: null, label: "No limit" },
          ]}
          value={settings.cards}
          onChange={(cards) => s.updateSettings({ cards })}
        />
      </section>

      <PromptSetup
        bank={ratherBank}
        settings={settings}
        played={s.played}
        noun="cards"
        afterDarkHint="Adults only: dating, drinking and exes."
        own={{
          hint: "One per line, with “or” between the two choices.",
          placeholder: "live with Ravi or live above a dhaba\nlose the group chat or lose the group photos",
        }}
        onToggle={s.togglePack}
        onCustom={s.setCustom}
        onReset={s.resetPlayed}
      />

      <StartButton onStart={s.startGame} />
    </div>
  );
}
