"use client";

import { useEffect } from "react";

import { sfx } from "@/lib/sfx";
import { pointsFor } from "@/lib/spectrum/prompts";
import {
  callerScores,
  callingTeam,
  currentGiver,
  currentTeam,
  isSolo,
  soloGiver,
  SWAPS_PER_TURN,
  targetSide,
  totalTurns,
  useSpectrum,
} from "@/store/spectrumStore";
import { Star } from "../play/Cast";
import { playerKind, toneKind } from "../play/kinds";
import Dial from "./Dial";

function useSound() {
  const muted = useSpectrum((s) => s.muted);
  return (name: keyof typeof sfx) => {
    if (!muted) sfx[name]();
  };
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="font-medium text-ink-soft">{children}</p>;
}

// ------------------------------------------------------------------ handoff

export function Handoff() {
  const s = useSpectrum();
  const team = currentTeam(s);
  const giver = currentGiver(s);
  const solo = isSolo(s);
  const play = useSound();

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
        <Star kind={solo ? playerKind(s.players, soloGiver(s)?.id) : toneKind(team.tone)} glyph="dial" />
        <h2 className="mt-4 font-display text-[clamp(2rem,9vw,3rem)] font-semibold leading-none tracking-[-0.04em]">
          {solo ? giver : team.name}
        </h2>
        <p className="mt-3 max-w-xs text-lg text-ink/75">
          {solo ? (
            "You're giving the clue. Everyone else guesses together."
          ) : giver ? (
            <>
              <strong className="text-ink">{giver}</strong>, you&apos;re giving the clue.
            </>
          ) : (
            "Pick someone from your team to give the clue."
          )}
        </p>
        <p className="mt-2 max-w-xs text-sm text-ink/65">
          Take the phone and don&apos;t let anyone else see it. It will show
          you a secret spot.
        </p>
      </div>
      <button
        type="button"
        onClick={() => {
          sfx.unlock();
          play("tap");
          s.revealSecret();
        }}
        className="btn tone-game min-h-14 w-full text-lg"
      >
        Show me the target
      </button>
    </div>
  );
}

// ------------------------------------------------------------------ secret

export function Secret() {
  const s = useSpectrum();
  const play = useSound();
  const swapsLeft = SWAPS_PER_TURN - s.swapsUsed;
  if (!s.scale) return null;

  return (
    <div className="flex min-h-[28rem] flex-col gap-5">
      <Eyebrow>For your eyes only</Eyebrow>
      <div className="inset-well px-3 pb-4 pt-5">
        <Dial key={`${s.scale.left}-${s.target}`} left={s.scale.left} right={s.scale.right} target={s.target} />
      </div>
      <p className="text-center text-ink/75">
        The pink part is the secret spot. Think of{" "}
        <strong className="text-ink">one thing</strong> that belongs there,
        between <strong className="text-ink">{s.scale.left}</strong> and{" "}
        <strong className="text-ink">{s.scale.right}</strong>. Hide the screen,
        then say it out loud. No numbers, no pointing.
      </p>
      <div className="mt-auto flex flex-col gap-3">
        <button
          type="button"
          onClick={() => {
            play("tap");
            s.hideSecret();
          }}
          className="btn tone-game min-h-14 w-full text-lg"
        >
          Hide it and give your clue
        </button>
        <button
          type="button"
          disabled={swapsLeft <= 0}
          onClick={() => {
            play("tap");
            s.swapCard();
          }}
          className="btn tone-white"
        >
          {swapsLeft > 0 ? "Different card" : "No swaps left"}
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ guess

export function Guess() {
  const s = useSpectrum();
  const team = currentTeam(s);
  const giver = currentGiver(s);
  const solo = isSolo(s);
  const play = useSound();
  if (!s.scale) return null;

  const nudge = (d: number) => s.setNeedle(s.needle + d);

  return (
    <div className="flex min-h-[28rem] flex-col gap-5">
      <div>
        <Eyebrow>{solo ? "Everyone" : team.name}, turn the dial</Eyebrow>
        <p className="mt-1 text-sm text-ink/65">
          {solo ? "Talk it over and agree on one spot" : "Talk it over and pick a spot"}: drag the
          needle, or tap the arrows. {giver ?? "The clue-giver"} can&apos;t help.
        </p>
      </div>
      <div className="inset-well px-3 pb-4 pt-5">
        <Dial
          left={s.scale.left}
          right={s.scale.right}
          needle={s.needle}
          onChange={s.setNeedle}
          label={`Guess between ${s.scale.left} and ${s.scale.right}`}
        />
      </div>
      <div className="sticky bottom-3 z-[5] mt-auto grid grid-cols-[3.5rem_1fr_3.5rem] gap-2">
        <button type="button" onClick={() => nudge(-1)} className="btn tone-white min-h-14 px-0 text-lg" aria-label="Nudge left">
          ←
        </button>
        <button
          type="button"
          onClick={() => {
            play("ding");
            s.lockIn();
          }}
          className="btn tone-game min-h-14 text-lg"
        >
          Lock it in
        </button>
        <button type="button" onClick={() => nudge(1)} className="btn tone-white min-h-14 px-0 text-lg" aria-label="Nudge right">
          →
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ call

export function Call() {
  const s = useSpectrum();
  const caller = callingTeam(s);
  const play = useSound();
  if (!s.scale) return null;

  return (
    <div className="flex min-h-[28rem] flex-col gap-5">
      <div>
        <Eyebrow>{caller.name}, your call</Eyebrow>
        <p className="mt-1 text-sm text-ink/65">
          Is the secret spot to the left or the right of the needle? Guess
          right and you get 1 point.
        </p>
      </div>
      <div className="inset-well px-3 pb-4 pt-5">
        <Dial left={s.scale.left} right={s.scale.right} needle={s.needle} />
      </div>
      <div className="mt-auto grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => {
            play("tap");
            s.callSide("left");
          }}
          className={`btn tone-${caller.tone} min-h-16 text-lg`}
        >
          ← Left
        </button>
        <button
          type="button"
          onClick={() => {
            play("tap");
            s.callSide("right");
          }}
          className={`btn tone-${caller.tone} min-h-16 text-lg`}
        >
          Right →
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ reveal

const HEADLINE: Record<number, string> = {
  4: "Bullseye!",
  3: "So close!",
  2: "Not bad!",
  0: "Way off!",
};

export function Reveal() {
  const s = useSpectrum();
  const team = currentTeam(s);
  const caller = callingTeam(s);
  const scorer = isSolo(s) ? currentGiver(s) : team.name;
  const play = useSound();
  const points = pointsFor(s.target, s.needle);
  const callerPoint = callerScores(s.target, s.needle, s.call);
  const side = targetSide(s.target, s.needle);
  const isLastTurn = s.turn + 1 >= totalTurns(s);

  useEffect(() => {
    // Only when the target first appears.
    if (!s.muted) sfx[points === 4 ? "fanfare" : points > 0 ? "success" : "buzzer"]();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!s.scale) return null;

  return (
    <div className="flex min-h-[28rem] flex-col gap-5">
      <div className="flex flex-col items-center text-center">
        <h2 className="font-display text-4xl font-semibold tracking-[-0.04em]">{HEADLINE[points]}</h2>
        <p className={`tone-${isSolo(s) ? "pink" : team.tone} chip mt-3 px-4 py-1.5 text-base`}>
          +{points} for {scorer}
        </p>
        {s.call && (
          <p className="mt-2 text-sm text-ink/75">
            {caller.name} called {s.call}
            {callerPoint ? (
              <strong className="text-ink"> · +1</strong>
            ) : side === null ? (
              " · dead centre, no point"
            ) : (
              " · no point"
            )}
          </p>
        )}
      </div>
      <div className="inset-well px-3 pb-4 pt-5">
        <Dial left={s.scale.left} right={s.scale.right} target={s.target} needle={s.needle} />
      </div>
      <button
        type="button"
        onClick={() => {
          play("tap");
          if (isLastTurn) play("fanfare");
          s.nextTurn();
        }}
        className="btn tone-game mt-auto min-h-14 w-full text-lg"
      >
        {isLastTurn ? "See the winner" : "Next turn"}
      </button>
    </div>
  );
}
