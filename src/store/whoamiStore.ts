import { create } from "zustand";
import { persist } from "zustand/middleware";

import { makePlayers, namedPlayers, playerActions, type Player, type PlayerActions } from "@/lib/players";
import { defaultPrompts, drawPrompt, togglePack, withCustom, type PromptSettings } from "@/lib/prompts";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import type { Hold } from "@/lib/whoami/hold";
import { nameBank } from "@/lib/whoami/names";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;

/**
 * ready    → the next player gets in place
 * play     → 3, 2, 1, then name after name until the clock runs out
 * review   → what they got, with a chance to fix it
 */
export type Phase = "setup" | "ready" | "play" | "review" | "gameover";

export interface Settings extends PromptSettings {
  seconds: 60 | 90 | 120;
  /** Turns each. */
  rounds: 1 | 2 | 3;
  /** Null until someone picks: a computer goes behind you, a phone on your forehead. */
  hold: Hold | null;
}

export interface Answer {
  name: string;
  right: boolean;
}

export interface TurnRecord {
  playerId: string;
  answers: Answer[];
}

interface WhoState extends PlayerActions {
  phase: Phase;
  players: Player[];
  settings: Settings;
  turn: number;
  /** The name up now. */
  name: string | null;
  /** When the turn runs out; null during the 3, 2, 1. */
  endsAt: number | null;
  answers: Answer[];
  history: TurnRecord[];
  played: string[];
  muted: boolean;

  updateSettings: (patch: Partial<Settings>) => void;
  togglePack: (id: string) => void;
  setCustom: (lines: string[]) => void;
  resetPlayed: () => void;
  startGame: () => void;

  /** They're in place: count down. */
  begin: () => void;
  /** The countdown is over: start the clock. */
  go: () => void;
  answer: (right: boolean) => void;
  finishTurn: () => void;
  /** Fix one in the review. */
  toggleAnswer: (index: number) => void;
  next: () => void;
  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
}

const defaultSettings: Settings = { seconds: 60, rounds: 2, hold: null, ...defaultPrompts(nameBank) };

// ------------------------------------------------------------------ helpers

export const guesser = (s: Pick<WhoState, "players" | "turn">): Player | undefined =>
  s.players[s.turn % Math.max(1, s.players.length)];

export const totalTurns = (s: Pick<WhoState, "players" | "settings">) => s.players.length * s.settings.rounds;

export const rightIn = (answers: Answer[]) => answers.filter((a) => a.right).length;

export const scoreOf = (history: TurnRecord[], id: string) =>
  history.reduce((n, h) => n + (h.playerId === id ? rightIn(h.answers) : 0), 0);

const clear = { name: null, endsAt: null, answers: [] };

const deal = (s: Pick<WhoState, "settings" | "played">) => {
  const { card, played } = drawPrompt(nameBank, s.settings, s.played);
  return { name: card?.text ?? null, played };
};

function withTurn(s: WhoState): TurnRecord[] {
  const player = guesser(s);
  return s.phase === "review" && player ? [...s.history, { playerId: player.id, answers: s.answers }] : s.history;
}

// ------------------------------------------------------------------ store

export const useWhoAmI = create<WhoState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      players: makePlayers(4),
      settings: defaultSettings,
      turn: 0,
      ...clear,
      history: [],
      played: [],
      muted: false,

      ...playerActions(set, MIN_PLAYERS, MAX_PLAYERS),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      togglePack: (id) => set((s) => ({ settings: togglePack(s.settings, id) })),
      setCustom: (lines) => set((s) => ({ settings: withCustom(nameBank, s.settings, lines) })),
      resetPlayed: () => set({ played: [] }),

      startGame: () =>
        set((s) => ({ ...clear, phase: "ready", players: namedPlayers(s.players), turn: 0, history: [] })),

      begin: () => set((s) => (s.phase === "ready" ? { ...clear, phase: "play" } : s)),
      go: () =>
        set((s) => {
          if (s.phase !== "play" || s.endsAt !== null) return s;
          const dealt = deal(s);
          return dealt.name ? { ...dealt, endsAt: Date.now() + s.settings.seconds * 1000 } : s;
        }),
      answer: (right) =>
        set((s) => {
          if (s.phase !== "play" || !s.name || s.endsAt === null || Date.now() >= s.endsAt) return s;
          return { answers: [...s.answers, { name: s.name, right: right === true }], ...deal(s) };
        }),
      finishTurn: () =>
        set((s) => {
          if (s.phase !== "play") return s;
          // The one still up goes on the list too: it's often shouted on the buzzer.
          const answers = s.name ? [...s.answers, { name: s.name, right: false }] : s.answers;
          return { phase: "review", answers, name: null, endsAt: null };
        }),
      toggleAnswer: (index) =>
        set((s) =>
          s.phase === "review"
            ? { answers: s.answers.map((a, i) => (i === index ? { ...a, right: !a.right } : a)) }
            : s,
        ),

      next: () =>
        set((s) => {
          if (s.phase !== "review") return s;
          const turn = s.turn + 1;
          return { ...clear, history: withTurn(s), turn, phase: turn >= totalTurns(s) ? "gameover" : "ready" };
        }),

      endGame: () => set((s) => (s.phase === "setup" ? s : { ...clear, history: withTurn(s), phase: "gameover" })),
      rematch: () => get().startGame(),
      newSetup: () => set({ ...clear, phase: "setup", turn: 0, history: [] }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
    }),
    {
      name: STORAGE_KEYS.whoami,
      version: 1,
      // Rehydrated manually after mount so server and client HTML match.
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        players: s.players,
        settings: s.settings,
        turn: s.turn,
        name: s.name,
        endsAt: s.endsAt,
        answers: s.answers,
        history: s.history,
        played: s.played,
        muted: s.muted,
      }),
    },
  ),
);
