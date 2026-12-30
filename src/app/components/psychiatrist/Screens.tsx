"use client";

import { useEffect, useState } from "react";

import { sfx } from "@/lib/sfx";
import { guessesLeft, psychiatrist, totalRounds, usePsychiatrist } from "@/store/psychiatristStore";
import { Star } from "../play/Cast";
import { playerKind } from "../play/kinds";
import { ActionBar, Notice, PromptCard } from "../play/PromptPieces";

function useSound() {
  const muted = usePsychiatrist((s) => s.muted);
  return (name: "tap" | "ding" | "success" | "buzzer" | "fanfare") => {
    if (!muted) sfx[name]();
  };
}

function formatClock(sec: number) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

const bigName =
  "break-words font-display text-[clamp(2rem,9vw,3rem)] font-semibold leading-tight tracking-[-0.04em]";

export function LeaveScreen() {
  const s = usePsychiatrist();
  const play = useSound();
  const doc = psychiatrist(s);
  if (!doc) return null;

  return (
    <div className="flex min-h-[26rem] flex-col items-center gap-5 text-center">
      <Star kind={playerKind(s.players, doc.id)} glyph="clipboard" pose="rest" />
      <div className="w-full">
        <p className="font-medium text-ink-soft">This round&apos;s Psychiatrist is</p>
        <h2 className={bigName}>{doc.name}</h2>
        <p className="mx-auto mt-2 max-w-sm text-ink/75">
          {doc.name}, step out of the room (or put on headphones) while everyone else
          sees the secret quirk.
        </p>
      </div>
      <div className="mt-auto w-full">
        <ActionBar
          onMain={() => {
            play("tap");
            s.showBriefing();
          }}
        >
          {doc.name} is out — show the quirk
        </ActionBar>
      </div>
    </div>
  );
}

export function BriefingScreen() {
  const s = usePsychiatrist();
  const play = useSound();
  const doc = psychiatrist(s);
  if (!doc || !s.card) return null;

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <Notice>{s.notice}</Notice>
      <PromptCard lead={`Patients only — hide before ${doc.name} comes back`} text={s.card.text} />

      <div className="inset-well px-4 py-3 text-center text-sm text-ink/80">
        Make sure everyone understands the rule. If someone accidentally breaks it during the
        session, anyone can shout <strong className="text-ink">&ldquo;Psychiatrist!&rdquo;</strong>{" "}
        and everyone scrambles to switch seats.
      </div>

      <ActionBar
        side="Swap"
        onSide={() => {
          play("tap");
          s.swapQuirk();
        }}
        onMain={() => {
          play("ding");
          s.startSession();
        }}
      >
        Hide &amp; call {doc.name} back
      </ActionBar>
    </div>
  );
}

export function SessionScreen() {
  const s = usePsychiatrist();
  const play = useSound();
  const doc = psychiatrist(s);
  const [peeking, setPeeking] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const left = guessesLeft(s);
  const limit = s.settings.seconds;

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(id);
  }, []);

  const elapsed = s.startedAt ? Math.max(0, Math.floor((now - s.startedAt) / 1000)) : 0;
  const remaining = limit > 0 ? Math.max(0, limit - elapsed) : 0;

  useEffect(() => {
    if (limit > 0 && s.startedAt && elapsed >= limit && s.phase === "session") {
      play("buzzer");
      s.timeUp();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [elapsed, limit, s.phase, s.startedAt]);

  if (!doc || !s.card) return null;

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-ink-soft">Psychiatrist in session</p>
          <h2 className="truncate font-display text-3xl font-semibold leading-tight tracking-[-0.04em]">
            {doc.name}
          </h2>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <span className="inset-well px-3 py-1.5 font-display text-lg font-semibold tabular-nums">
            {limit > 0 ? formatClock(remaining) : formatClock(elapsed)}
          </span>
          {left !== null && (
            <span className="chip tone-white py-1.5 text-xs">
              {left} {left === 1 ? "guess" : "guesses"} left
            </span>
          )}
        </div>
      </div>

      <div className="inset-well flex flex-1 flex-col items-center justify-center gap-3 px-4 py-5 text-center">
        {peeking ? (
          <>
            <p className="text-xs font-semibold text-ink-soft">Secret quirk (release to hide)</p>
            <p className="font-display text-2xl font-semibold leading-snug tracking-[-0.03em]">
              {s.card.text}
            </p>
          </>
        ) : (
          <>
            <p className="font-display text-2xl font-semibold tracking-[-0.03em]">
              Session in progress
            </p>
            <p className="max-w-sm text-sm text-ink/75">
              {doc.name}, ask anyone in the room any question. Spot the pattern! If a patient
              slips up, anyone yells <strong className="text-ink">&ldquo;Psychiatrist!&rdquo;</strong>{" "}
              and seats scramble.
            </p>
          </>
        )}

        <button
          type="button"
          onPointerDown={() => setPeeking(true)}
          onPointerUp={() => setPeeking(false)}
          onPointerLeave={() => setPeeking(false)}
          onPointerCancel={() => setPeeking(false)}
          onBlur={() => setPeeking(false)}
          onKeyDown={(e) => {
            if (e.key === " " || e.key === "Enter") setPeeking(true);
          }}
          onKeyUp={() => setPeeking(false)}
          className="keycap tone-white mt-1 h-11 select-none px-4 text-sm"
        >
          {peeking ? "Release to hide" : "Hold to peek at the quirk"}
        </button>
      </div>

      <div className="sticky bottom-3 z-[5] mt-auto flex flex-col gap-2">
        <button
          type="button"
          onClick={() => {
            play("success");
            s.guessedIt();
          }}
          className="btn tone-game min-h-14 w-full text-lg"
        >
          {doc.name} guessed it! (+2)
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => {
              s.wrongGuess();
              const after = usePsychiatrist.getState();
              play(after.phase === "verdict" ? "buzzer" : "tap");
            }}
            className="btn tone-white min-h-12 text-sm"
          >
            Wrong guess
          </button>
          <button
            type="button"
            onClick={() => {
              play("buzzer");
              s.giveUp();
            }}
            className="btn tone-white min-h-12 text-sm"
          >
            Give up
          </button>
        </div>
      </div>
    </div>
  );
}

export function VerdictScreen() {
  const s = usePsychiatrist();
  const play = useSound();
  const record = s.history.at(-1);
  if (!record) return null;

  const doc = s.players.find((p) => p.id === record.psychiatristId);
  const won = record.outcome === "guessed";
  const last = s.turn + 1 >= totalRounds(s);
  const nextDoc = s.players[(s.turn + 1) % Math.max(1, s.players.length)];

  const subtitle =
    record.outcome === "guessed"
      ? `Cracked it in ${formatClock(record.elapsedSec)} — +2 for ${doc?.name ?? "the Psychiatrist"}!`
      : record.outcome === "out-of-guesses"
        ? "Out of guesses! Every patient scores +1."
        : record.outcome === "time-up"
          ? "Time's up! Every patient scores +1."
          : "Stumped! Every patient scores +1.";

  return (
    <div className="flex min-h-[26rem] flex-col gap-4 text-center">
      <div className="flex flex-col items-center">
        <Star
          kind={doc ? playerKind(s.players, doc.id) : "dhoom"}
          glyph="clipboard"
          pose={won ? "cheer" : "rest"}
          small
        />
        <p className="mt-2 text-sm font-semibold text-ink-soft">{subtitle}</p>
        <h2 className="mt-0.5 break-words font-display text-[clamp(1.8rem,7.5vw,2.6rem)] font-semibold leading-tight tracking-[-0.04em]">
          {won ? `Diagnosis confirmed!` : `The patients win!`}
        </h2>
      </div>

      <PromptCard lead="The secret quirk was" text={record.quirk} snug />

      <ActionBar
        onMain={() => {
          play(last ? "fanfare" : "tap");
          s.nextTurn();
        }}
      >
        <span className="truncate">
          {last ? "See final scores" : `Next Psychiatrist — ${nextDoc?.name ?? "next"}`}
        </span>
      </ActionBar>
    </div>
  );
}
