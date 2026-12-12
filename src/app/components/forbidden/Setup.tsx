"use client";

import { useMemo } from "react";

import { buildPool, forbiddenCategories, normalize } from "@/lib/forbidden/cards";
import { sfx } from "@/lib/sfx";
import { MAX_TEAMS, useForbidden } from "@/store/forbiddenStore";
import { Choices, Label, TeamsSetup } from "../play/TeamsSetup";

const TIMER_OPTIONS = [45, 60, 90, 120].map((sec) => ({ value: sec, label: `${sec}s` }));
const TURN_OPTIONS = [1, 2, 3, 5, 8].map((n) => ({ value: n, label: String(n) }));
const PASS_OPTIONS: Array<{ value: number | null; label: string }> = [
  { value: 0, label: "None" },
  { value: 2, label: "2" },
  { value: 5, label: "5" },
  { value: null, label: "Unlimited" },
];

export default function Setup() {
  const s = useForbidden();
  const { settings, teams } = s;

  const pool = useMemo(() => buildPool(settings.categories), [settings.categories]);
  const playedSet = useMemo(() => new Set(s.played), [s.played]);
  const fresh = pool.filter((c) => !playedSet.has(normalize(c.word))).length;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Get your team to guess the word on the card by talking about it.
          You can&apos;t say the word, or any of the five pink words under it.
          A player from the other team watches the screen and buzzes if you do.
        </p>
      </div>

      <TeamsSetup
        teams={teams}
        max={MAX_TEAMS}
        playersPlaceholder="Describer order (optional): Asha, Ravi…"
        playersLabel="Player names, comma separated, to rotate the describer"
        onRename={s.renameTeam}
        onPlayers={s.setPlayers}
        onRemove={s.removeTeam}
        onAdd={s.addTeam}
      />

      <section className="grid gap-10 sm:grid-cols-2 sm:gap-6">
        <div>
          <Label>Time per turn</Label>
          <Choices
            options={TIMER_OPTIONS}
            value={settings.roundSeconds}
            onChange={(roundSeconds) => s.updateSettings({ roundSeconds })}
          />
        </div>
        <div>
          <Label hint={`${teams.length * settings.turnsPerTeam} turns total`}>Turns per team</Label>
          <Choices
            options={TURN_OPTIONS}
            value={settings.turnsPerTeam}
            onChange={(turnsPerTeam) => s.updateSettings({ turnsPerTeam })}
          />
        </div>
      </section>

      <section className="grid gap-10 sm:grid-cols-2 sm:gap-6">
        <div>
          <Label hint="Skips per turn">Passes</Label>
          <Choices
            options={PASS_OPTIONS}
            value={settings.passes}
            onChange={(passes) => s.updateSettings({ passes })}
          />
        </div>
        <div>
          <Label hint="When someone buzzes">Buzz penalty</Label>
          <Choices
            options={[
              { value: true, label: "−1 point" },
              { value: false, label: "No penalty" },
            ]}
            value={settings.buzzPenalty}
            onChange={(buzzPenalty) => s.updateSettings({ buzzPenalty })}
          />
        </div>
      </section>

      <section>
        <Label hint="Pick as many as you like">Categories</Label>
        <div className="mb-3 flex gap-2">
          <button
            type="button"
            onClick={() => s.setCategories(forbiddenCategories.map((c) => c.id))}
            className="keycap tone-white h-9 px-3 text-xs"
          >
            All
          </button>
          <button
            type="button"
            onClick={() => s.setCategories(["food", "filmy", "sport", "festivals"])}
            className="keycap tone-white h-9 px-3 text-xs"
          >
            Desi mix
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {forbiddenCategories.map((c) => (
            <button
              key={c.id}
              type="button"
              aria-pressed={settings.categories.includes(c.id)}
              onClick={() => s.toggleCategory(c.id)}
              className={`keycap tone-${c.tone} h-10 px-3.5 text-sm`}
            >
              {c.label}
            </button>
          ))}
        </div>
      </section>

      <div className="contents">
        <p className="text-sm text-ink/65">
          <strong className="text-ink">{fresh}</strong> fresh cards ready
          {s.played.length > 0 && (
            <>
              {" · "}
              {s.played.length} already used{" "}
              <button type="button" onClick={s.resetPlayed} className="font-bold text-ink underline underline-offset-2">
                reset
              </button>
            </>
          )}
        </p>
        <button
          type="button"
          disabled={pool.length === 0}
          onClick={() => {
            sfx.unlock();
            s.startGame();
          }}
          className="btn tone-game play-go min-h-14 w-full text-lg"
        >
          Start game
        </button>
      </div>
    </div>
  );
}
