"use client";

import { useMemo, useState } from "react";

import {
  AFTER_DARK_ID,
  afterDarkPack,
  CUSTOM_ID,
  neverPacks,
  neverPool,
} from "@/lib/never/statements";
import { sfx } from "@/lib/sfx";
import { MAX_PLAYERS, MIN_PLAYERS, useNever, type Mode } from "@/store/neverStore";
import PlayersSetup from "../play/PlayersSetup";
import { Choices, Label } from "../play/TeamsSetup";

const MODE_NOTE: Record<Mode, string> = {
  fingers:
    "Lose a finger each time you've done it. The game ends when someone runs out, and whoever has the most left wins.",
  sips: "Take a sip each time you've done it: beer, chai, water, anything. The phone keeps count, and you stop when you like.",
  cards: "No names and no counting, just one statement after another. Best for a big group.",
};

export default function Setup() {
  const s = useNever();
  const { settings } = s;
  const { packs, custom, mode } = settings;
  const fresh = useMemo(() => {
    const used = new Set(s.played);
    return neverPool(packs, custom).filter((c) => !used.has(c.text)).length;
  }, [packs, custom, s.played]);

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Put the phone in the middle and read each statement out loud. If
          you&apos;ve done it, you have to own up.
        </p>
      </div>

      <section>
        <Label>How do you want to play?</Label>
        <Choices
          options={[
            { value: "fingers" as const, label: "Fingers" },
            { value: "sips" as const, label: "Sips" },
            { value: "cards" as const, label: "Cards only" },
          ]}
          value={mode}
          onChange={(value) => s.updateSettings({ mode: value })}
        />
        <p className="mt-2 text-sm text-ink-soft">{MODE_NOTE[mode]}</p>
      </section>

      {mode === "fingers" && (
        <section>
          <Label hint="5 for a quicker game">Fingers each</Label>
          <Choices
            options={[
              { value: 5 as const, label: "5" },
              { value: 10 as const, label: "10" },
            ]}
            value={settings.fingers}
            onChange={(fingers) => s.updateSettings({ fingers })}
          />
        </section>
      )}

      {mode !== "cards" && (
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
        <Label hint="Pick as many as you like">Packs</Label>
        <div className="flex flex-wrap gap-2">
          {neverPacks.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={packs.includes(p.id)}
              onClick={() => s.togglePack(p.id)}
              className={`keycap tone-${p.tone} h-10 px-3.5 text-sm`}
            >
              {p.label} ({p.statements.length})
            </button>
          ))}
          {custom.length > 0 && (
            <button
              type="button"
              aria-pressed={packs.includes(CUSTOM_ID)}
              onClick={() => s.togglePack(CUSTOM_ID)}
              className="keycap tone-white h-10 px-3.5 text-sm"
            >
              Your own ({custom.length})
            </button>
          )}
        </div>

        <label className="inset-well mt-4 flex cursor-pointer items-center gap-3 p-3">
          <input
            type="checkbox"
            checked={packs.includes(AFTER_DARK_ID)}
            onChange={() => s.togglePack(AFTER_DARK_ID)}
            className="peer sr-only"
          />
          <span className="switch" />
          <span>
            <span className="block font-bold">
              {afterDarkPack.label}{" "}
              <span className="font-normal text-ink/65">· {afterDarkPack.statements.length}</span>
            </span>
            <span className="block text-sm text-ink/65">
              Adults only: drinking, dating and bad decisions.
            </span>
          </span>
        </label>
      </section>

      <OwnStatements />

      <div className="contents">
        <p className="text-sm text-ink/65">
          <strong className="text-ink">{fresh}</strong> fresh statements ready
          {s.played.length > 0 && (
            <>
              {" · "}
              {s.played.length} already seen{" "}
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

function OwnStatements() {
  const custom = useNever((s) => s.settings.custom);
  const setCustom = useNever((s) => s.setCustom);
  // Raw text locally, so typing newlines and spaces feels natural.
  const [text, setText] = useState(custom.join("\n"));

  return (
    <details className="inset-well group p-4">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-bold [&::-webkit-details-marker]:hidden">
        <span className="inline-block transition-transform group-open:rotate-90">▸</span> Write your own
        {custom.length > 0 && ` (${custom.length})`}
      </summary>
      <p className="mt-2 text-sm text-ink/65">
        Things only your group would get. One per line; the card adds “Never have I ever”.
      </p>
      <textarea
        value={text}
        onChange={(e) => {
          setText(e.target.value);
          setCustom(e.target.value.split("\n"));
        }}
        rows={4}
        maxLength={4000}
        placeholder={"cancelled on the Goa trip\nlost Kabir's car keys"}
        aria-label="Your own statements, one per line"
        className="field mt-3 resize-y"
      />
    </details>
  );
}
