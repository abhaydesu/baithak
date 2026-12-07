"use client";

import { useEffect } from "react";

import { fitPromptClass } from "@/lib/fitText";
import { sfx } from "@/lib/sfx";
import {
  alivePlayers,
  nextAlive,
  playerName,
  useBomb,
} from "@/store/bombStore";
import { Star } from "../play/Cast";
import { playerKind } from "../play/kinds";

/** Prompt is up; whoever holds the phone lights the fuse. */
export function Ready() {
  const s = useBomb();
  const holder = playerName(s, s.holderId);

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <Star kind={playerKind(s.players, s.holderId)} glyph="bomb" pose="rest" small />
      <div className="w-full">
        <p className="font-medium text-ink-soft">
          Round {s.round} · the prompt
        </p>
        <div className="grid h-28 place-items-center overflow-hidden">
          <h2
            className={`font-display ${fitPromptClass(s.prompt ?? "")} font-semibold leading-tight tracking-[-0.04em]`}
          >
            {s.prompt}
          </h2>
        </div>
      </div>
      <p className="text-ink/70">
        <strong className="text-ink">{holder}</strong> starts with the bomb.
        Say an answer, then pass the phone. No repeats, and no thinking
        for too long.
      </p>
      <div className="mt-auto flex w-full gap-3">
        <button
          type="button"
          onClick={s.newPrompt}
          aria-label="Different prompt"
          className="btn tone-white min-h-14 flex-1"
        >
          Swap
        </button>
        <button
          type="button"
          onClick={() => {
            sfx.unlock();
            s.lightFuse();
          }}
          className="btn tone-game min-h-14 flex-[2] text-lg"
        >
          Light the fuse
        </button>
      </div>
    </div>
  );
}

/** The bomb is ticking. Hidden fuse: it can go off at any moment. */
export function Live() {
  const s = useBomb();
  const { endsAt, muted, explode } = s;
  const holder = playerName(s, s.holderId);
  const next = nextAlive(s, s.holderId);

  // Go off when the fuse runs out. If the page was reloaded after that
  // moment, it goes off straight away.
  useEffect(() => {
    if (endsAt === null) return;
    const id = window.setTimeout(
      () => {
        if (!muted) sfx.boom();
        explode();
      },
      Math.max(0, endsAt - Date.now()),
    );
    return () => window.clearTimeout(id);
  }, [endsAt, muted, explode]);

  // Ticks get faster as the fuse burns down.
  useEffect(() => {
    if (endsAt === null || muted) return;
    let id: number;
    const tick = () => {
      const left = endsAt - Date.now();
      if (left <= 0) return;
      sfx.tick();
      id = window.setTimeout(tick, Math.max(110, Math.min(750, left / 7)));
    };
    id = window.setTimeout(tick, 400);
    return () => window.clearTimeout(id);
  }, [endsAt, muted]);

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <Star key={s.holderId} kind={playerKind(s.players, s.holderId)} glyph="bomb" shaking small />
      <p className="inset-well grid h-20 w-full place-items-center overflow-hidden px-4 font-display text-lg font-semibold leading-snug">
        <span className="line-clamp-2">{s.prompt}</span>
      </p>
      <div className="w-full">
        <p className="font-medium text-ink-soft">
          Holding the bomb
        </p>
        <h2 className="mt-1 truncate font-display text-5xl font-semibold leading-tight tracking-[-0.04em]">
          {holder}
        </h2>
      </div>
      <button
        type="button"
        onClick={() => {
          if (!muted) sfx.tap();
          s.pass();
        }}
        className="btn tone-game min-h-24 w-full text-xl"
      >
        <span className="block min-w-0 truncate">
          Said it. Pass to {next?.name ?? "next"}
        </span>
      </button>
      <p className="text-sm text-ink/65">
        Say a fresh answer out loud, then hand the phone on. Nobody knows when
        it goes off.
      </p>
    </div>
  );
}

/** Someone was holding it when it went off. */
export function Boom() {
  const s = useBomb();
  const name = playerName(s, s.blownId);
  const left = s.blownId ? (s.lives[s.blownId] ?? 0) : 0;
  const out = left === 0;
  const finished = alivePlayers(s).length <= 1;

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <div className="play-boom mt-auto">
        <Star kind={playerKind(s.players, s.blownId)} pose="rest" />
      </div>
      <div>
        <h2 className="mt-4 font-display text-[clamp(2.2rem,10vw,3.4rem)] font-semibold leading-none tracking-[-0.04em]">
          {name} blew up!
        </h2>
        <p className="mt-2 text-ink/70">
          {out
            ? `${name} is out of the game.`
            : `${name} has ${left} ${left === 1 ? "life" : "lives"} left.`}{" "}
          The bomb went round {s.passes} {s.passes === 1 ? "time" : "times"}.
        </p>
      </div>
      <button
        type="button"
        onClick={s.nextRound}
        className="btn tone-game mt-auto min-h-14 w-full text-lg"
      >
        {finished ? "See who won" : "Next round"}
      </button>
    </div>
  );
}
