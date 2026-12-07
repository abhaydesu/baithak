"use client";

import { useState } from "react";

import { allGames } from "@/lib/games";
import { artFor } from "@/lib/gameArt";
import { REGULARS, type RegularKind } from "@/lib/regulars";
import GameGlyph from "../GameGlyph";
import Buddy from "./Buddy";
import { PAINT } from "./palette";

/* ---- The big cropped patterns in the corners -------------------------- */

function Rings() {
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="how-motif">
      {[92, 70, 48, 26].map((r) => (
        <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="currentColor" strokeWidth="11" />
      ))}
    </svg>
  );
}

/* Four-petal tiles, as on a cement floor */
function Petals() {
  const tile = "M0 0Q34 0 34 34Q0 34 0 0ZM68 0Q68 34 34 34Q34 0 68 0ZM0 68Q0 34 34 34Q34 68 0 68ZM68 68Q34 68 34 34Q68 34 68 68Z";
  return (
    <svg viewBox="0 0 204 204" aria-hidden="true" className="how-motif" fill="currentColor">
      {[0, 1, 2].map((r) => [0, 1, 2].map((c) => <path key={`${r}${c}`} d={tile} transform={`translate(${c * 68} ${r * 68})`} />))}
    </svg>
  );
}

function Arches() {
  const arch = (w: number, h: number) =>
    `M${100 - w} 200V${200 - h}C${100 - w} ${170 - h} ${100 - w * 0.4} ${176 - h} 100 ${140 - h}C${100 + w * 0.4} ${176 - h} ${100 + w} ${170 - h} ${100 + w} ${200 - h}V200`;
  return (
    <svg viewBox="0 0 200 200" aria-hidden="true" className="how-motif" fill="none" stroke="currentColor" strokeWidth="11">
      <path d={arch(90, 104)} />
      <path d={arch(64, 84)} />
      <path d={arch(38, 62)} />
      <path d={arch(12, 36)} />
    </svg>
  );
}

/* ---- The three bits of Baithak peeking out ---------------------------- */

const PICKS = ["pass-the-bomb", "imposter", "dumb-charades", "top-9"];

function PickList() {
  return (
    <div aria-hidden="true" className="how-ui how-list">
      {PICKS.map((slug) => {
        const game = allGames.find((g) => g.slug === slug)!;
        const art = artFor(slug);
        return (
          <div key={slug} className="how-row">
            <span className="how-thumb" style={{ background: art.color }}>
              <GameGlyph kind={art.glyph} className="w-full" />
            </span>
            <span className="min-w-0 flex-1">
              <b>{game.title}</b>
              <small>
                {game.players} players · {game.duration}
              </small>
            </span>
            <span className="how-play">Play</span>
          </div>
        );
      })}
    </div>
  );
}

const SECRETS = ["Golgappa", "Auto rickshaw", "Antakshari", "Monsoon", "Filter coffee"];

/** A working secret card: hold it to peek, let go and it hides again. */
export function SecretCard() {
  const [open, setOpen] = useState(false);
  const [turn, setTurn] = useState(0);
  const peek = () => setOpen(true);
  const hide = () => {
    if (!open) return;
    setOpen(false);
    // the next player gets a new word, once this one is covered
    window.setTimeout(() => setTurn((t) => t + 1), 260);
  };
  const isPress = (e: React.KeyboardEvent) => e.key === " " || e.key === "Enter";
  const kind = Object.keys(REGULARS)[turn % 5] as RegularKind;
  return (
    <button
      type="button"
      className="how-ui how-secret"
      data-open={open}
      onPointerDown={peek}
      onPointerUp={hide}
      onPointerLeave={hide}
      onPointerCancel={hide}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (!isPress(e)) return;
        e.preventDefault();
        peek();
      }}
      onKeyUp={(e) => isPress(e) && hide()}
      onBlur={hide}
    >
      <span className="how-secret-to">
        <Buddy kind={kind} bare watch={false} className="w-9" />
        {REGULARS[kind].name}&rsquo;s turn
      </span>
      <span className="how-secret-word" aria-live="polite">
        <span className="how-word">{open ? SECRETS[turn % SECRETS.length] : "Secret word"}</span>
      </span>
      <span className="how-secret-hint">{open ? "Now pass it on" : "Press and hold to peek"}</span>
    </button>
  );
}

const SCORES: { kind: RegularKind; points: number }[] = [
  { kind: "dhoom", points: 120 },
  { kind: "chhotu", points: 95 },
  { kind: "chupa", points: 80 },
];

function Scores() {
  return (
    <div aria-hidden="true" className="how-scores">
      {SCORES.map((s, i) => (
        <div key={s.kind} className="how-ui how-score" style={{ "--i": i } as React.CSSProperties}>
          <Buddy kind={s.kind} bare watch={false} className="w-11 sm:w-14" />
          <b className="flex-1">{REGULARS[s.kind].name}</b>
          <span className="how-points">{s.points}</span>
          {i === 0 && (
            <span className="how-plus" style={{ background: PAINT.rangu }}>
              +25
            </span>
          )}
        </div>
      ))}
    </div>
  );
}

/** How it works: three colour blocks, each with a piece of the real thing. */
export default function HowCards() {
  return (
    <ol className="how">
      <li className="how-card how-pick lp-reveal">
        <Rings />
        <h3>Pick a game</h3>
        <p>Choose one for the room. Baithak explains the rules in under a minute.</p>
        <PickList />
      </li>
      <li className="how-card how-pass lp-reveal">
        <Petals />
        <h3>Pass the phone</h3>
        <p>Everyone peeks at their secret word or role, then hands it on. Try it.</p>
        <SecretCard />
      </li>
      <li className="how-card how-everyone lp-reveal">
        <Arches />
        <div className="how-everyone-text">
          <h3>Everyone plays</h3>
          <p>Timers, buzzers and the scoreboard run themselves, so nobody sits out to host.</p>
        </div>
        <Scores />
      </li>
    </ol>
  );
}
