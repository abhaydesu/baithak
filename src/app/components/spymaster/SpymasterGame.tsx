"use client";

import { useState } from "react";

import { sfx } from "@/lib/sfx";
import { spyPacks } from "@/lib/spymaster/words";
import { useGameLifecycle } from "@/lib/useGameLifecycle";
import {
  guessesLeft,
  other,
  useSpymaster,
  wordsLeft,
  type Card,
  type Owner,
  type TeamId,
} from "@/store/spymasterStore";
import EndGameButton from "../EndGameButton";
import { Face } from "../play/Cast";
import { toneKind } from "../play/kinds";
import SoundIcon from "../play/SoundIcon";
import Stage from "../play/Stage";
import { Choices, Label } from "../play/TeamsSetup";

function useSound() {
  const muted = useSpymaster((s) => s.muted);
  return (name: keyof typeof sfx) => {
    if (!muted) sfx[name]();
  };
}

/** The paint for each kind of card once it's turned over (or on the key). */
const SOLID: Record<string, string> = { blue: "#5a8bff", red: "#ff5a36" };
const COLOUR_NAME: Record<string, string> = { blue: "blue", red: "red" };
const NEUTRAL = "#e6d9bf";
const TRAP = "#1c1917";

export default function SpymasterGame() {
  const phase = useSpymaster((s) => s.phase);
  const tone = useSpymaster((s) =>
    s.phase === "setup" || s.phase === "gameover" ? "white" : s.teams[s.turn].tone,
  );
  const { hydrated, inGame } = useGameLifecycle("spymaster", useSpymaster, phase);

  if (!hydrated) {
    return <Stage slug="spymaster" loading="Dealing the words…" />;
  }

  return (
    <div className="play-game">
      {inGame && <TopBar />}
      <Stage slug="spymaster" phase={phase} tone={tone}>
        {phase === "setup" && <Setup />}
        {phase === "clue" && <Clue />}
        {phase === "guess" && <Guess />}
        {phase === "gameover" && <GameOver />}
      </Stage>
    </div>
  );
}

// ------------------------------------------------------------------ top bar

function TopBar() {
  const s = useSpymaster();
  return (
    <section aria-label="Scoreboard" className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-end gap-2">
        <span className="chip tone-white mr-auto">Words left to find</span>
        <button
          type="button"
          onClick={s.toggleMuted}
          aria-label={s.muted ? "Turn sound on" : "Mute sound"}
          className="keycap tone-white h-9 w-9 text-sm"
        >
          <SoundIcon muted={s.muted} />
        </button>
        <EndGameButton onEnd={s.endGame} />
      </div>
      <ol className="grid grid-cols-2 gap-2">
        {(["a", "b"] as TeamId[]).map((id) => {
          const team = s.teams[id];
          const active = s.turn === id;
          return (
            <li
              key={id}
              aria-current={active ? "true" : undefined}
              className={`brick brick-flat tone-${team.tone} team-tile px-1.5 pb-2 pt-2 text-center ${active ? "" : "opacity-60 saturate-50"}`}
            >
              <span className="w-full truncate text-xs font-bold leading-tight">{team.name}</span>
              <Face kind={toneKind(team.tone)} className="play-face-sm" />
              <span className="font-display text-3xl font-semibold tabular-nums leading-none">
                {wordsLeft(s.board, id)}
              </span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

// ------------------------------------------------------------------ board

function paintFor(owner: Owner, teams: ReturnType<typeof useSpymaster.getState>["teams"]) {
  if (owner === "trap") return TRAP;
  if (owner === "neutral") return NEUTRAL;
  return SOLID[teams[owner].tone] ?? "#999";
}

function wordSize(word: string) {
  if (word.length <= 5) return "text-[clamp(0.8rem,3.6vw,1.05rem)]";
  if (word.length <= 7) return "text-[clamp(0.7rem,3.1vw,0.95rem)]";
  return "text-[clamp(0.62rem,2.7vw,0.85rem)]";
}

function Board({
  showKey,
  onPick,
  selected,
}: {
  showKey: boolean;
  onPick?: (index: number) => void;
  selected?: number | null;
}) {
  const board = useSpymaster((s) => s.board);
  const teams = useSpymaster((s) => s.teams);

  return (
    <ul className="-mx-2 grid grid-cols-5 gap-1.5 sm:mx-0 sm:gap-2" aria-label="The words">
      {board.map((card: Card, i) => {
        const paint = paintFor(card.owner, teams);
        const dark = card.owner !== "neutral";
        const face = card.revealed
          ? { background: paint, color: dark ? "#fff" : "#1c1917" }
          : showKey
            ? card.owner === "trap"
              ? { background: TRAP, color: "#fff" }
              : { background: `color-mix(in oklab, ${paint} 42%, var(--card))`, boxShadow: `inset 0 0 0 3px ${paint}` }
            : undefined;
        const label = `${card.word}${card.revealed || showKey ? `, ${ownerName(card.owner, teams)}` : ""}`;
        const content = (
          <span
            className={`block w-full break-words px-0.5 text-center font-display font-semibold leading-tight [overflow-wrap:anywhere] ${wordSize(card.word)} ${card.revealed ? "opacity-80" : ""}`}
          >
            {card.word}
          </span>
        );
        const base = `grid aspect-[5/4] w-full place-items-center rounded-xl ${face ? "" : "bg-[var(--card)]"} ${selected === i ? "outline outline-[3px] outline-offset-2 outline-ink" : ""}`;
        return (
          <li key={i}>
            {onPick && !card.revealed ? (
              <button
                type="button"
                onClick={() => onPick(i)}
                aria-pressed={selected === i}
                aria-label={label}
                className={`${base} shadow-[0_2px_0_rgb(0_0_0/0.12)] active:translate-y-px`}
                style={face}
              >
                {content}
              </button>
            ) : (
              <div className={base} style={face} aria-label={label} role="img">
                {content}
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ownerName(owner: Owner, teams: ReturnType<typeof useSpymaster.getState>["teams"]) {
  if (owner === "trap") return "the trap";
  if (owner === "neutral") return "nobody's";
  return teams[owner].name;
}

/** Shows the key only while it's held down, so it's never left on screen. */
function PeekButton({ onPeek }: { onPeek: (on: boolean) => void }) {
  return (
    <button
      type="button"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture?.(e.pointerId);
        onPeek(true);
      }}
      onPointerUp={() => onPeek(false)}
      onPointerCancel={() => onPeek(false)}
      onLostPointerCapture={() => onPeek(false)}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          onPeek(true);
        }
      }}
      onKeyUp={() => onPeek(false)}
      onBlur={() => onPeek(false)}
      onContextMenu={(e) => e.preventDefault()}
      className="btn tone-white min-h-14 w-full select-none [-webkit-touch-callout:none]"
    >
      Hold to see the secret colours
    </button>
  );
}

// ------------------------------------------------------------------ setup

function Setup() {
  const s = useSpymaster();
  return (
    <div className="play-setup">
      <div>
        <h2 className="play-h">New game</h2>
        <p className="mt-3 text-lg leading-relaxed text-ink-soft">
          Two teams. The phone shows 25 words. Each team has one spymaster who
          secretly knows which words belong to their team. The spymaster gives
          one-word clues, and the team tries to tap only their own words. The
          first team to find all of theirs wins.
        </p>
      </div>

      <section>
        <Label>Teams</Label>
        <ul className="flex flex-col gap-3">
          {(["a", "b"] as TeamId[]).map((id, i) => {
            const team = s.teams[id];
            return (
              <li key={id} className={`brick brick-flat tone-${team.tone} p-3`}>
                <div className="flex items-center gap-2">
                  <Face kind={toneKind(team.tone)} />
                  <input
                    aria-label={`Team ${i + 1} name`}
                    value={team.name}
                    maxLength={20}
                    onChange={(e) => s.renameTeam(id, e.target.value)}
                    className="field min-w-0 flex-1 font-display font-semibold"
                  />
                </div>
                <input
                  value={team.spymaster}
                  maxLength={20}
                  onChange={(e) => s.setSpymaster(id, e.target.value)}
                  placeholder="Spymaster's name (optional)"
                  aria-label={`${team.name} spymaster's name`}
                  className="field mt-2 min-h-10 text-sm"
                />
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-sm text-ink-soft">
          Pick one spymaster per team. Everyone else on the team is a guesser.
        </p>
      </section>

      <section>
        <Label hint="Pick one or both">Word packs</Label>
        <div className="flex flex-wrap gap-2">
          {spyPacks.map((p) => (
            <button
              key={p.id}
              type="button"
              aria-pressed={s.settings.packs.includes(p.id)}
              onClick={() => s.togglePack(p.id)}
              className={`keycap tone-${p.tone} h-10 px-3.5 text-sm`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </section>

      <button
        type="button"
        onClick={() => {
          sfx.unlock();
          s.startGame();
        }}
        className="btn tone-game play-go min-h-14 w-full text-lg"
      >
        Start game
      </button>
    </div>
  );
}

// ------------------------------------------------------------------ clue

const COUNT_OPTIONS: Array<{ value: number | null; label: string }> = [
  { value: 1, label: "1" },
  { value: 2, label: "2" },
  { value: 3, label: "3" },
  { value: 4, label: "4" },
  { value: null, label: "Any" },
];

function LastMove() {
  const s = useSpymaster();
  if (!s.last) return null;
  const by = s.teams[s.last.by];
  const what =
    s.last.owner === "neutral"
      ? "a bystander. Nobody's word."
      : s.last.owner === s.last.by
        ? "their own word."
        : `a word for ${s.teams[s.last.owner as TeamId].name}!`;
  return (
    <p className="inset-well px-3 py-2 text-sm">
      {by.name} tapped <strong>{s.last.word}</strong>: {what}
    </p>
  );
}

function Clue() {
  const s = useSpymaster();
  const play = useSound();
  const [peek, setPeek] = useState(false);
  const team = s.teams[s.turn];
  const colour = COLOUR_NAME[team.tone] ?? team.tone;

  return (
    <div className="flex flex-col gap-4">
      <LastMove />
      <div>
        <h2 className="font-display text-[clamp(1.6rem,7vw,2.25rem)] font-semibold leading-tight tracking-[-0.04em]">
          {team.spymaster ? `${team.spymaster}, give a clue` : `${team.name}: spymaster's turn`}
        </h2>
        <p className="mt-1 text-sm text-ink/75">
          Guessers, look away from the phone. Spymaster, hold the button to see
          the colours. Your words are the <strong className="text-ink">{colour}</strong> ones.
          Stay away from the <strong className="text-ink">black</strong> one: it loses the game.
        </p>
      </div>

      <Board showKey={peek} />
      <PeekButton onPeek={setPeek} />

      <div className="inset-well p-3">
        <p className="text-sm text-ink/75">
          Say <strong className="text-ink">one word and a number</strong> out
          loud, like “Fruit, 2”. The number is how many of your words the clue
          fits. Tap the same number here:
        </p>
        <div className="mt-3">
          <Choices options={COUNT_OPTIONS} value={s.clueCount} onChange={s.setClueCount} />
        </div>
      </div>

      <button
        type="button"
        onClick={() => {
          play("tap");
          s.startGuessing();
        }}
        className="btn tone-game min-h-14 w-full text-lg"
      >
        Done. Team, start guessing
      </button>
    </div>
  );
}

// ------------------------------------------------------------------ guess

function Guess() {
  const s = useSpymaster();
  const play = useSound();
  const team = s.teams[s.turn];
  const left = guessesLeft(s);
  const picked = s.selected === null ? null : s.board[s.selected];

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="font-display text-[clamp(1.6rem,7vw,2.25rem)] font-semibold leading-tight tracking-[-0.04em]">
          {team.name}, guess!
        </h2>
        <p className="mt-1 text-sm text-ink/75">
          Tap a word you think is yours, then tap Reveal. The spymaster must stay
          quiet.{" "}
          <strong className="text-ink">
            {left === null ? "No limit on guesses." : `${left} ${left === 1 ? "guess" : "guesses"} left.`}
          </strong>
        </p>
      </div>

      <Board
        showKey={false}
        selected={s.selected}
        onPick={(i) => {
          play("tap");
          s.select(i);
        }}
      />

      <div className="flex flex-col gap-3">
        <button
          type="button"
          disabled={!picked}
          onClick={() => {
            if (!picked) return;
            const owner = picked.owner;
            if (owner === "trap") play("boom");
            else if (owner === s.turn) play("success");
            else play("buzzer");
            s.reveal();
          }}
          className="btn tone-game min-h-14 w-full text-lg"
        >
          {picked ? `Reveal “${picked.word}”` : "Tap a word first"}
        </button>
        <button
          type="button"
          onClick={() => {
            play("tap");
            s.endTurn();
          }}
          className="btn tone-white"
        >
          Stop guessing. End our turn
        </button>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ game over

function GameOver() {
  const s = useSpymaster();
  const winner = s.winner ? s.teams[s.winner] : null;
  const loser = s.winner ? s.teams[other(s.winner)] : null;

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <p className="font-medium text-ink-soft">
          {s.ending === "trap"
            ? `${loser?.name} tapped the black word!`
            : s.ending === "found"
              ? "Every word found!"
              : "Game ended early"}
        </p>
        <h2 className="mt-1 font-display text-[clamp(2.2rem,10vw,3.5rem)] font-semibold leading-none tracking-[-0.04em]">
          {winner ? `${winner.name} win` : "No winner"}
        </h2>
        <p className="mt-3 text-ink/75">
          Games won: {s.teams.a.name} {s.wins.a} · {s.teams.b.name} {s.wins.b}
        </p>
      </div>

      <div>
        <p className="mb-2 text-center text-sm font-semibold text-ink/65">The full board</p>
        <Board showKey />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => {
            sfx.unlock();
            s.rematch();
          }}
          className="btn tone-game min-h-14 text-lg"
        >
          Next game
        </button>
        <button type="button" onClick={s.newSetup} className="btn tone-white min-h-14">
          Change teams
        </button>
      </div>
    </div>
  );
}
