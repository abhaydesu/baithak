"use client";

import { useEffect } from "react";

import { joinNames } from "@/lib/joinNames";
import { sfx } from "@/lib/sfx";
import { doneCount, fingersLeft, outOfFingers, useNever } from "@/store/neverStore";
import { Face, Star } from "../play/Cast";
import { playerKind } from "../play/kinds";
import { ActionBar, Notice, PlayerGrid, PromptCard } from "../play/PromptPieces";

export function CardScreen() {
  const s = useNever();
  const { mode } = s.settings;
  const justCards = mode === "cards";
  const everyone = s.picked.length === s.players.length;

  const play = (name: "tap" | "ding") => {
    if (!s.muted) sfx[name]();
  };

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <Notice>{s.notice}</Notice>
      <PromptCard lead="Never have I ever…" text={s.card?.text ?? ""} tall={justCards} />

      <p className="text-center text-sm text-ink/65">
        {justCards ? "Done it? Own up, and tell the story." : "Tap everyone who has done it."}
      </p>
      {!justCards && (
        <PlayerGrid
          players={s.players}
          picked={s.picked}
          onPick={(id) => {
            play("tap");
            s.togglePicked(id);
          }}
          aside={mode === "fingers" ? (id) => fingersLeft(s, id) : undefined}
          labelFor={(id) => {
            const name = s.players.find((p) => p.id === id)?.name ?? "";
            const left = fingersLeft(s, id);
            return mode === "fingers" ? `${name}, ${left} ${left === 1 ? "finger" : "fingers"} left` : name;
          }}
        />
      )}

      <ActionBar
        side="Skip"
        onSide={() => {
          play("tap");
          s.skip();
        }}
        onMain={() => {
          play(justCards ? "tap" : "ding");
          if (justCards) s.next();
          else s.showResult();
        }}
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
      </ActionBar>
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

      <ActionBar
        side="Fix"
        onSide={() => {
          if (!s.muted) sfx.tap();
          s.backToCard();
        }}
        onMain={() => {
          if (!s.muted) sfx[out.length ? "fanfare" : "tap"]();
          s.next();
        }}
      >
        {out.length ? "See how it ended" : "Next card"}
      </ActionBar>
    </div>
  );
}
