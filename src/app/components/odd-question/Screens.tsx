"use client";

import { useState } from "react";

import { splitPair } from "@/lib/oddQuestion/pairs";
import { sfx } from "@/lib/sfx";
import { currentPlayer, questionFor, useOddQuestion } from "@/store/oddQuestionStore";
import { Face, Holder, Star } from "../play/Cast";
import { playerKind } from "../play/kinds";
import { ActionBar, Notice, PlayerGrid, PromptCard } from "../play/PromptPieces";

function useSound() {
  const muted = useOddQuestion((s) => s.muted);
  return (name: "tap" | "ding" | "success" | "buzzer" | "fanfare") => {
    if (!muted) sfx[name]();
  };
}

const bigName =
  "break-words font-display text-[clamp(2rem,9vw,3rem)] font-semibold leading-tight tracking-[-0.04em]";

export function Handoff() {
  const s = useOddQuestion();
  const play = useSound();
  const player = currentPlayer(s);
  if (!player) return null;

  return (
    <div className="flex min-h-[26rem] flex-col items-center gap-5 text-center">
      <Holder kind={playerKind(s.players, player.id)} />
      <div className="w-full">
        <p className="font-medium text-ink-soft">
          Pass the phone to ({s.turnIndex + 1} of {s.players.length})
        </p>
        <h2 className={bigName}>{player.name}</h2>
        <p className="mx-auto mt-2 max-w-xs text-ink/75">
          Make sure nobody else is peeking at the screen.
        </p>
      </div>
      <div className="mt-auto w-full">
        <ActionBar
          onMain={() => {
            play("tap");
            s.showQuestion();
          }}
        >
          Show my question
        </ActionBar>
      </div>
    </div>
  );
}

export function QuestionScreen() {
  const s = useOddQuestion();
  const play = useSound();
  const [draft, setDraft] = useState("");
  const player = currentPlayer(s);
  const lastPlayer = s.turnIndex + 1 >= s.players.length;
  const typing = s.settings.answerMode === "type";

  if (!player) return null;

  const q = questionFor(s, player.id);

  const submit = () => {
    if (typing && !draft.trim()) return;
    play(lastPlayer ? "ding" : "tap");
    s.submitAnswer(typing ? draft : undefined);
    setDraft("");
  };

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <Notice>{s.notice}</Notice>
      <PromptCard lead={`For ${player.name}'s eyes only`} text={q} snug />

      {typing ? (
        <form
          className="flex flex-col gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <label htmlFor="odd-q-answer" className="text-center text-sm font-semibold text-ink-soft">
            Type a short answer (keep it to a word, name or number)
          </label>
          <input
            id="odd-q-answer"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            maxLength={80}
            autoComplete="off"
            placeholder="Your answer…"
            className="field text-center text-lg font-bold"
          />
        </form>
      ) : (
        <p className="my-auto text-center text-sm text-ink/75">
          Lock your answer in your head — no changing it once the real question comes out!
        </p>
      )}

      <ActionBar
        side={s.turnIndex === 0 ? "Skip" : undefined}
        onSide={
          s.turnIndex === 0
            ? () => {
                play("tap");
                s.skipPair();
              }
            : undefined
        }
        mainDisabled={typing && !draft.trim()}
        onMain={submit}
      >
        {lastPlayer
          ? typing
            ? "Lock in & reveal all"
            : "Everyone's ready"
          : typing
            ? "Lock in & pass on"
            : "Got it — hide & pass on"}
      </ActionBar>
    </div>
  );
}

export function RevealScreen() {
  const s = useOddQuestion();
  const play = useSound();
  if (!s.card) return null;
  const [mainQuestion] = splitPair(s.card.text);

  if (!s.questionShown) {
    return (
      <div className="flex min-h-[26rem] flex-col items-center gap-5 text-center">
        <Star kind="chupa" glyph="oddq" pose="rest" />
        <div className="w-full">
          <p className="font-medium text-ink-soft">Before we reveal the question</p>
          <h2 className={bigName}>Say your answers out loud!</h2>
          <p className="mx-auto mt-2 max-w-sm text-ink/75">
            Go round the circle (or shout on 3-2-1) so nobody can change their answer.
            Then tap below to see what the group was actually asked.
          </p>
        </div>
        <div className="mt-auto w-full">
          <ActionBar
            onMain={() => {
              play("ding");
              s.revealGroupQuestion();
            }}
          >
            Reveal the group&apos;s question
          </ActionBar>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <PromptCard lead="The group's question was" text={mainQuestion} snug />

      {s.settings.answerMode === "type" ? (
        <ul aria-label="Everyone's answers" className="grid gap-2 sm:grid-cols-2">
          {s.players.map((p) => (
            <li key={p.id} className="inset-well flex items-center gap-3 px-3.5 py-2.5">
              <Face kind={playerKind(s.players, p.id)} className="play-face-sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-semibold text-ink-soft">{p.name}</p>
                <p className="break-words font-display text-lg font-semibold leading-snug tracking-[-0.02em]">
                  {s.answers[p.id] ?? "—"}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="my-auto text-center text-ink/80">
          Who answered something totally suspicious — or way too normal? Grill each other
          for a minute, then vote!
        </p>
      )}

      <ActionBar
        onMain={() => {
          play("tap");
          s.goToVote();
        }}
      >
        Time to vote
      </ActionBar>
    </div>
  );
}

export function VoteScreen() {
  const s = useOddQuestion();
  const play = useSound();
  const [choice, setChoice] = useState<string | null>(null);
  if (!s.card) return null;
  const [mainQuestion] = splitPair(s.card.text);
  const pickedName = s.players.find((p) => p.id === choice)?.name;

  return (
    <div className="flex min-h-[26rem] flex-col gap-4">
      <div className="text-center">
        <p className="text-sm font-semibold text-ink-soft">Count 3… 2… 1 and point</p>
        <h2 className="mt-1 font-display text-[clamp(1.8rem,7.5vw,2.6rem)] font-semibold leading-tight tracking-[-0.04em]">
          Who had the odd question?
        </h2>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-ink/75">
          Group question: &ldquo;{mainQuestion}&rdquo;
        </p>
      </div>

      <PlayerGrid
        players={s.players}
        picked={choice ? [choice] : []}
        onPick={(id) => {
          play("tap");
          setChoice(id);
        }}
        aside={
          s.settings.answerMode === "type"
            ? (id) => <span className="max-w-16 truncate text-xs font-normal">{s.answers[id]}</span>
            : undefined
        }
      />

      <ActionBar
        mainDisabled={!choice}
        onMain={() => {
          if (!choice) return;
          s.accuse(choice);
          const caught = useOddQuestion.getState().history.at(-1)?.caught;
          play(caught ? "success" : "buzzer");
        }}
      >
        <span className="truncate">{pickedName ? `Accuse ${pickedName}` : "Tap who got the most votes"}</span>
      </ActionBar>
    </div>
  );
}

export function VerdictScreen() {
  const s = useOddQuestion();
  const play = useSound();
  const record = s.history.at(-1);
  if (!record) return null;

  const oddPlayer = s.players.find((p) => p.id === record.oddId);
  const accusedPlayer = s.players.find((p) => p.id === record.accusedId);
  const last = s.round >= s.settings.rounds;

  return (
    <div className="flex min-h-[26rem] flex-col gap-4 text-center">
      <div className="flex flex-col items-center">
        <Star
          kind={oddPlayer ? playerKind(s.players, oddPlayer.id) : "chupa"}
          glyph="oddq"
          pose={record.caught ? "rest" : "cheer"}
          small
        />
        <p className="mt-2 text-sm font-semibold text-ink-soft">
          {record.caught ? "Spot on — everyone else +1!" : `Wrong! You picked ${accusedPlayer?.name ?? "someone else"}.`}
        </p>
        <h2 className="mt-0.5 break-words font-display text-[clamp(1.8rem,7.5vw,2.6rem)] font-semibold leading-tight tracking-[-0.04em]">
          {record.caught
            ? `${oddPlayer?.name ?? "Someone"} was the odd one out!`
            : `${oddPlayer?.name ?? "Someone"} fooled everyone (+2)!`}
        </h2>
      </div>

      <div className="flex flex-col gap-2 text-left">
        <div className="inset-well px-4 py-3">
          <p className="text-xs font-semibold text-ink-soft">
            {oddPlayer?.name ?? "Their"}&apos;s secret odd question
          </p>
          <p className="mt-0.5 font-display text-xl font-semibold leading-snug tracking-[-0.02em]">
            {record.oddQuestion}
          </p>
          {record.answers[record.oddId] && (
            <p className="mt-1 text-sm text-ink/75">
              They answered: <strong className="text-ink">&ldquo;{record.answers[record.oddId]}&rdquo;</strong>
            </p>
          )}
        </div>
        <div className="inset-well px-4 py-2.5">
          <p className="text-xs font-semibold text-ink-soft">Everyone else had</p>
          <p className="mt-0.5 text-sm font-semibold text-ink/85">{record.mainQuestion}</p>
        </div>
      </div>

      <ActionBar
        onMain={() => {
          play(last ? "fanfare" : "tap");
          s.nextRound();
        }}
      >
        {last ? "See final scores" : `Round ${s.round + 1}`}
      </ActionBar>
    </div>
  );
}
