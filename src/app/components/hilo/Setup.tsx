"use client";

import { MAX_PLAYERS, MIN_PLAYERS, useHilo } from "@/store/hiloStore";
import PlayersSetup from "../play/PlayersSetup";
import StartButton from "../play/StartButton";
import { Choices, Label } from "../play/TeamsSetup";

export default function Setup() {
  const s = useHilo();
  const { settings } = s;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Is the next card higher or lower? Every right guess adds one to the
          pot. Get one wrong and the whole pot is yours, so pass the phone on
          while you still can.
        </p>
      </div>

      <section>
        <Label>What&apos;s in the pot?</Label>
        <Choices
          options={[
            { value: "sips" as const, label: "Sips" },
            { value: "points" as const, label: "Penalty points" },
          ]}
          value={settings.stake}
          onChange={(stake) => s.updateSettings({ stake })}
        />
        <p className="mt-2 text-sm text-ink-soft">
          Either way, whoever takes the fewest wins.
          {settings.stake === "sips" && " Sips can be anything, water included."}
        </p>
      </section>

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
        <Label>Right guesses before you can pass</Label>
        <Choices
          options={[
            { value: 1 as const, label: "1 · gentle" },
            { value: 2 as const, label: "2" },
            { value: 3 as const, label: "3 · brutal" },
          ]}
          value={settings.need}
          onChange={(need) => s.updateSettings({ need })}
        />
      </section>

      <section>
        <Label hint={`${settings.decks * 52} cards`}>Decks</Label>
        <Choices
          options={[
            { value: 1 as const, label: "1" },
            { value: 2 as const, label: "2" },
            { value: 3 as const, label: "3" },
          ]}
          value={settings.decks}
          onChange={(decks) => s.updateSettings({ decks })}
        />
        <p className="mt-2 text-sm text-ink-soft">
          The game ends when the cards run out. With 6 or more players, use 2 decks.
        </p>
      </section>

      <StartButton onStart={s.startGame} />
    </div>
  );
}
