"use client";

import {
  DEFAULT_PACK_IDS,
  quizPacks,
  quizPool,
  type DifficultySetting,
} from "@/lib/weakest/questions";
import { sfx } from "@/lib/sfx";
import { contestants, MAX_PLAYERS, MIN_PLAYERS, useWeakest } from "@/store/weakestStore";
import PlayersSetup from "../play/PlayersSetup";

const SECONDS = [60, 90, 120];
const LEVELS: Array<{ id: DifficultySetting; label: string }> = [
  { id: "easy", label: "Easy" },
  { id: "medium", label: "Medium" },
  { id: "hard", label: "Hard" },
  { id: "mix", label: "Mix" },
];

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

export default function Setup() {
  const s = useWeakest();
  const { settings, players, hostId } = s;
  const playing = contestants(s).length;
  const poolSize = quizPool(settings.packs, settings.difficulty ?? "mix").length;
  const canStart = playing >= MIN_PLAYERS && poolSize > 0;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Answer questions in a chain, bank your points, then vote out the
          weakest link. One person sits out as quizmaster: they hold the phone and
          read out each question.
        </p>
      </div>

      <PlayersSetup
        players={players}
        min={MIN_PLAYERS}
        max={MAX_PLAYERS}
        title="Players, in seating order"
        hint={hostId ? `${playing} playing` : undefined}
        sittingOutId={hostId}
        onRename={s.renamePlayer}
        onRemove={s.removePlayer}
        onAdd={s.addPlayer}
        onMove={s.movePlayer}
      />

      <section>
        <Label>Who&apos;s the quizmaster?</Label>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            aria-pressed={hostId === null}
            onClick={() => s.setHost(null)}
            className="keycap tone-white h-10 px-3.5 text-sm"
          >
            Not in the list
          </button>
          {players.map((p, i) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={hostId === p.id}
              onClick={() => s.setHost(p.id)}
              className="keycap tone-white h-10 max-w-full px-3.5 text-sm"
            >
              <span className="truncate">{p.name.trim() || `Player ${i + 1}`}</span>
            </button>
          ))}
        </div>
        <p className="mt-2 text-sm text-ink-soft">
          Taking turns? Add everyone once, then just tap a different name
          before each game. The quizmaster sits that one out.
        </p>
      </section>

      <section>
        <Label hint="Gets shorter each round">First round length</Label>
        <div className="grid grid-cols-3 gap-2">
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
      </section>

      <section>
        <Label>Difficulty</Label>
        <div className="grid grid-cols-4 gap-2">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={(settings.difficulty ?? "mix") === l.id}
              onClick={() => s.updateSettings({ difficulty: l.id })}
              className="keycap tone-white h-10 text-sm"
            >
              {l.label}
            </button>
          ))}
        </div>
        {(settings.difficulty ?? "mix") === "mix" && (
          <p className="mt-2 text-sm text-ink-soft">
            Starts easy and gets harder each round. Everyone gets the same
            level each time round the circle.
          </p>
        )}
      </section>

      <section>
        <Label hint={`${quizPool(settings.packs, settings.difficulty ?? "mix").length} questions`}>Question packs</Label>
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
          {quizPacks.map((p) => (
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
      </section>

      
      <div className="contents">
        {!canStart && (
          <p className="text-sm font-semibold text-danger">
            {playing < MIN_PLAYERS
              ? `You need at least ${MIN_PLAYERS} players${hostId ? " besides the quizmaster" : ""}.`
              : "Pick at least one question pack."}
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
