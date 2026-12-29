"use client";

import type { ReactNode } from "react";
import { AnimatePresence, m } from "framer-motion";

import { fitPromptClass } from "@/lib/fitText";
import { sfx } from "@/lib/sfx";
import EndGameButton from "../EndGameButton";
import { Face } from "./Cast";
import { seatKind } from "./kinds";
import SoundIcon from "./SoundIcon";

/* Screen pieces shared by the party games that need no scoreboard on top. */

/** Where you are in the game, sound, and End game. */
export function TopBar({
  children,
  muted,
  onToggleMuted,
  onEnd,
}: {
  children: ReactNode;
  muted: boolean;
  onToggleMuted: () => void;
  onEnd: () => void;
}) {
  return (
    <section aria-label="Game controls" className="flex flex-wrap items-center justify-end gap-2">
      <span className="chip tone-white mr-auto">{children}</span>
      <button
        type="button"
        onClick={() => {
          if (muted) sfx.tap();
          onToggleMuted();
        }}
        aria-label={muted ? "Turn sound on" : "Mute sound"}
        className="keycap tone-white h-9 w-9 text-sm"
      >
        <SoundIcon muted={muted} />
      </button>
      <EndGameButton onEnd={onEnd} />
    </section>
  );
}

export function Notice({ children }: { children: ReactNode }) {
  if (!children) return null;
  return (
    <p role="status" className="inset-well px-3 py-2 text-center text-sm font-semibold">
      {children}
    </p>
  );
}

/** The card with the prompt on it. Grows for very long lines of your own. */
export function PromptCard({
  lead,
  text,
  tall = false,
  snug = false,
}: {
  lead?: string;
  text: string;
  tall?: boolean;
  /** Only as high as its text, to leave room for everyone's names. */
  snug?: boolean;
}) {
  return (
    <div
      className={`inset-well relative flex flex-col items-center justify-center overflow-hidden px-4 text-center ${
        tall ? "min-h-64 flex-1 py-4" : snug ? "min-h-[17svh] shrink-0 py-3" : "min-h-[clamp(9.5rem,25svh,14rem)] shrink-0 py-4"
      }`}
    >
      {lead && <p className="font-medium text-ink-soft">{lead}</p>}
      <AnimatePresence mode="popLayout" initial={false}>
        <m.h2
          key={text}
          initial={{ opacity: 0, y: 14, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -14 }}
          transition={{ type: "spring", stiffness: 380, damping: 26 }}
          className={`${snug ? "mt-1" : "mt-2"} max-w-full text-balance break-words font-display ${fitPromptClass(text)} font-semibold leading-tight tracking-[-0.04em]`}
        >
          {text}
        </m.h2>
      </AnimatePresence>
    </div>
  );
}

/** Everyone's name as a key. Past eight, three narrow columns keep it on the screen. */
export function PlayerGrid({
  players,
  picked,
  onPick,
  aside,
  labelFor,
  skipId,
}: {
  players: { id: string; name: string }[];
  picked: string[];
  onPick: (id: string) => void;
  /** Something small after the name, like fingers left. */
  aside?: (id: string) => ReactNode;
  labelFor?: (id: string) => string;
  /** Leaves someone out, but everyone keeps their own face. */
  skipId?: string;
}) {
  const crowded = players.length > 8;
  return (
    <ul className={`grid gap-2 ${crowded ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-3"}`}>
      {players.map((p, i) =>
        p.id === skipId ? null : (
          <li key={p.id} className="min-w-0">
            <button
              type="button"
              aria-pressed={picked.includes(p.id)}
              aria-label={labelFor?.(p.id)}
              onClick={() => onPick(p.id)}
              className={`keycap tone-white h-12 w-full ${crowded ? "gap-1 px-2.5 text-xs sm:text-sm" : "gap-2 px-2 text-sm"}`}
            >
              <Face kind={seatKind(i)} className={`play-face-sm ${crowded ? "max-sm:hidden" : ""}`} />
              <span className="min-w-0 flex-1 truncate text-left">{p.name}</span>
              {aside && (
                <span className="shrink-0 pr-1 font-display font-semibold tabular-nums opacity-75">{aside(p.id)}</span>
              )}
            </button>
          </li>
        ),
      )}
    </ul>
  );
}

/** One big button with an optional small one beside it, always in reach. */
export function ActionBar({
  onSide,
  side,
  onMain,
  mainDisabled = false,
  children,
}: {
  side?: string;
  onSide?: () => void;
  onMain: () => void;
  mainDisabled?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="sticky bottom-3 z-[5] mt-auto flex gap-2">
      {side && onSide && (
        <button type="button" onClick={onSide} className="btn tone-white min-h-14 shrink-0 px-5">
          {side}
        </button>
      )}
      <button
        type="button"
        disabled={mainDisabled}
        onClick={onMain}
        className="btn tone-game min-h-14 min-w-0 flex-1 text-lg"
      >
        {children}
      </button>
    </div>
  );
}

/** A folded list at the end of a game. */
export function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="inset-well group p-4">
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-bold [&::-webkit-details-marker]:hidden">
        <span className="inline-block transition-transform group-open:rotate-90">▸</span> {title}
      </summary>
      <ul className="mt-3 flex flex-col gap-3 text-sm">{children}</ul>
    </details>
  );
}

export function AgainButtons({ onAgain, onSetup }: { onAgain: () => void; onSetup: () => void }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <button type="button" onClick={onAgain} className="btn tone-game min-h-14 text-lg">
        Play again
      </button>
      <button type="button" onClick={onSetup} className="btn tone-white min-h-14">
        Change players & settings
      </button>
    </div>
  );
}
