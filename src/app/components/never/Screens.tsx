"use client";

import { useEffect } from "react";
import { AnimatePresence, m } from "framer-motion";

import { fitPromptClass } from "@/lib/fitText";
import { joinNames } from "@/lib/joinNames";
import { sfx } from "@/lib/sfx";
import { doneCount, fingersLeft, outOfFingers, useNever } from "@/store/neverStore";
import { Face, Star } from "../play/Cast";
import { playerKind, seatKind } from "../play/kinds";

export function CardScreen() {
  const s = useNever();
  const { mode } = s.settings;
  const justCards = mode === "cards";
  const text = s.card?.text ?? "";
  // Past eight names, three narrow columns beat a grid that runs off the screen.
  const crowded = s.players.length > 8;
  const everyone = s.picked.length === s.players.length;

  const play = (name: "tap" | "ding") => {
    if (!s.muted) sfx[name]();
  };

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      {s.notice && (
        <p role="status" className="inset-well px-3 py-2 text-sm font-semibold">
          {s.notice}
        </p>
      )}
      <div
        className={`inset-well relative flex flex-col items-center justify-center overflow-hidden px-4 py-4 text-center ${
          justCards ? "min-h-64 flex-1" : "min-h-[clamp(9.5rem,25svh,14rem)] shrink-0"
        }`}
      >
        <p className="font-medium text-ink-soft">Never have I ever…</p>
        <AnimatePresence mode="popLayout" initial={false}>
          <m.h2
            key={text}
            initial={{ opacity: 0, y: 14, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ type: "spring", stiffness: 380, damping: 26 }}
            className={`mt-2 max-w-full text-balance break-words font-display ${fitPromptClass(text)} font-semibold leading-tight tracking-[-0.04em]`}
          >
            {text}
          </m.h2>
        </AnimatePresence>
      </div>

      {justCards ? (
        <p className="text-center text-sm text-ink/65">Done it? Own up, and tell the story.</p>
      ) : (
        <>
          <p className="text-center text-sm text-ink/65">Tap everyone who has done it.</p>
          <ul className={`grid gap-2 ${crowded ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3"}`}>
            {s.players.map((p, i) => {
              const picked = s.picked.includes(p.id);
              const left = fingersLeft(s, p.id);
              return (
                <li key={p.id} className="min-w-0">
                  <button
                    type="button"
                    aria-pressed={picked}
                    aria-label={mode === "fingers" ? `${p.name}, ${left} ${left === 1 ? "finger" : "fingers"} left` : p.name}
                    onClick={() => {
                      play("tap");
                      s.togglePicked(p.id);
                    }}
                    className={`keycap tone-white h-12 w-full ${crowded ? "gap-1 px-2.5 text-xs sm:text-sm" : "gap-2 px-2 text-sm"}`}
                  >
                    <Face kind={seatKind(i)} className={`play-face-sm ${crowded ? "max-sm:hidden" : ""}`} />
                    <span className="min-w-0 flex-1 truncate text-left">{p.name}</span>
                    {mode === "fingers" && (
                      <span className="shrink-0 pr-1 font-display font-semibold tabular-nums opacity-75">{left}</span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <div className="sticky bottom-3 z-[5] mt-auto flex gap-2">
        <button
          type="button"
          onClick={() => {
            play("tap");
            s.skip();
          }}
          className="btn tone-white min-h-14 shrink-0 px-5"
        >
          Skip
        </button>
        <button
          type="button"
          onClick={() => {
            play(justCards ? "tap" : "ding");
            if (justCards) s.next();
            else s.showResult();
          }}
          className="btn tone-game min-h-14 min-w-0 flex-1 text-lg"
        >
          {justCards
            ? "Next card"
            : s.picked.length === 0
              ? "Nobody has"
              : everyone
                ? "All of us!"
                : s.picked.length === 1
                  ? "Just the one"
                  : `${s.picked.length} of us`}
        </button>
      </div>
    </div>
  );
}

export function ResultScreen() {
  const s = useNever();
  const { mode, fingers } = s.settings;
  const guilty = s.players.filter((p) => s.picked.includes(p.id));
  const teller = s.players.find((p) => p.id === s.tellerId);
  const out = outOfFingers(s);
  const everyone = guilty.length === s.players.length;

  useEffect(() => {
    // Only when the result first appears.
    if (!s.muted) sfx[out.length ? "buzzer" : guilty.length ? "success" : "tap"]();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex min-h-[26rem] flex-col gap-4 text-center">
      <div>
        <h2 className="font-display text-[clamp(1.9rem,8vw,2.8rem)] font-semibold leading-tight tracking-[-0.04em]">
          {guilty.length === 0
            ? "Nobody? Really?"
            : everyone
              ? "Every single one of you!"
              : guilty.length === 1
                ? `Only ${guilty[0].name}!`
                : `${guilty.length} of you have`}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-balance text-ink/75">“{s.card?.text}”</p>
      </div>

      {teller ? (
        <div className="inset-well flex items-center gap-4 p-4 text-left">
          <Face kind={playerKind(s.players, teller.id)} className="play-face-lg" />
          <div className="min-w-0">
            <p className="font-medium text-ink-soft">Story time</p>
            <p className="truncate font-display text-2xl font-semibold tracking-[-0.04em]">{teller.name}</p>
            <p className="text-sm text-ink/65">Tell everyone what happened.</p>
          </div>
        </div>
      ) : (
        <div className="play-filler">
          <Star kind="rangu" glyph="fingers" pose="rest" small />
        </div>
      )}

      {guilty.length > 0 && (
        <section>
          <h3 className="mb-2 text-sm text-ink/65">
            {mode === "sips"
              ? guilty.length === 1 ? "Take a sip" : "A sip each"
              : guilty.length === 1 ? "One finger down" : "One finger down each"}
          </h3>
          <ul className="flex flex-wrap justify-center gap-2">
            {guilty.map((p) => {
              const left = fingersLeft(s, p.id);
              return (
                <li key={p.id} className="chip tone-white max-w-full gap-2 py-1 pl-1.5 pr-3">
                  <Face kind={playerKind(s.players, p.id)} className="play-face-sm" />
                  <span className="min-w-0 truncate">{p.name}</span>
                  <span className="shrink-0 font-display font-semibold tabular-nums">
                    {mode === "sips" ? `${doneCount(s, p.id)} so far` : `${left} left`}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {out.length > 0 && (
        <p role="status" className="font-bold">
          {joinNames(out.map((p) => p.name))} {out.length === 1 ? "is" : "are"} out of fingers. All {fingers} gone!
        </p>
      )}

      <div className="sticky bottom-3 z-[5] mt-auto flex gap-2">
        <button
          type="button"
          onClick={() => {
            if (!s.muted) sfx.tap();
            s.backToCard();
          }}
          className="btn tone-white min-h-14 shrink-0 px-5"
        >
          Fix
        </button>
        <button
          type="button"
          onClick={() => {
            if (!s.muted) sfx[out.length ? "fanfare" : "tap"]();
            s.next();
          }}
          className="btn tone-game min-h-14 min-w-0 flex-1 text-lg"
        >
          {out.length ? "See how it ended" : "Next card"}
        </button>
      </div>
    </div>
  );
}
