"use client";

import { useMemo } from "react";

import { DEFAULT_PACK_IDS, promptPacks, promptPool } from "@/lib/bomb/prompts";
import { sfx } from "@/lib/sfx";
import {
  FUSES,
  MAX_PLAYERS,
  MIN_PLAYERS,
  useBomb,
  type FuseLength,
} from "@/store/bombStore";
import PlayersSetup from "../play/PlayersSetup";

function Label({ children, hint }: { children: React.ReactNode; hint?: string }) {
  return (
    <div className="mb-3.5 flex items-baseline justify-between gap-2">
      <h3 className="play-label">
        {children}
      </h3>
      {hint && <span className="text-sm text-ink-soft">{hint}</span>}
    </div>
  );
}

const FUSE_IDS = Object.keys(FUSES) as FuseLength[];

export default function Setup() {
  const s = useBomb();
  const { settings, players } = s;

  const fresh = useMemo(() => {
    const used = new Set(s.played);
    return promptPool(settings.packs).filter((p) => !used.has(p)).length;
  }, [settings.packs, s.played]);

  const canStart = players.length >= MIN_PLAYERS && settings.packs.length > 0;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">
          New game
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Name something that fits the prompt, then pass the phone. Whoever is
          holding it when it goes off loses a life. Add players in seating
          order, since the phone goes round that way.
        </p>
      </div>

      <PlayersSetup
        players={players}
        min={MIN_PLAYERS}
        max={MAX_PLAYERS}
        onRename={s.renamePlayer}
        onRemove={s.removePlayer}
        onAdd={s.addPlayer}
        onMove={s.movePlayer}
      />

      <section className="grid gap-10 sm:grid-cols-2 sm:gap-6">
        <div>
          <Label>Lives each</Label>
          <div className="grid grid-cols-3 gap-2">
            {[1, 2, 3].map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={settings.lives === n}
                onClick={() => s.updateSettings({ lives: n })}
                className="keycap tone-white h-10 text-sm"
              >
                {n}
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label hint="Hidden from players">Fuse</Label>
          <div className="grid grid-cols-3 gap-2">
            {FUSE_IDS.map((id) => (
              <button
                key={id}
                type="button"
                aria-pressed={settings.fuse === id}
                onClick={() => s.updateSettings({ fuse: id })}
                className="keycap tone-white h-10 text-sm"
              >
                {FUSES[id].label}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <Label hint={`${settings.packs.length} picked`}>Prompts</Label>
        <div className="mb-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => s.setPacks(DEFAULT_PACK_IDS)}
            className="keycap tone-white h-9 px-3 text-xs"
          >
            Everything
          </button>
          <button
            type="button"
            onClick={() => s.setPacks([])}
            className="keycap tone-white h-9 px-3 text-xs"
          >
            Clear
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {promptPacks.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={settings.packs.includes(p.id)}
              onClick={() => s.togglePack(p.id)}
              className={`keycap tone-${p.tone} h-10 px-3 text-sm`}
            >
              <span aria-hidden>{p.emoji}</span> {p.label}
            </button>
          ))}
        </div>
      </section>

      
      <div className="contents">
        <p className="text-sm text-ink/65">
          <strong className="text-ink">{fresh}</strong> fresh prompts ready
          {s.played.length > 0 && (
            <>
              {" · "}
              {s.played.length} already played{" "}
              <button
                type="button"
                onClick={s.resetPlayed}
                className="font-bold text-ink underline underline-offset-2"
              >
                reset
              </button>
            </>
          )}
        </p>
        {!canStart && (
          <p className="text-sm font-semibold text-danger">
            {players.length < MIN_PLAYERS
              ? `You need at least ${MIN_PLAYERS} players.`
              : "Pick at least one prompt pack."}
          </p>
        )}
        <button
          type="button"
          disabled={!canStart}
          onClick={() => {
            sfx.unlock();
            s.startGame();
          }}
          className="btn tone-game play-go min-h-14 w-full text-lg"
        >
          Start the game
        </button>
      </div>
    </div>
  );
}
