"use client";

import { useState } from "react";
import { AnimatePresence, m } from "framer-motion";

import { blindPacks, topicsIn } from "@/lib/blind/topics";
import { sfx } from "@/lib/sfx";
import { useGameLifecycle } from "@/lib/useGameLifecycle";
import { placer, upNext, useBlind } from "@/store/blindStore";
import EndGameButton from "../EndGameButton";
import Stage from "../play/Stage";
import SoundIcon from "../play/SoundIcon";
import { Choices, Label } from "../play/TeamsSetup";

function useSound() {
  const muted = useBlind((s) => s.muted);
  return (name: keyof typeof sfx) => {
    if (!muted) sfx[name]();
  };
}

export default function BlindGame() {
  const phase = useBlind((s) => s.phase);
  const { hydrated, inGame } = useGameLifecycle("blind-ranking", useBlind, phase);

  if (!hydrated) {
    return <Stage slug="blind-ranking" loading="Hiding the list…" />;
  }

  return (
    <div className="play-game">
      {inGame && <TopBar />}
      <Stage slug="blind-ranking" phase={phase} tone="purple">
        {phase === "setup" && <Setup />}
        {phase === "ranking" && <Ranking />}
        {phase === "done" && <Done />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}

function TopBar() {
  const s = useBlind();
  return (
    <section aria-label="Game controls" className="flex flex-wrap items-center justify-end gap-2">
      <span className="chip tone-white mr-auto">List {s.history.length + 1}</span>
      <button
        type="button"
        onClick={s.toggleMuted}
        aria-label={s.muted ? "Turn sound on" : "Mute sound"}
        className="keycap tone-white h-9 w-9 text-sm"
      >
        <SoundIcon muted={s.muted} />
      </button>
      <EndGameButton onEnd={s.endGame} />
    </section>
  );
}

// ------------------------------------------------------------------ setup

function Setup() {
  const s = useBlind();
  const { settings } = s;
  const [names, setNames] = useState(settings.players.join(", "));
  const topics = topicsIn(settings.packs);
  const fresh = topics.filter((t) => !s.played.includes(t.id)).length;

  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          The phone picks a topic, like Street foods, and shows you ten of them
          one at a time. Put each one into a spot from best to worst straight
          away, before you know what&apos;s coming next. Once it&apos;s placed,
          it can&apos;t move.
        </p>
      </div>

      <section>
        <Label>Things per list</Label>
        <Choices
          options={[
            { value: 10, label: "10 (classic)" },
            { value: 5, label: "5 (quick)" },
          ]}
          value={settings.size}
          onChange={(size) => s.updateSettings({ size })}
        />
      </section>

      <section>
        <Label>Who decides</Label>
        <Choices
          options={[
            { value: "together", label: "Everyone together" },
            { value: "turns", label: "Take turns" },
          ]}
          value={settings.mode}
          onChange={(mode) => s.updateSettings({ mode })}
        />
        <p className="mt-2 text-sm text-ink-soft">
          {settings.mode === "together"
            ? "The whole room argues and agrees on where each one goes."
            : "Players take turns. Whoever's turn it is decides alone, no matter what anyone says."}
        </p>
        {settings.mode === "turns" && (
          <input
            value={names}
            onChange={(e) => {
              setNames(e.target.value);
              s.setPlayers(e.target.value.split(",").map((p) => p.trim()).filter(Boolean));
            }}
            placeholder="Names in seating order: Asha, Ravi, Meena…"
            aria-label="Player names, comma separated, in seating order"
            className="field mt-3 min-h-11"
          />
        )}
      </section>

      <section>
        <Label hint="Pick as many as you like">Topic packs</Label>
        <div className="flex flex-wrap gap-2">
          {blindPacks.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={settings.packs.includes(p.id)}
              onClick={() => s.togglePack(p.id)}
              className={`keycap tone-${p.tone} h-10 px-3.5 text-sm`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </section>

      <div className="contents">
        <p className="text-sm text-ink/65">
          <strong className="text-ink">{fresh}</strong> fresh topics ready
          {s.played.length > 0 && (
            <>
              {" · "}
              {s.played.length} already played{" "}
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

// ------------------------------------------------------------------ ranking

function Slots({ onPick }: { onPick?: (slot: number) => void }) {
  const round = useBlind((s) => s.round);
  const lastSlot = useBlind((s) => s.lastSlot);
  if (!round) return null;
  const n = round.slots.length;

  return (
    <div>
      <div className="mb-2 flex justify-between text-sm font-semibold text-ink/65">
        <span>1 = {round.best}</span>
        <span>
          {n} = {round.worst}
        </span>
      </div>
      <ol className="flex flex-col gap-1.5">
        {round.slots.map((item, i) => (
          <li key={i}>
            {item === null && onPick ? (
              <button
                type="button"
                onClick={() => onPick(i)}
                className="brick brick-flat brick-press tone-white flex min-h-11 w-full items-center gap-3 px-3 text-left"
              >
                <span className="w-7 shrink-0 text-center font-display text-lg font-semibold tabular-nums">{i + 1}</span>
                <span className="text-sm font-semibold text-ink/55">Put it here</span>
              </button>
            ) : (
              <m.div
                layout
                initial={false}
                animate={i === lastSlot ? { scale: [0.96, 1.02, 1] } : undefined}
                className={`flex min-h-11 items-center gap-3 rounded-2xl px-3 ${item ? "bg-[var(--card)]" : "bg-ink/5"}`}
              >
                <span className="w-7 shrink-0 text-center font-display text-lg font-semibold tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate font-display text-lg font-semibold">{item ?? ""}</span>
              </m.div>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Ranking() {
  const s = useBlind();
  const play = useSound();
  const round = s.round;
  const item = upNext(round);
  const who = placer(s);
  if (!round || !item) return null;

  return (
    <div className="flex flex-col gap-5">
      {s.notice && (
        <p className="inset-well px-3 py-2 text-sm font-semibold">
          {s.notice}{" "}
          <button type="button" onClick={s.dismissNotice} className="underline">
            OK
          </button>
        </p>
      )}
      <div className="text-center">
        <p className="font-medium text-ink-soft">Rank these</p>
        <h2 className="font-display text-[clamp(1.75rem,8vw,2.5rem)] font-semibold leading-tight tracking-[-0.04em]">
          {round.title}
        </h2>
      </div>

      <div className="sticky top-2 z-10 inset-well bg-[var(--card)] px-4 py-5 text-center shadow-sm">
        <p className="text-sm font-semibold text-ink/65">
          {round.placed + 1} of {round.slots.length}
          {who ? ` · ${who}'s pick` : ""}
        </p>
        <AnimatePresence mode="popLayout" initial={false}>
          <m.p
            key={item}
            initial={{ opacity: 0, y: 14, rotate: -3, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 380, damping: 24 }}
            className="mt-1 break-words font-display text-[clamp(1.75rem,9vw,2.75rem)] font-semibold leading-tight tracking-[-0.04em] [overflow-wrap:anywhere]"
          >
            {item}
          </m.p>
        </AnimatePresence>
        <p className="mt-1 text-sm text-ink/65">Where does it go? Tap a spot below.</p>
      </div>

      <Slots
        onPick={(slot) => {
          play("tap");
          s.place(slot);
        }}
      />

      <div className="flex flex-wrap justify-center gap-x-6">
        {s.lastSlot !== null && (
          <button
            type="button"
            onClick={s.undo}
            className="inline-flex min-h-11 items-center text-sm font-bold text-ink/65 underline underline-offset-4"
          >
            Undo (wrong tap)
          </button>
        )}
        {round.placed === 0 && (
          <button
            type="button"
            onClick={s.skipTopic}
            className="inline-flex min-h-11 items-center text-sm font-bold text-ink/65 underline underline-offset-4"
          >
            Different topic
          </button>
        )}
      </div>
    </div>
  );
}

function Done() {
  const s = useBlind();
  const play = useSound();
  if (!s.round) return null;

  return (
    <div className="flex flex-col gap-5">
      <div className="text-center">
        <p className="font-medium text-ink-soft">The final list</p>
        <h2 className="font-display text-[clamp(1.75rem,8vw,2.5rem)] font-semibold leading-tight tracking-[-0.04em]">
          {s.round.title}
        </h2>
        <p className="mt-2 text-ink/75">Any regrets? Now argue about it.</p>
      </div>
      <Slots />
      <div className="flex flex-col gap-3">
        <button
          type="button"
          onClick={() => {
            play("success");
            s.nextRound();
          }}
          className="btn tone-game min-h-14 w-full text-lg"
        >
          Next topic
        </button>
        <button
          type="button"
          onClick={s.undo}
          className="inline-flex min-h-11 items-center justify-center self-center text-sm font-bold text-ink/65 underline underline-offset-4"
        >
          Undo the last one
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ game over

function GameOver() {
  const s = useBlind();
  return (
    <div className="flex flex-col gap-7">
      <div className="text-center">
        <p className="font-medium text-ink-soft">That&apos;s a wrap</p>
        <h2 className="mt-1 font-display text-[clamp(2.2rem,10vw,3.5rem)] font-semibold leading-none tracking-[-0.04em]">
          {s.history.length === 1 ? "1 list ranked" : `${s.history.length} lists ranked`}
        </h2>
      </div>
      {s.history.length > 0 ? (
        <ul className="flex flex-col gap-4">
          {s.history.map((h, i) => (
            <li key={i} className="inset-well p-4">
              <p className="font-display text-xl font-semibold">{h.title}</p>
              <ol className="mt-2 flex flex-col gap-0.5 text-sm">
                {h.slots.map((item, j) => (
                  <li key={j}>
                    <span className="inline-block w-6 font-semibold tabular-nums text-ink/65">{j + 1}</span>
                    {item}
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-center text-ink/65">No lists finished this time.</p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        <button type="button" onClick={s.rematch} className="btn tone-game min-h-14 text-lg">
          Play again
        </button>
        <button type="button" onClick={s.newSetup} className="btn tone-white min-h-14">
          Change settings
        </button>
      </div>
    </div>
  );
}
