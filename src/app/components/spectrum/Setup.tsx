"use client";

import { useMemo } from "react";

import { sfx } from "@/lib/sfx";
import { buildScalePool, scaleKey, spectrumPacks } from "@/lib/spectrum/prompts";
import { isSolo, MAX_PLAYERS, MAX_TEAMS, MIN_PLAYERS, totalTurns, useSpectrum } from "@/store/spectrumStore";
import PlayersSetup from "../play/PlayersSetup";
import { Choices, Label, TeamsSetup } from "../play/TeamsSetup";

const TURN_OPTIONS = [1, 2, 3, 4, 5].map((n) => ({ value: n, label: String(n) }));

export default function Setup() {
  const s = useSpectrum();
  const { settings, teams } = s;
  const solo = isSolo(s);

  const pool = useMemo(() => buildScalePool(settings.packs), [settings.packs]);
  const playedSet = useMemo(() => new Set(s.played), [s.played]);
  const fresh = pool.filter((scale) => !playedSet.has(scaleKey(scale))).length;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          One player sees a secret spot between two words, like Cold and Hot,
          and gives one clue. {solo ? "Everyone else moves" : "Their team moves"} the needle to where
          they think the spot is. The closer they get, the more points {solo ? "the clue-giver scores" : "they score"}.
        </p>
      </div>

      <section>
        <Label>How do you want to play?</Label>
        <Choices
          options={[
            { value: "teams" as const, label: "In teams" },
            { value: "solo" as const, label: "No teams" },
          ]}
          value={settings.mode}
          onChange={(mode) => s.updateSettings({ mode })}
        />
        {solo && (
          <p className="mt-2 text-sm text-ink-soft">
            Take turns giving the clue. Everyone else talks it over and moves
            one needle together. Only the clue-giver scores, so the best
            clue-giver wins.
          </p>
        )}
      </section>

      {solo ? (
        <PlayersSetup
          players={s.players}
          min={MIN_PLAYERS}
          max={MAX_PLAYERS}
          onRename={s.renamePlayer}
          onRemove={s.removePlayer}
          onAdd={s.addPlayer}
          onMove={s.movePlayer}
        />
      ) : (
        <TeamsSetup
          teams={teams}
          max={MAX_TEAMS}
          playersPlaceholder="Clue-giver order (optional): Asha, Ravi…"
          playersLabel="Player names, comma separated, to rotate the clue-giver"
          onRename={s.renameTeam}
          onPlayers={s.setPlayers}
          onRemove={s.removeTeam}
          onAdd={s.addTeam}
        />
      )}

      <section>
        <Label hint={`${totalTurns(s)} turns total`}>{solo ? "Clues each" : "Turns per team"}</Label>
        <Choices
          options={TURN_OPTIONS}
          value={settings.turnsPerTeam}
          onChange={(turnsPerTeam) => s.updateSettings({ turnsPerTeam })}
        />
      </section>

      {!solo && (
        <section>
          <Label hint="A bonus point for the other team">Left or right call</Label>
          <Choices
            options={[
              { value: true, label: "On" },
              { value: false, label: "Off" },
            ]}
            value={settings.leftRight}
            onChange={(leftRight) => s.updateSettings({ leftRight })}
          />
          <p className="mt-2 text-sm text-ink-soft">
            After a team guesses, the next team says if the secret spot is to
            the left or right of the needle. If they&apos;re right, they get 1 point.
          </p>
        </section>
      )}

      <section>
        <Label hint="Pick as many as you like">Card packs</Label>
        <div className="flex flex-wrap gap-2">
          {spectrumPacks.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={settings.packs.includes(p.id)}
              onClick={() => s.togglePack(p.id)}
              className={`keycap tone-${p.tone} h-10 px-3.5 text-sm`}
            >
              {p.label} ({p.scales.length})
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
