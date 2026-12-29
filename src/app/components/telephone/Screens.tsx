"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

import { sfx } from "@/lib/sfx";
import { sketchBox, type Stroke } from "@/lib/sketch";
import { useGameTimer } from "@/lib/useGameTimer";
import { holder, MAX_GUESS, totalChains, useTelephone } from "@/store/telephoneStore";
import { Holder } from "../play/Cast";
import { playerKind } from "../play/kinds";
import { ActionBar } from "../play/PromptPieces";
import SketchView from "../play/SketchView";
import ChainSteps from "./ChainSteps";

// Only the drawing games need the canvas library, so it loads on demand.
const SketchPad = dynamic(() => import("../play/SketchPad"), {
  ssr: false,
  loading: () => <div className="sketch" />,
});

function useSound() {
  const muted = useTelephone((s) => s.muted);
  return (name: "tap" | "ding" | "success" | "buzzer" | "fanfare") => {
    if (!muted) sfx[name]();
  };
}

const screen = "flex min-h-[26rem] flex-col gap-4";

export function Handoff() {
  const s = useTelephone();
  const play = useSound();
  const player = holder(s);
  if (!player) return null;
  const job =
    s.phrase === null
      ? "You're starting this one. Nobody else should see what you choose."
      : s.steps.length % 2 === 0
        ? "You'll see some words. Draw them, and don't write any letters."
        : "You'll see a drawing. Write down what you think it is.";

  return (
    <div className={`${screen} items-center text-center`}>
      <Holder kind={playerKind(s.players, player.id)} />
      <div className="w-full">
        <p className="font-medium text-ink-soft">Pass it to</p>
        <h2 className="break-words font-display text-[clamp(2rem,9vw,3rem)] font-semibold leading-tight tracking-[-0.04em]">
          {player.name}
        </h2>
        <p className="mx-auto mt-2 max-w-xs text-balance text-ink/75">{job}</p>
      </div>
      <div className="mt-auto w-full">
        <ActionBar
          onMain={() => {
            play("tap");
            s.open();
          }}
        >
          <span className="truncate">I&apos;m {player.name}</span>
        </ActionBar>
      </div>
    </div>
  );
}

export function PickScreen() {
  const s = useTelephone();
  const play = useSound();
  const [own, setOwn] = useState("");
  const pick = (text: string) => {
    play("ding");
    s.pick(text);
  };

  return (
    <div className={screen}>
      <div className="text-center">
        <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.04em]">Pick one to start</h2>
        <p className="mt-1 text-sm text-ink/75">Keep it to yourself.</p>
      </div>
      <ul className="flex flex-col gap-2">
        {s.options.map((o) => (
          <li key={o}>
            <button
              type="button"
              onClick={() => pick(o)}
              className="inset-well min-h-16 w-full break-words px-5 py-3 text-center font-display text-xl font-semibold leading-tight tracking-[-0.03em]"
            >
              {o}
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        onClick={() => {
          play("tap");
          s.moreOptions();
        }}
        className="keycap tone-white mx-auto h-11 px-5 text-sm"
      >
        Show me others
      </button>
      <form
        className="mt-auto flex gap-2"
        onSubmit={(e) => {
          e.preventDefault();
          if (own.trim()) pick(own);
        }}
      >
        <input
          value={own}
          onChange={(e) => setOwn(e.target.value)}
          maxLength={80}
          enterKeyHint="go"
          aria-label="Or write your own"
          placeholder="Or write your own"
          className="field min-w-0 flex-1 bg-[var(--card)]"
        />
        <button type="submit" disabled={!own.trim()} className="btn tone-game shrink-0 px-5">
          Use it
        </button>
      </form>
    </div>
  );
}

/** What the last person wrote, and a canvas. */
export function DrawScreen() {
  const s = useTelephone();
  const play = useSound();
  const { ms, running } = useGameTimer({ endsAt: s.endsAt, remainingMs: (s.settings.seconds ?? 0) * 1000 });
  const up = running && ms === 0;
  // Reloading after time is up shouldn't buzz again.
  const [wasUp] = useState(up);
  const buzzed = useRef(wasUp);
  // The pad saves after a short gap; Done can come sooner than that.
  const latest = useRef<Stroke[] | null>(null);
  const [drawn, setDrawn] = useState<boolean | null>(null);
  const hasDrawing = drawn ?? sketchBox(s.sketch) !== null;
  const last = s.steps.at(-1);
  const words = last?.kind === "guess" ? last.text : (s.phrase ?? "");
  const seconds = Math.ceil(ms / 1000);

  useEffect(() => {
    if (!up || buzzed.current) return;
    buzzed.current = true;
    play("buzzer");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [up]);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 break-words font-display text-[clamp(1.05rem,4.6vw,1.6rem)] font-semibold leading-tight tracking-[-0.03em]">
          <span className="sr-only">Draw: </span>
          {words}
        </h2>
        {running && (
          <p
            role="timer"
            className={`shrink-0 whitespace-nowrap font-display font-semibold leading-none tabular-nums tracking-[-0.04em] ${
              up ? "text-lg" : "text-3xl"
            } ${seconds <= 10 ? "text-alert" : ""}`}
          >
            {up ? "Time's up!" : seconds}
          </p>
        )}
      </div>
      <SketchPad
        initial={s.sketch}
        paused={up}
        onChange={s.setSketch}
        onStrokes={(strokes) => {
          latest.current = strokes;
          setDrawn(sketchBox(strokes) !== null);
        }}
      />
      <button
        type="button"
        // An empty page is only allowed once time has run out.
        disabled={!up && !hasDrawing}
        onClick={() => {
          play("ding");
          if (latest.current) s.setSketch(latest.current);
          s.submitDrawing();
        }}
        className="btn tone-game min-h-14 w-full text-lg"
      >
        Done, hide it
      </button>
    </div>
  );
}

/** What the last person drew, and a box for words. */
export function GuessScreen() {
  const s = useTelephone();
  const play = useSound();
  const [text, setText] = useState("");
  const last = s.steps.at(-1);
  if (last?.kind !== "draw") return null;

  return (
    <form
      className={screen}
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        play("ding");
        s.submitGuess(text);
      }}
    >
      <h2 className="text-center font-display text-3xl font-semibold leading-tight tracking-[-0.04em]">What is this?</h2>
      <div className="telephone-look my-auto">
        <SketchView sketch={last.sketch} label="What the last person drew" />
      </div>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxLength={MAX_GUESS}
        enterKeyHint="done"
        autoComplete="off"
        aria-label="Your guess"
        placeholder="It looks like…"
        className="field bg-[var(--card)]"
      />
      <button type="submit" disabled={!text.trim()} className="btn tone-game min-h-14 w-full text-lg">
        Done, hide it
      </button>
    </form>
  );
}

export function RevealScreen() {
  const s = useTelephone();
  const play = useSound();
  const bottom = useRef<HTMLDivElement>(null);
  const upcoming = s.steps[s.shown];
  const nameOf = (id?: string) => s.players.find((p) => p.id === id)?.name ?? "Someone";
  const starter = s.players[s.history.length % s.players.length];
  const last = s.history.length + 1 >= totalChains(s);
  const final = s.steps.at(-1);

  useEffect(() => {
    if (s.shown > 0) bottom.current?.scrollIntoView?.({ behavior: "smooth", block: "end" });
  }, [s.shown]);

  return (
    <div className={screen}>
      <h2 className="text-center font-display text-3xl font-semibold leading-tight tracking-[-0.04em]">
        {upcoming ? "Gather round" : "Did it survive?"}
      </h2>
      <ChainSteps
        chain={{ starterId: starter?.id ?? "", phrase: s.phrase ?? "", steps: s.steps.slice(0, s.shown), survived: null }}
        players={s.players}
      />
      {!upcoming && (
        <div className="grid grid-cols-2 gap-2">
          {[
            { value: true, label: "Yes, close enough" },
            { value: false, label: "Not even close" },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              aria-pressed={s.survived === o.value}
              onClick={() => {
                play(o.value ? "success" : "buzzer");
                s.judge(o.value);
              }}
              className="keycap tone-white min-h-12 px-2 text-sm"
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
      <ActionBar
        mainDisabled={!upcoming && s.survived === null}
        onMain={() => {
          if (upcoming) {
            play(s.shown === s.steps.length - 1 ? "ding" : "tap");
            s.showMore();
          } else {
            play(last ? "fanfare" : "tap");
            s.next();
          }
        }}
      >
        <span className="truncate">
          {upcoming
            ? `What did ${nameOf(upcoming.playerId)} ${upcoming.kind === "draw" ? "draw" : "guess"}?`
            : last
              ? "See the gallery"
              : "Start the next one"}
        </span>
      </ActionBar>
      <div ref={bottom} />
      {!upcoming && final?.kind === "guess" && (
        <p className="sr-only" role="status">
          It started as {s.phrase} and ended as {final.text}.
        </p>
      )}
    </div>
  );
}
