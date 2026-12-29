"use client";

import { useEffect } from "react";
import { m } from "framer-motion";

import { sfx } from "@/lib/sfx";
import { canPass, holder, taken, upNext, useHilo } from "@/store/hiloStore";
import { Face } from "../play/Cast";
import { playerKind } from "../play/kinds";
import PlayingCard from "../play/PlayingCard";
import { ActionBar } from "../play/PromptPieces";
import { amountOf } from "./stake";

function useSound() {
  const muted = useHilo((s) => s.muted);
  return (name: "tap" | "ding" | "buzzer" | "boom" | "fanfare") => {
    if (!muted) sfx[name]();
  };
}

/** The card on the table, with the one before it tucked in behind. */
function Table() {
  const { current, previous, pile } = useHilo();
  if (!current) return null;
  return (
    <div className="flex items-center justify-center">
      {previous && (
        <div className="-mr-[clamp(2.25rem,6svh,3.5rem)] -rotate-6 opacity-60">
          <PlayingCard card={previous} className="w-[clamp(4.5rem,14svh,7.5rem)]" />
        </div>
      )}
      <m.div
        // The pile shrinks with every card, so each one gets its own flip.
        key={pile.length}
        className="relative"
        initial={previous ? { rotateY: 90, scale: 0.94 } : false}
        animate={{ rotateY: 0, scale: 1 }}
        transition={{ duration: 0.32, ease: "easeOut" }}
      >
        <PlayingCard card={current} className="w-[clamp(7rem,22svh,12rem)]" />
      </m.div>
    </div>
  );
}

export function PlayScreen() {
  const s = useHilo();
  const play = useSound();
  const player = holder(s);
  const nextPlayer = upNext(s);
  const { need, stake } = s.settings;
  const togo = need - s.streak;
  const free = canPass(s);
  if (!player || !nextPlayer) return null;

  const guess = (direction: "higher" | "lower") => {
    s.guess(direction);
    // A wrong guess gets its sound from the next screen.
    const after = useHilo.getState();
    if (after.phase === "play") play("ding");
    if (after.phase === "gameover") play("fanfare");
  };

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <div className="flex items-center gap-3">
        <Face kind={playerKind(s.players, player.id)} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-3xl font-semibold leading-tight tracking-[-0.04em]">{player.name}</h2>
          <p className="text-sm text-ink/65">
            {s.streak === 0
              ? "Will the next card be higher or lower?"
              : free
                ? `${s.streak} right! Pass it on, or push your luck?`
                : `${s.streak} right, ${togo} to go.`}
          </p>
        </div>
        <div className="inset-well shrink-0 px-4 py-2 text-center">
          <p className="font-display text-3xl font-semibold leading-none tabular-nums">{s.pot}</p>
          <p className="mt-0.5 text-xs text-ink/65">
            {stake === "sips" ? (s.pot === 1 ? "sip" : "sips") : s.pot === 1 ? "point" : "points"}
          </p>
        </div>
      </div>

      <div className="my-auto py-2">
        <Table />
      </div>

      <div className="sticky bottom-3 z-[5] flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={() => guess("lower")} className="btn tone-game min-h-16 text-lg">
            <span aria-hidden="true">↓</span> Lower
          </button>
          <button type="button" onClick={() => guess("higher")} className="btn tone-game min-h-16 text-lg">
            <span aria-hidden="true">↑</span> Higher
          </button>
        </div>
        <button
          type="button"
          disabled={!free}
          onClick={() => {
            play("tap");
            s.passOn();
          }}
          className="btn tone-white w-full"
        >
          <span className="truncate">
            {free ? `Pass ${amountOf(s.pot, stake)} to ${nextPlayer.name}` : `${togo} more to pass`}
          </span>
        </button>
      </div>
    </div>
  );
}

export function BustScreen() {
  const s = useHilo();
  const play = useSound();
  const player = holder(s);
  const nextPlayer = upNext(s);
  const { stake } = s.settings;
  const amount = s.busts.at(-1)?.amount ?? 0;
  const same = s.last === "same";
  const done = s.pile.length === 0;
  // The worst off so far. Twelve names wouldn't fit a small phone.
  const worst = s.players
    .map((p) => ({ ...p, total: taken(s.busts, p.id) }))
    .filter((p) => p.total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 5);

  useEffect(() => {
    // Only when the card first turns over.
    play(amount >= 5 ? "boom" : "buzzer");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!player || !nextPlayer) return null;

  return (
    <div className="flex min-h-[26rem] flex-col gap-4 text-center">
      <div>
        <p className="font-medium text-ink-soft">{same ? "Same number! That's double" : "Nope!"}</p>
        <h2 className="break-words font-display text-[clamp(1.8rem,7.5vw,2.6rem)] font-semibold leading-tight tracking-[-0.04em]">
          {player.name} {stake === "sips" ? "takes" : "gets"} {amountOf(amount, stake)}
        </h2>
      </div>

      <div className="my-auto py-2">
        <Table />
      </div>

      <ul aria-label="Most taken so far" className="flex flex-wrap justify-center gap-1.5">
        {worst.map((p) => (
          <li key={p.id} className="chip tone-white gap-1.5 py-0.5 pl-1 pr-2.5 text-xs">
            <Face kind={playerKind(s.players, p.id)} className="play-face-sm" />
            <span className="max-w-20 truncate">{p.name}</span>
            <span className="font-display text-base font-semibold tabular-nums">{p.total}</span>
          </li>
        ))}
      </ul>

      <ActionBar
        onMain={() => {
          play(done ? "fanfare" : "tap");
          s.next();
        }}
      >
        <span className="truncate">{done ? "That was the last card" : `Pass to ${nextPlayer.name}`}</span>
      </ActionBar>
    </div>
  );
}
