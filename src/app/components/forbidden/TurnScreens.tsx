"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, m } from "framer-motion";

import { fitWordClass } from "@/lib/fitText";
import { categoryMeta } from "@/lib/forbidden/cards";
import { sfx } from "@/lib/sfx";
import { useGameTimer } from "@/lib/useGameTimer";
import {
  buzzCount,
  currentDescriber,
  currentTeam,
  gotCount,
  passesLeft,
  scoreOf,
  totalTurns,
  useForbidden,
  watchingTeam,
  type Verdict,
} from "@/store/forbiddenStore";
import { Star } from "../play/Cast";
import { toneKind } from "../play/kinds";

function useSound() {
  const muted = useForbidden((s) => s.muted);
  return (name: keyof typeof sfx) => {
    if (!muted) sfx[name]();
  };
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="font-medium text-ink-soft">{children}</p>;
}

const signed = (n: number) => (n < 0 ? `−${-n}` : `+${n}`);

// ------------------------------------------------------------------ handoff

export function Handoff() {
  const s = useForbidden();
  const team = currentTeam(s);
  const watchers = watchingTeam(s);
  const describer = currentDescriber(s);
  const play = useSound();
  const passes = s.settings.passes;

  return (
    <div className="flex min-h-[26rem] flex-col items-center justify-between gap-6 text-center">
      <div className="flex flex-col items-center">
        <Eyebrow>
          Turn {s.turn + 1} of {totalTurns(s)}
        </Eyebrow>
        {s.notice && (
          <p className="inset-well mt-3 px-3 py-2 text-left text-sm font-semibold">
            {s.notice}{" "}
            <button type="button" onClick={s.dismissNotice} className="underline">
              OK
            </button>
          </p>
        )}
        <Star kind={toneKind(team.tone)} glyph="nosay" />
        <h2 className="mt-4 font-display text-[clamp(2rem,9vw,3rem)] font-semibold leading-none tracking-[-0.04em]">
          {team.name}
        </h2>
        <p className="mt-3 max-w-xs text-lg text-ink/75">
          {describer ? (
            <>
              <strong className="text-ink">{describer}</strong>, you&apos;re describing.
            </>
          ) : (
            "Pick someone from your team to describe."
          )}
        </p>
        <p className="mt-2 max-w-xs text-sm text-ink/65">
          Hold the phone so your team can&apos;t see it. One player from{" "}
          <strong className="text-ink">{watchers.name}</strong> sits next to you
          and watches. If you say a pink word, they tap Buzz.
        </p>
        <p className="mt-3 text-xs font-semibold text-ink/65">
          {s.settings.roundSeconds}s ·{" "}
          {passes === null ? "unlimited passes" : passes === 0 ? "no passes" : `${passes} passes`}
          {s.settings.buzzPenalty ? " · buzz = −1" : ""}
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          sfx.unlock();
          play("tap");
          s.startTurn();
        }}
        className="btn tone-game min-h-14 w-full text-lg"
      >
        Start the clock
      </button>
    </div>
  );
}

// ------------------------------------------------------------------ describing

export function Describing() {
  const s = useForbidden();
  const describer = currentDescriber(s);
  const team = currentTeam(s);
  const play = useSound();
  const { ms, running } = useGameTimer(s.timer);
  const lastTick = useRef<number | null>(null);

  const total = s.settings.roundSeconds * 1000;
  const seconds = Math.ceil(ms / 1000);
  const urgent = seconds <= 10;
  const left = passesLeft(s);
  const meta = s.current ? categoryMeta(s.current.categoryId) : null;

  useEffect(() => {
    if (!running) return;
    if (ms <= 0) {
      play("buzzer");
      s.endTurn();
      return;
    }
    if (seconds <= 5 && lastTick.current !== seconds) {
      lastTick.current = seconds;
      play("tick");
    }
  }, [ms, seconds, running, play, s]);

  const mm = Math.floor(seconds / 60);
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="flex min-h-[28rem] flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <Eyebrow>{describer ? `${describer} describing` : `${team.name} describing`}</Eyebrow>
        <span className="chip tone-white px-3 py-1 text-sm">
          ✓ {gotCount(s.turnCards)}
          {buzzCount(s.turnCards) > 0 && ` · ✗ ${buzzCount(s.turnCards)}`}
        </span>
      </div>

      {/* Clock */}
      <div className={`flex items-center gap-3 ${urgent && running ? "animate-wobble" : ""}`}>
        <div
          role="timer"
          className={`inline-flex items-baseline font-display text-4xl font-semibold tabular-nums leading-none tracking-[0.06em] ${urgent ? "text-alert" : ""}`}
        >
          <span>{mm}</span>
          <span className="mx-1">:</span>
          <span>{ss}</span>
        </div>
        <div className="h-3 flex-1 overflow-hidden rounded-full bg-ink/10">
          <div className="h-full rounded-full bg-[var(--tone-solid)]" style={{ width: `${(ms / total) * 100}%` }} />
        </div>
      </div>

      {/* The card */}
      <div className="inset-well relative overflow-hidden px-4 pb-5 pt-10 text-center">
        {running && s.current ? (
          <AnimatePresence mode="popLayout" initial={false}>
            <m.div
              key={`${s.turnCards.length}-${s.current.word}`}
              initial={{ opacity: 0, y: 18, rotate: -3, scale: 0.92 }}
              animate={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, y: -18, scale: 0.92 }}
              transition={{ type: "spring", stiffness: 380, damping: 24 }}
            >
              {meta && <span className="chip absolute left-3 top-3 text-xs">{meta.label}</span>}
              <p
                className={`break-words font-display ${fitWordClass(s.current.word)} font-semibold leading-tight tracking-[-0.04em] [overflow-wrap:anywhere]`}
              >
                {s.current.word}
              </p>
              <p className="mt-3 text-sm font-semibold text-ink/65">Don&apos;t say</p>
              <ul className="mx-auto mt-2 flex max-w-xs flex-col gap-1">
                {s.current.banned.map((b) => (
                  <li
                    key={b}
                    className="rounded-full bg-[#e2457e] px-3 py-0.5 font-display text-base font-semibold text-white"
                  >
                    {b}
                  </li>
                ))}
              </ul>
            </m.div>
          </AnimatePresence>
        ) : (
          <div className="grid min-h-[14rem] place-items-center">
            <div>
              <p className="font-display text-3xl font-semibold text-ink/65">Paused</p>
              <p className="mt-1 text-sm text-ink/65">The card is hidden until you resume.</p>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        <div className="grid grid-cols-[2fr_1fr] gap-3">
          <button
            type="button"
            disabled={!running}
            onClick={() => {
              play("success");
              s.gotIt();
            }}
            className="btn tone-green min-h-16 text-xl"
          >
            Got it!
          </button>
          <button
            type="button"
            disabled={!running}
            onClick={() => {
              play("buzzer");
              s.buzz();
            }}
            className="btn tone-red min-h-16 text-xl"
          >
            Buzz!
          </button>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={!running || left === 0}
            onClick={() => {
              play("tap");
              s.pass();
            }}
            className="btn tone-white"
          >
            Pass{left === null ? "" : ` · ${left} left`}
          </button>
          <button type="button" onClick={running ? s.pauseClock : s.resumeClock} className="btn tone-white">
            {running ? "Pause" : "Resume"}
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            play("tap");
            s.endTurn();
          }}
          className="inline-flex min-h-11 items-center justify-center self-center text-sm font-bold text-ink/65 underline underline-offset-4"
        >
          Finish this turn early
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ result

const VERDICT: Record<Verdict, { mark: string; label: string; tone: string }> = {
  got: { mark: "✓", label: "", tone: "tone-green" },
  buzzed: { mark: "✗", label: "Buzzed", tone: "tone-red" },
  passed: { mark: "–", label: "Passed", tone: "tone-white" },
  timeout: { mark: "–", label: "Time's up", tone: "tone-white" },
};

export function Result() {
  const s = useForbidden();
  const team = currentTeam(s);
  const describer = currentDescriber(s);
  const play = useSound();
  const score = scoreOf(s.turnCards, s.settings);
  const got = gotCount(s.turnCards);
  const isLastTurn = s.turn + 1 >= totalTurns(s);

  useEffect(() => {
    // Only when the results first appear.
    if (!s.muted) sfx[score > 0 ? "success" : "tick"]();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex min-h-[26rem] flex-col gap-5 text-center">
      <div className="flex flex-col items-center">
        <Star kind={toneKind(team.tone)} pose={score > 0 ? "cheer" : "rest"} small />
        <h2 className="mt-3 font-display text-4xl font-semibold tracking-[-0.04em]">
          {got === 0 ? "Not this time" : got === 1 ? "1 word!" : `${got} words!`}
        </h2>
        <p className="mt-1 text-ink/65">
          {describer ? `${describer} · ` : ""}
          {team.name}
        </p>
        <p className={`tone-${team.tone} chip mt-3 px-4 py-1.5 text-base`}>
          {signed(score)} for {team.name}
        </p>
      </div>

      {s.turnCards.length > 0 ? (
        <div className="text-left">
          <p className="mb-2 text-center text-sm text-ink/65">
            Tap a card to fix it: got it, buzzed, or passed.
          </p>
          <ul className="flex flex-col gap-2">
            {s.turnCards.map((c, i) => {
              const v = VERDICT[c.verdict];
              return (
                <li key={`${c.word}-${i}`}>
                  <button
                    type="button"
                    onClick={() => {
                      play("tap");
                      s.cycleVerdict(i);
                    }}
                    className={`brick brick-flat brick-press flex w-full items-center gap-3 px-3 py-2.5 text-left ${v.tone}`}
                  >
                    <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-ink/10 text-sm font-semibold">
                      {v.mark}
                    </span>
                    <span className="min-w-0 flex-1 truncate font-display text-lg font-semibold">{c.word}</span>
                    {v.label && <span className="shrink-0 text-xs font-bold text-ink/65">{v.label}</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : (
        <p className="text-ink/65">No cards this turn.</p>
      )}

      <div className="mt-auto">
        <button
          type="button"
          onClick={() => {
            play("tap");
            if (isLastTurn) play("fanfare");
            s.nextTurn();
          }}
          className="btn tone-game min-h-14 w-full text-lg"
        >
          {isLastTurn ? "See the winner" : "Next turn"}
        </button>
      </div>
    </div>
  );
}
