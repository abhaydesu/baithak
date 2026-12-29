"use client";

import { useEffect, useState } from "react";
import { m } from "framer-motion";

import { sfx } from "@/lib/sfx";
import { asked, isOut, totalTurns, useParanoia } from "@/store/paranoiaStore";
import { Holder, Star } from "../play/Cast";
import { playerKind } from "../play/kinds";
import { ActionBar, Notice, PlayerGrid, PromptCard } from "../play/PromptPieces";

function useSound() {
  const muted = useParanoia((s) => s.muted);
  return (name: "tap" | "ding" | "success" | "buzzer" | "fanfare" | "tick") => {
    if (!muted) sfx[name]();
  };
}

const bigName = "break-words font-display text-[clamp(2rem,9vw,3rem)] font-semibold leading-tight tracking-[-0.04em]";

export function Handoff() {
  const s = useParanoia();
  const play = useSound();
  const player = asked(s);
  if (!player) return null;

  return (
    <div className="flex min-h-[26rem] flex-col items-center gap-5 text-center">
      <Holder kind={playerKind(s.players, player.id)} />
      <div className="w-full">
        <p className="font-medium text-ink-soft">Pass the phone to</p>
        <h2 className={bigName}>{player.name}</h2>
        <p className="mx-auto mt-2 max-w-xs text-ink/75">
          There&apos;s a question on the next screen that only you should see.
        </p>
      </div>
      <div className="mt-auto w-full">
        <ActionBar
          onMain={() => {
            play("tap");
            s.showQuestion();
          }}
        >
          Show me the question
        </ActionBar>
      </div>
    </div>
  );
}

export function QuestionScreen() {
  const s = useParanoia();
  const play = useSound();
  const [choice, setChoice] = useState<string | null>(null);
  const player = asked(s);
  const name = s.players.find((p) => p.id === choice)?.name;

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <Notice>{s.notice}</Notice>
      <PromptCard lead="For your eyes only" text={s.card?.text ?? ""} snug />
      <p className="text-center text-sm text-ink/75">
        Say <strong className="text-ink">just the name</strong> out loud, then tap it here. Don&apos;t read out the question.
      </p>
      <PlayerGrid
        players={s.players}
        skipId={player?.id}
        picked={choice ? [choice] : []}
        onPick={(id) => {
          play("tap");
          setChoice(id);
        }}
      />
      <ActionBar
        side="Skip"
        onSide={() => {
          play("tap");
          setChoice(null);
          s.skip();
        }}
        mainDisabled={!choice}
        onMain={() => {
          if (!choice) return;
          play("ding");
          s.nameSomeone(choice);
        }}
      >
        <span className="truncate">{name ? `I said ${name}` : "Pick someone"}</span>
      </ActionBar>
    </div>
  );
}

export function CallScreen() {
  const s = useParanoia();
  const play = useSound();
  const player = asked(s);
  const named = s.players.find((p) => p.id === s.namedId);
  if (!player || !named) return null;

  return (
    <div className="flex min-h-[26rem] flex-col items-center gap-5 text-center">
      <Star kind={playerKind(s.players, named.id)} glyph="coin" pose="rest" />
      <div className="w-full">
        <p className="font-medium text-ink-soft">{player.name} said</p>
        <h2 className={bigName}>{named.name}!</h2>
        <p className="mx-auto mt-3 max-w-sm text-ink/75">
          Want to know why, {named.name}? Call the coin. Get it right and the
          question is shown to everyone.
        </p>
      </div>
      <div className="sticky bottom-3 z-[5] mt-auto grid w-full grid-cols-2 gap-2">
        {(["heads", "tails"] as const).map((side) => (
          <button
            key={side}
            type="button"
            onClick={() => {
              play("tap");
              s.callCoin(side);
            }}
            className="btn tone-game min-h-16 text-lg capitalize"
          >
            {side}
          </button>
        ))}
      </div>
    </div>
  );
}

const FLIP_MS = 1300;

export function RevealScreen() {
  const s = useParanoia();
  const play = useSound();
  const [landed, setLanded] = useState(false);
  const out = isOut(s);
  const won = s.called === s.coin;
  const last = s.turn + 1 >= totalTurns(s);
  const player = asked(s);
  const named = s.players.find((p) => p.id === s.namedId);

  useEffect(() => {
    play("tick");
    const timer = setTimeout(() => {
      setLanded(true);
      play(won ? "success" : "buzzer");
    }, FLIP_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!named || !player) return null;

  return (
    <div className="flex min-h-[26rem] flex-col gap-4 text-center">
      <m.div
        className="coin"
        role="img"
        aria-label={landed ? `The coin landed on ${s.coin}` : "The coin is in the air"}
        initial={{ rotateX: 0, y: 0 }}
        animate={{ rotateX: 1800, y: [0, -36, 0] }}
        transition={{ duration: FLIP_MS / 1000, ease: "easeOut" }}
      >
        <span className="capitalize">{landed ? s.coin : "?"}</span>
      </m.div>

      {!landed ? (
        <p className="my-auto text-lg text-ink/75">
          {named.name} called <strong className="text-ink">{s.called}</strong>…
        </p>
      ) : (
        <>
          <h2 className="break-words font-display text-[clamp(1.7rem,7vw,2.4rem)] font-semibold leading-tight tracking-[-0.04em]">
            {won ? `${named.name} called it!` : s.paid ? "Paid in full" : "Wrong call"}
          </h2>
          {out ? (
            <PromptCard lead={`${player.name} was asked`} text={s.card?.text ?? ""} />
          ) : (
            <div className="inset-well flex min-h-[20svh] flex-col items-center justify-center gap-1 px-4 py-3">
              <p className="font-display text-2xl font-semibold tracking-[-0.04em]">It stays a secret</p>
              <p className="max-w-xs text-sm text-ink/65">
                {player.name} knows. {named.name} doesn&apos;t. Good luck sleeping tonight.
              </p>
            </div>
          )}
          <div className="sticky bottom-3 z-[5] mt-auto flex flex-col gap-2">
            {!out && s.settings.payToKnow && (
              <button
                type="button"
                onClick={() => {
                  play("ding");
                  s.payUp();
                }}
                className="btn tone-white w-full"
              >
                Sip or dare to find out
              </button>
            )}
            <ActionBar
              onMain={() => {
                play(last ? "fanfare" : "tap");
                s.next();
              }}
            >
              {last ? "Finish" : "Next question"}
            </ActionBar>
          </div>
        </>
      )}
    </div>
  );
}
