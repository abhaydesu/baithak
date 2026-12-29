"use client";

import { paranoiaBank } from "@/lib/paranoia/questions";
import { MAX_PLAYERS, MIN_PLAYERS, totalTurns, useParanoia } from "@/store/paranoiaStore";
import PlayersSetup from "../play/PlayersSetup";
import PromptSetup from "../play/PromptSetup";
import StartButton from "../play/StartButton";
import { Choices, Label } from "../play/TeamsSetup";

const ROUNDS = [1, 2, 3, 5].map((n) => ({ value: n, label: String(n) }));

export default function Setup() {
  const s = useParanoia();
  const { settings } = s;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          You read a secret question and answer it out loud with someone&apos;s
          name. They only find out what the question was if they win a coin toss.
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
        <Label hint={`${totalTurns(s)} questions in all`}>Questions each</Label>
        <Choices options={ROUNDS} value={settings.rounds} onChange={(rounds) => s.updateSettings({ rounds })} />
      </section>

      <section>
        <Label>If they lose the toss</Label>
        <Choices
          options={[
            { value: true, label: "Pay to know" },
            { value: false, label: "Never know" },
          ]}
          value={settings.payToKnow}
          onChange={(payToKnow) => s.updateSettings({ payToKnow })}
        />
        <p className="mt-2 text-sm text-ink-soft">
          {settings.payToKnow
            ? "They can take a sip or a dare to see the question anyway. Or walk away and wonder."
            : "The question stays secret forever, even at the end of the game."}
        </p>
      </section>

      <PromptSetup
        bank={paranoiaBank}
        settings={settings}
        played={s.played}
        noun="questions"
        afterDarkHint="Adults only: who you'd kiss, and worse."
        own={{
          hint: "One per line. Make sure the answer is always someone in the room.",
          placeholder: "Who here still owes me money?\nWho ruined the Goa trip?",
        }}
        onToggle={s.togglePack}
        onCustom={s.setCustom}
        onReset={s.resetPlayed}
      />

      <StartButton onStart={s.startGame} />
    </div>
  );
}
