"use client";

import { useMemo, useState } from "react";

import {
  AFTER_DARK_ID,
  afterDarkPack,
  DEFAULT_PACK_IDS,
  topicPacks,
  topicPool,
} from "@/lib/categories/topics";
import { sfx } from "@/lib/sfx";
import { useFiveSecond } from "@/store/fiveSecondStore";
import { toneKind } from "../play/kinds";
import { Face } from "../play/Cast";

const SECONDS = [3, 5, 7, 10];
const TARGETS = [5, 10, 15];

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

function PlayersInput({
  players,
  onChange,
}: {
  players: string[];
  onChange: (players: string[]) => void;
}) {
  // Keep the raw text locally so typing commas and spaces feels natural.
  const [text, setText] = useState(players.join(", "));
  return (
    <input
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(e.target.value.split(",").map((p) => p.trim()).filter(Boolean));
      }}
      placeholder="Players (optional): Asha, Ravi…"
      aria-label="Player names, comma separated, to rotate who answers"
      className="field mt-2 min-h-10 text-sm"
    />
  );
}

export default function Setup() {
  const s = useFiveSecond();
  const { settings, teams } = s;

  const fresh = useMemo(() => {
    const used = new Set(s.played);
    return topicPool(settings.packs).filter((t) => !used.has(t)).length;
  }, [settings.packs, s.played]);
  const canStart = settings.packs.length > 0;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">
          New game
        </h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Two teams take turns. A player gets a category and has a few seconds
          to name three things in it. Someone from the other team holds the
          phone and judges.
        </p>
      </div>

      <section>
        <Label>Teams</Label>
        <ul className="flex flex-col gap-3">
          {teams.map((team, i) => (
            <li key={team.id} className={`brick brick-flat tone-${team.tone} p-3`}>
              <div className="flex items-center gap-2">
                <Face kind={toneKind(team.tone)} />
                <input
                  aria-label={`Team ${i + 1} name`}
                  value={team.name}
                  maxLength={20}
                  onChange={(e) => s.renameTeam(team.id, e.target.value)}
                  className="field min-w-0 flex-1 font-display font-semibold"
                />
              </div>
              <PlayersInput
                players={team.players}
                onChange={(players) => s.setPlayers(team.id, players)}
              />
            </li>
          ))}
        </ul>
      </section>

      <section className="grid gap-10 sm:grid-cols-2 sm:gap-6">
        <div>
          <Label hint="The classic is 5">Seconds to answer</Label>
          <div className="grid grid-cols-4 gap-2">
            {SECONDS.map((sec) => (
              <button
                key={sec}
                type="button"
                aria-pressed={settings.seconds === sec}
                onClick={() => s.updateSettings({ seconds: sec })}
                className="keycap tone-white h-10 text-sm"
              >
                {sec}s
              </button>
            ))}
          </div>
        </div>
        <div>
          <Label>First to</Label>
          <div className="grid grid-cols-3 gap-2">
            {TARGETS.map((n) => (
              <button
                key={n}
                type="button"
                aria-pressed={settings.target === n}
                onClick={() => s.updateSettings({ target: n })}
                className="keycap tone-white h-10 text-sm"
              >
                {n}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <Label hint={`${settings.packs.length} picked`}>Categories</Label>
        <div className="mb-3 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() =>
              s.setPacks(
                settings.packs.includes(AFTER_DARK_ID)
                  ? [...DEFAULT_PACK_IDS, AFTER_DARK_ID]
                  : DEFAULT_PACK_IDS,
              )
            }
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
          {topicPacks.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={settings.packs.includes(p.id)}
              onClick={() => s.togglePack(p.id)}
              className={`keycap tone-${p.tone} h-10 px-3 text-sm`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <label className="inset-well mt-4 flex cursor-pointer items-center gap-3 p-3">
          <input
            type="checkbox"
            checked={settings.packs.includes(AFTER_DARK_ID)}
            onChange={() => s.togglePack(AFTER_DARK_ID)}
            className="peer sr-only"
          />
          <span className="switch" />
          <span>
            <span className="block font-bold">
              {afterDarkPack.label}{" "}
              <span className="font-normal text-ink/65">
                · {afterDarkPack.topics.length}
              </span>
            </span>
            <span className="block text-sm text-ink/65">
              Cheeky, grown-up categories. Leave off when kids are playing.
            </span>
          </span>
        </label>
      </section>

      
      <div className="contents">
        <p className="text-sm text-ink/65">
          <strong className="text-ink">{fresh}</strong> fresh categories ready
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
            Pick at least one category pack.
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
          Start game
        </button>
      </div>
    </div>
  );
}
