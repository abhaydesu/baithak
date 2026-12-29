"use client";

import { useEffect, useRef, useState } from "react";

import { shortNames } from "@/lib/joinNames";
import { sidesOf } from "@/lib/rather/prompts";
import { sfx } from "@/lib/sfx";
import { useGameTimer } from "@/lib/useGameTimer";
import { convertsTo, isLastCard, payers, secondOf, SPEECH_MS, useRather } from "@/store/ratherStore";
import { Star, Winners } from "../play/Cast";
import { CountIn, useCountIn } from "../play/CountIn";
import { playerKind } from "../play/kinds";
import { ActionBar, Notice } from "../play/PromptPieces";
import { SideGrid, TwoChoices } from "./Choices";

function useSound() {
  const muted = useRather((s) => s.muted);
  return (name: "tap" | "ding" | "success" | "buzzer" | "fanfare") => {
    if (!muted) sfx[name]();
  };
}

const screen = "flex min-h-[26rem] flex-col gap-4";

export function CardScreen() {
  const s = useRather();
  const play = useSound();
  const justCards = s.settings.mode === "cards";

  return (
    <div className={screen}>
      <Notice>{s.notice}</Notice>
      <h2 className="text-center font-display text-2xl font-semibold tracking-[-0.04em]">Would you rather…</h2>
      <TwoChoices text={s.card?.text ?? ""} />
      <ActionBar
        side="Skip"
        onSide={() => {
          play("tap");
          s.skip();
        }}
        onMain={() => {
          play("tap");
          if (justCards) s.next();
          else s.begin();
        }}
      >
        {justCards ? (isLastCard(s) ? "Finish" : "Next card") : "We've decided"}
      </ActionBar>
    </div>
  );
}

/** 3, 2, 1, and everyone shows their side. Then tap them across. */
export function SidesScreen() {
  const s = useRather();
  const play = useSound();
  // Coming back to fix a tap doesn't need another countdown.
  const count = useCountIn(s.first.length === 0, s.muted);
  const pink = s.first.length;

  return (
    <div className={screen}>
      <TwoChoices text={s.card?.text ?? ""} small />
      {count > 0 ? (
        <>
          <p className="text-center text-sm text-ink/75">
            Get ready: one hand up for pink, two for blue.
          </p>
          <CountIn count={count} />
        </>
      ) : (
        <>
          <div className="text-center">
            <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.04em]">Hands up!</h2>
            <p className="text-balance text-sm text-ink/75">
              One hand for pink, two for blue. Tap everyone who&apos;s pink.
            </p>
          </div>
          <SideGrid
            players={s.players}
            onPink={(id) => s.first.includes(id)}
            onTap={(id) => {
              play("tap");
              s.toggleSide(id);
            }}
          />
          <ActionBar
            onMain={() => {
              play("tap");
              s.lockSides();
            }}
          >
            {pink} pink, {s.players.length - pink} blue
          </ActionBar>
        </>
      )}
    </div>
  );
}

export function SpeakScreen() {
  const s = useRather();
  const play = useSound();
  const { ms, running } = useGameTimer({ endsAt: s.endsAt, remainingMs: SPEECH_MS });
  const done = running && ms === 0;
  // Reloading after time is up shouldn't buzz again.
  const [wasDone] = useState(done);
  const buzzed = useRef(wasDone);
  const id = s.speakers?.[s.speech];
  const player = s.players.find((p) => p.id === id);
  const nextUp = s.players.find((p) => p.id === s.speakers?.[1]);

  useEffect(() => {
    if (!done || buzzed.current) return;
    buzzed.current = true;
    play("buzzer");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done]);

  if (!player) return null;
  const seconds = Math.ceil(ms / 1000);

  return (
    <div className={screen}>
      <TwoChoices text={s.card?.text ?? ""} small only={s.speech} />
      <div className="my-auto flex flex-col items-center text-center">
        <Star kind={playerKind(s.players, player.id)} pose={running && !done ? "cheer" : "rest"} small />
        <h2 className="mt-2 max-w-full break-words font-display text-[clamp(1.7rem,7vw,2.4rem)] font-semibold leading-tight tracking-[-0.04em]">
          {done ? "Time's up!" : `${player.name}, convince them`}
        </h2>
        {running ? (
          <p role="timer" className="font-display text-7xl font-semibold tabular-nums tracking-[-0.05em]">
            {seconds}
          </p>
        ) : (
          <p className="mt-1 max-w-xs text-balance text-ink/75">
            You have 30 seconds to argue for {s.speech === 0 ? "pink" : "blue"}. Nobody interrupts.
          </p>
        )}
      </div>
      <ActionBar
        onMain={() => {
          play("tap");
          if (running) s.endSpeech();
          else s.startSpeech();
        }}
      >
        <span className="truncate">
          {!running ? "Start talking" : s.speech === 0 ? `Now ${nextUp?.name ?? "the other side"}` : "Who changed their mind?"}
        </span>
      </ActionBar>
    </div>
  );
}

export function SwitchScreen() {
  const s = useRather();
  const play = useSound();
  const n = s.switched.length;
  const names = (s.speakers ?? []).map((id) => s.players.find((p) => p.id === id)?.name ?? "");

  return (
    <div className={screen}>
      <TwoChoices text={s.card?.text ?? ""} small />
      <div className="text-center">
        <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.04em]">Who moved?</h2>
        <p className="text-balance text-sm text-ink/75">
          Tap whoever changed sides. {names[0]} and {names[1]} can&apos;t.
        </p>
      </div>
      <SideGrid
        players={s.players}
        locked={s.speakers ?? []}
        onPink={(id) => s.first.includes(id) !== s.switched.includes(id)}
        onTap={(id) => {
          play("tap");
          s.toggleSwitched(id);
        }}
      />
      <ActionBar
        onMain={() => {
          play("tap");
          s.showResult();
        }}
      >
        {n === 0 ? "Nobody moved" : `${n} changed ${n === 1 ? "side" : "sides"}`}
      </ActionBar>
    </div>
  );
}

export function ResultScreen() {
  const s = useRather();
  const play = useSound();
  const last = isLastCard(s);
  const nameOf = (id: string) => s.players.find((p) => p.id === id)?.name ?? "";
  const { speakers } = s;
  const pay = payers(s.players, s);
  const all = pay.length === s.players.length;
  const agreed = pay.length === 0;
  const [a, b] = sidesOf(s.card?.text ?? "");
  const won = [convertsTo(s, 0), convertsTo(s, 1)];

  const stars = speakers ? speakers.filter((_, i) => won[i] > 0 && won[i] >= won[1 - i]) : agreed || all ? [] : pay;
  const [title, line] = speakers
    ? won[0] + won[1] === 0
      ? ["Nobody budged", "No points. Louder next time."]
      : won[0] === won[1]
        ? ["Honours even", `${nameOf(speakers[0])} and ${nameOf(speakers[1])} changed ${won[0]} each.`]
        : [
            `${nameOf(stars[0])} wins it`,
            `${Math.max(...won)} ${Math.max(...won) === 1 ? "mind" : "minds"} changed${Math.min(...won) ? `, ${Math.min(...won)} the other way` : ""}.`,
          ]
    : agreed
      ? ["You all agree?!", `Everyone would rather ${s.first.length ? a : b}. Nobody sips.`]
      : all
        ? ["Dead even", "So everyone takes a sip."]
        : [shortNames(pay.map(nameOf)), `${pay.length === 1 ? "is on their own. Take a sip" : "are outnumbered. Take a sip each"}, and explain yourself.`];

  useEffect(() => {
    // Only when the result first appears.
    play(agreed ? "tap" : "success");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className={`${screen} text-center`}>
      <div className="my-auto">
        {stars.length ? (
          <Winners kinds={stars.map((id) => playerKind(s.players, id))} />
        ) : (
          <Star kind="chhotu" pose={agreed ? "cheer" : "rest"} small />
        )}
        <h2 className="mt-3 break-words font-display text-[clamp(1.9rem,8vw,2.8rem)] font-semibold leading-tight tracking-[-0.04em]">
          {title}
        </h2>
        <p className="mx-auto mt-1 max-w-md text-balance text-ink/75">{line}</p>
      </div>
      <div className="grid grid-cols-2 gap-2">
        {[
          { tone: "pink", text: a, ids: s.first },
          { tone: "blue", text: b, ids: secondOf(s.players, s) },
        ].map((side) => (
          <div key={side.tone} className={`rather-side tone-${side.tone} min-w-0 px-3 py-3`}>
            <p className="font-display text-3xl font-semibold leading-none tabular-nums">{side.ids.length}</p>
            <p className="mt-1 line-clamp-3 break-words text-sm font-semibold leading-snug">{side.text}</p>
          </div>
        ))}
      </div>
      <ActionBar
        side="Fix"
        onSide={() => {
          play("tap");
          s.redo();
        }}
        onMain={() => {
          play(last ? "fanfare" : "tap");
          s.next();
        }}
      >
        {last ? "See how it went" : "Next card"}
      </ActionBar>
    </div>
  );
}
