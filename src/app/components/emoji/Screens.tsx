"use client";

import { useEffect, useRef, useState } from "react";
import { m } from "framer-motion";

import { fitPromptClass } from "@/lib/fitText";
import { firstLetters, movieOf, wordsIn } from "@/lib/emoji/movies";
import { sfx } from "@/lib/sfx";
import { useGameTimer } from "@/lib/useGameTimer";
import { isLastMovie, MAX_HINTS, pointsFor, useEmoji } from "@/store/emojiStore";
import { ActionBar, Notice, PlayerGrid } from "../play/PromptPieces";

function useSound() {
  const muted = useEmoji((s) => s.muted);
  return (name: "tap" | "ding" | "success" | "buzzer" | "fanfare") => {
    if (!muted) sfx[name]();
  };
}

const points = (n: number) => `${n} ${n === 1 ? "point" : "points"}`;

export function GuessScreen() {
  const s = useEmoji();
  const play = useSound();
  const { ms, running } = useGameTimer({ endsAt: s.endsAt, remainingMs: (s.settings.seconds ?? 0) * 1000 });
  const up = running && ms === 0;
  // Reloading after time is up shouldn't buzz again.
  const [wasUp] = useState(up);
  const buzzed = useRef(wasUp);
  const movie = movieOf(s.title ?? "");

  useEffect(() => {
    if (!up || buzzed.current) return;
    buzzed.current = true;
    play("buzzer");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [up]);

  if (!movie) return null;
  const words = wordsIn(movie.title);

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <Notice>{s.notice}</Notice>
      <div className="flex items-center justify-between gap-3">
        <p className="font-semibold">
          {words} {words === 1 ? "word" : "words"}
          {s.settings.scores && <span className="font-normal text-ink/75"> · worth {points(pointsFor(s.hints))}</span>}
        </p>
        {running && (
          <p
            role="timer"
            className={`shrink-0 whitespace-nowrap font-display font-semibold leading-none tabular-nums tracking-[-0.04em] ${up ? "text-xl" : "text-3xl"}`}
          >
            {up ? "Time's up!" : Math.ceil(ms / 1000)}
          </p>
        )}
      </div>

      <div className="inset-well flex min-h-56 flex-1 flex-col items-center justify-center gap-4 px-4 py-5 text-center">
        <m.p
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", stiffness: 320, damping: 20 }}
          className="emoji-line"
        >
          {movie.emoji}
        </m.p>
        {s.hints > 0 && <p className="text-balance text-ink/75">{movie.hint}</p>}
        {s.hints > 1 && (
          <p className="max-w-full text-balance break-words font-display text-xl font-semibold tracking-[0.12em]">
            {firstLetters(movie.title)}
          </p>
        )}
      </div>

      <ActionBar
        side={s.hints < MAX_HINTS ? (s.hints === 0 ? "Hint" : "Letters") : undefined}
        onSide={() => {
          play("tap");
          s.hint();
        }}
        onMain={() => {
          play("ding");
          s.showAnswer();
        }}
      >
        Show answer
      </ActionBar>
    </div>
  );
}

export function AnswerScreen() {
  const s = useEmoji();
  const play = useSound();
  const movie = movieOf(s.title ?? "");
  const last = isLastMovie(s);
  const { scores } = s.settings;
  if (!movie) return null;

  return (
    <div className="flex min-h-[26rem] flex-col gap-4 text-center">
      <div className={`flex flex-col items-center justify-center ${scores ? "" : "flex-1"}`}>
        <p className="emoji-line emoji-line-sm">{movie.emoji}</p>
        <h2
          className={`mt-3 max-w-full text-balance break-words font-display ${fitPromptClass(movie.title)} font-semibold leading-tight tracking-[-0.04em]`}
        >
          {movie.title}
        </h2>
        <p className="mt-1 text-balance text-sm text-ink/75">{movie.hint}</p>
      </div>

      {scores && (
        <>
          <p className="mt-auto font-semibold">First to say it gets {points(pointsFor(s.hints))}</p>
          <PlayerGrid
            players={s.players}
            picked={s.winnerId ? [s.winnerId] : []}
            onPick={(id) => {
              play(s.winnerId === id ? "tap" : "success");
              s.pickWinner(id);
            }}
          />
        </>
      )}

      <ActionBar
        onMain={() => {
          play(last ? "fanfare" : "tap");
          s.next();
        }}
      >
        {last ? (scores ? "See the scores" : "Finish") : scores && !s.winnerId ? "Nobody got it" : "Next movie"}
      </ActionBar>
    </div>
  );
}
