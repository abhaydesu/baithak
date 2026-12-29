"use client";

import { likelyBank } from "@/lib/likely/prompts";
import { MAX_PLAYERS, MIN_PLAYERS, useLikely, type Mode } from "@/store/likelyStore";
import PlayersSetup from "../play/PlayersSetup";
import PromptSetup from "../play/PromptSetup";
import StartButton from "../play/StartButton";
import { Choices, Label } from "../play/TeamsSetup";

const MODE_NOTE: Record<Mode, string> = {
  point: "The phone counts down and everyone points at once. Quick and loud.",
  secret: "The phone goes round and everyone votes in private. You see the totals, never who voted for whom.",
  cards: "No names and no counting, just one card after another. Best for a big group.",
};

export default function Setup() {
  const s = useLikely();
  const { settings } = s;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          “Who&apos;s most likely to fall asleep at their own wedding?” Everyone
          picks someone in the room. Whoever gets the most has to live with it.
        </p>
      </div>

      <section>
        <Label>How do you want to vote?</Label>
        <Choices
          options={[
            { value: "point" as const, label: "Point" },
            { value: "secret" as const, label: "In secret" },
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
        bank={likelyBank}
        settings={settings}
        played={s.played}
        noun="cards"
        afterDarkHint="Adults only: drinking, dating and bad decisions."
        own={{
          hint: "Things only your group would get. One per line; the card adds “Who's most likely to”.",
          placeholder: "cancel the Goa trip again\nbring a guitar to a trek",
        }}
        onToggle={s.togglePack}
        onCustom={s.setCustom}
        onReset={s.resetPlayed}
      />

      <StartButton onStart={s.startGame} />
    </div>
  );
}
