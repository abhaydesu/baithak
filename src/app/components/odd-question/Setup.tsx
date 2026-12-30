"use client";

import { oddQuestionBank } from "@/lib/oddQuestion/pairs";
import { MAX_PLAYERS, MIN_PLAYERS, useOddQuestion } from "@/store/oddQuestionStore";
import PlayersSetup from "../play/PlayersSetup";
import PromptSetup from "../play/PromptSetup";
import StartButton from "../play/StartButton";
import { Choices, Label } from "../play/TeamsSetup";

const ROUNDS = [3, 5, 8, 10].map((n) => ({ value: n, label: String(n) }));

export default function Setup() {
  const s = useOddQuestion();
  const { settings } = s;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Everyone gets the exact same secret question — except one person, whose
          question is slightly different. Compare answers and catch the odd one out.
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
        <Label>How everyone answers</Label>
        <Choices
          options={[
            { value: "type" as const, label: "Type on the phone" },
            { value: "speak" as const, label: "Say it out loud" },
          ]}
          value={settings.answerMode}
          onChange={(answerMode) => s.updateSettings({ answerMode })}
        />
        <p className="mt-2 text-sm text-ink-soft">
          {settings.answerMode === "type"
            ? "Each player locks in a short answer before passing. All answers appear together under the real question."
            : "No typing — everyone keeps their answer in their head and says it out loud before the real question is revealed."}
        </p>
      </section>

      <section>
        <Label>Rounds</Label>
        <Choices
          options={ROUNDS}
          value={settings.rounds}
          onChange={(rounds) => s.updateSettings({ rounds })}
        />
      </section>

      <PromptSetup
        bank={oddQuestionBank}
        settings={settings}
        played={s.played}
        noun="question pairs"
        afterDarkHint="Adults only: dating, exes, and chaotic nights out."
        own={{
          hint: "One pair per line, separated by | — group question first, odd question second.",
          placeholder:
            "How many hours do you sleep? | How many hours do you scroll reels?\nWho here is the best cook? | Who here could burn Maggi?",
        }}
        onToggle={s.togglePack}
        onCustom={s.setCustom}
        onReset={s.resetPlayed}
      />

      <StartButton onStart={s.startGame} />
    </div>
  );
}
