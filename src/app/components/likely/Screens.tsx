"use client";

import { useEffect, useState } from "react";

import { shortNames } from "@/lib/joinNames";
import { sfx } from "@/lib/sfx";
import { isLastCard, useLikely, voter, votesFor, winnersOf } from "@/store/likelyStore";
import { Face, Star, Winners } from "../play/Cast";
import { CountIn, useCountIn } from "../play/CountIn";
import { playerKind } from "../play/kinds";
import { ActionBar, Notice, PlayerGrid, PromptCard } from "../play/PromptPieces";

const LEAD = "Who's most likely to…";

function useSound() {
  const muted = useLikely((s) => s.muted);
  return (name: "tap" | "tick" | "ding" | "success" | "fanfare") => {
    if (!muted) sfx[name]();
  };
}

export function CardScreen() {
  const s = useLikely();
  const play = useSound();
  const { mode } = s.settings;
  const justCards = mode === "cards";

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <Notice>{s.notice}</Notice>
      <PromptCard lead={LEAD} text={s.card?.text ?? ""} tall />
      <p className="text-center text-sm text-ink/65">
        {mode === "point"
          ? "Read it out and pick someone in your head. Then everyone points at once."
          : mode === "secret"
            ? "Read it out. Then the phone goes round for secret votes."
            : "Read it out, then point on the count of three."}
      </p>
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
        {justCards ? (isLastCard(s) ? "Finish" : "Next card") : mode === "secret" ? "Start voting" : "Count us in"}
      </ActionBar>
    </div>
  );
}

/** 3, 2, 1, point! Then who got the most fingers. */
export function PointScreen() {
  const s = useLikely();
  const play = useSound();
  // Coming back to fix a tap doesn't need another countdown.
  const count = useCountIn(s.picked.length === 0, s.muted);

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <PromptCard lead={LEAD} text={s.card?.text ?? ""} snug />
      {count > 0 ? (
        <CountIn count={count} />
      ) : (
        <>
          <div className="text-center">
            <h2 className="font-display text-3xl font-semibold leading-tight tracking-[-0.04em] sm:text-4xl">Point!</h2>
            <p className="text-balance text-sm text-ink/65">Who got the most fingers? Tap two if it&apos;s a tie.</p>
          </div>
          <PlayerGrid
            players={s.players}
            picked={s.picked}
            onPick={(id) => {
              play("tap");
              s.togglePicked(id);
            }}
          />
          <ActionBar
            onMain={() => {
              play("tap");
              s.showResult();
            }}
          >
            {s.picked.length === 0 ? "Too close to call" : s.picked.length === 1 ? "That's the one" : "It's a tie"}
          </ActionBar>
        </>
      )}
    </div>
  );
}

export function VoteScreen() {
  const s = useLikely();
  const player = voter(s);
  if (!player) return null;
  // A new voter starts with nothing chosen, so the last vote never shows.
  return <Ballot key={player.id} />;
}

function Ballot() {
  const s = useLikely();
  const play = useSound();
  const [choice, setChoice] = useState<string | null>(null);
  const player = voter(s);
  const upNext = s.players[s.votes.length + 1];
  if (!player) return null;

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <div className="flex items-center gap-3">
        <Face kind={playerKind(s.players, player.id)} />
        <div className="min-w-0 flex-1">
          <h2 className="truncate font-display text-3xl font-semibold tracking-[-0.04em]">{player.name}</h2>
          <p className="text-sm text-ink/65">
            Vote {s.votes.length + 1} of {s.players.length}. Nobody else look!
          </p>
        </div>
      </div>
      <PromptCard lead={LEAD} text={s.card?.text ?? ""} snug />
      <PlayerGrid
        players={s.players}
        picked={choice ? [choice] : []}
        onPick={(id) => {
          play("tap");
          setChoice(id);
        }}
      />
      <ActionBar
        mainDisabled={!choice}
        onMain={() => {
          if (!choice) return;
          play("ding");
          s.castVote(choice);
        }}
      >
        <span className="truncate">{upNext ? `Vote, then pass to ${upNext.name}` : "Vote and show everyone"}</span>
      </ActionBar>
    </div>
  );
}

export function ResultScreen() {
  const s = useLikely();
  const play = useSound();
  const secret = s.settings.mode === "secret";
  const winners = winnersOf(s);
  const names = shortNames(winners.map((id) => s.players.find((p) => p.id === id)?.name ?? ""));
  const last = isLastCard(s);
  const everyone = winners.length === s.players.length;
  const table = s.players
    .map((p) => ({ ...p, votes: votesFor(s.votes, p.id) }))
    .filter((p) => p.votes > 0)
    .sort((a, b) => b.votes - a.votes);

  useEffect(() => {
    // Only when the result first appears.
    play(winners.length ? "success" : "tap");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="flex min-h-[26rem] flex-col gap-4 text-center">
      <div className={secret ? "play-filler" : "my-auto"}>
        {winners.length ? (
          <Winners kinds={winners.map((id) => playerKind(s.players, id))} glyph="point" />
        ) : (
          <Star kind="chhotu" glyph="point" pose="rest" small />
        )}
      </div>
      <div>
        <h2 className="break-words font-display text-[clamp(1.9rem,8vw,2.8rem)] font-semibold leading-tight tracking-[-0.04em]">
          {winners.length === 0 ? "Too close to call" : everyone ? "All of you!" : names}
        </h2>
        <p className="mx-auto mt-2 max-w-md text-balance text-ink/75">
          {winners.length === 0
            ? "Argue it out, or let it go."
            : `Most likely to ${s.card?.text}`}
        </p>
        {winners.length > 0 && (
          <p className="mt-2 text-balance text-sm text-ink/65">Take a sip, take a bow, or argue your case.</p>
        )}
      </div>

      {secret && (
        <ul className="flex flex-col gap-2 text-left">
          {table.map((p) => (
            <li key={p.id} className="inset-well relative flex items-center gap-3 overflow-hidden px-3 py-2">
              <span
                aria-hidden="true"
                className="absolute inset-y-0 left-0 bg-ink/10"
                style={{ width: `${(p.votes / s.players.length) * 100}%` }}
              />
              <Face kind={playerKind(s.players, p.id)} className="play-face-sm relative" />
              <span className="relative min-w-0 flex-1 truncate font-bold">{p.name}</span>
              <span className="relative shrink-0 text-sm font-semibold">
                {p.votes} {p.votes === 1 ? "vote" : "votes"}
              </span>
            </li>
          ))}
        </ul>
      )}

      <ActionBar
        side={secret ? "Revote" : "Fix"}
        onSide={() => {
          play("tap");
          s.redo();
        }}
        onMain={() => {
          play(last ? "fanfare" : "tap");
          s.next();
        }}
      >
        {last ? "See the yearbook" : "Next card"}
      </ActionBar>
    </div>
  );
}
