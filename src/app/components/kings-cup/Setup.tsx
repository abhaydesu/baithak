"use client";

import { KINGS_CUP_RULES } from "@/lib/kingsCup/rules";
import { MAX_PLAYERS, MIN_PLAYERS, useKingsCup } from "@/store/kingsCupStore";
import PlayersSetup from "../play/PlayersSetup";
import StartButton from "../play/StartButton";
import { Choices, Label } from "../play/TeamsSetup";

export default function Setup() {
  const s = useKingsCup();
  const { settings } = s;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Draw cards from a virtual deck — every card has its own rule, from
          Waterfall to Make a Rule. Three Kings fill the cup; the fourth King
          takes the lot.
        </p>
      </div>

      <section>
        <Label>How you&apos;re playing</Label>
        <Choices
          options={[
            { value: "sips" as const, label: "Party / sips" },
            { value: "clean" as const, label: "No drinks / dares" },
          ]}
          value={settings.stake}
          onChange={(stake) => s.updateSettings({ stake })}
        />
        <p className="mt-2 text-sm text-ink-soft">
          {settings.stake === "sips"
            ? "Classic rules. Sips can be chai, juice, water, or whatever's on the table."
            : "Same card rules, rewritten for dares and penalty points — no drinks needed."}
        </p>
      </section>

      <section>
        <Label>When the game ends</Label>
        <Choices
          options={[
            { value: "fourth-king" as const, label: "On the 4th King" },
            { value: "full-deck" as const, label: "All 52 cards" },
          ]}
          value={settings.endMode}
          onChange={(endMode) => s.updateSettings({ endMode })}
        />
      </section>

      <section>
        <Label>Track player turns?</Label>
        <Choices
          options={[
            { value: true, label: "With names" },
            { value: false, label: "Cards only" },
          ]}
          value={settings.withNames}
          onChange={(withNames) => s.updateSettings({ withNames })}
        />
        <p className="mt-2 text-sm text-ink-soft">
          {settings.withNames
            ? "Tracks whose turn it is, the Question Master, Mates, and who pulled each King."
            : "Just flip cards from the middle. Great for big crowds."}
        </p>
      </section>

      {settings.withNames && (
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

      <details className="inset-well group p-4">
        <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-bold [&::-webkit-details-marker]:hidden">
          <span className="inline-block transition-transform group-open:rotate-90">▸</span> See all 13 card rules
        </summary>
        <ul className="mt-3 flex flex-col gap-2 text-sm">
          {KINGS_CUP_RULES.map((r) => {
            const copy = r[settings.stake];
            return (
              <li key={r.rank} className="flex items-baseline gap-3">
                <span className="inline-flex h-6 w-7 shrink-0 items-center justify-center rounded-md bg-[#1c1917] font-display text-xs font-semibold text-[#faf8f4] ring-1 ring-white/15">
                  {r.label}
                </span>
                <span className="min-w-0">
                  <strong className="text-ink">{copy.title}:</strong>{" "}
                  <span className="text-ink/75">{copy.summary}</span>
                </span>
              </li>
            );
          })}
        </ul>
      </details>

      <StartButton onStart={s.startGame} />
    </div>
  );
}
