import { create } from "zustand";
import { persist } from "zustand/middleware";

import { paranoiaBank } from "@/lib/paranoia/questions";
import { makePlayers, namedPlayers, playerActions, type Player, type PlayerActions } from "@/lib/players";
import {
  defaultPrompts,
  drawPrompt,
  togglePack,
  withCustom,
  type PromptCard,
  type PromptSettings,
} from "@/lib/prompts";
import { STORAGE_KEYS } from "@/lib/storageKeys";

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;

/**
 * handoff  → the phone goes to whoever answers next
 * question → only they read it, and they say a name out loud
 * call     → the person they named calls heads or tails
 * reveal   → called it right: everyone sees the question. Wrong: nobody does
 */
export type Phase = "setup" | "handoff" | "question" | "call" | "reveal" | "gameover";
export type Side = "heads" | "tails";

export interface Settings extends PromptSettings {
  /** Times each player answers a question. */
  rounds: number;
  /** After a wrong call, they can take a sip or a dare to find out anyway. */
  payToKnow: boolean;
}

export interface TurnRecord {
  askedId: string;
  namedId: string;
  /** Null when it stayed secret, so nobody can look it up afterwards. */
  question: string | null;
}

interface ParanoiaState extends PlayerActions {
  phase: Phase;
  players: Player[];
  settings: Settings;
  turn: number;
  card: PromptCard | null;
  namedId: string | null;
  /** What they called, and how the coin landed. */
  called: Side | null;
  coin: Side | null;
  paid: boolean;
  history: TurnRecord[];
  played: string[];
  notice: string | null;
  muted: boolean;

  updateSettings: (patch: Partial<Settings>) => void;
  togglePack: (id: string) => void;
  setCustom: (lines: string[]) => void;
  resetPlayed: () => void;
  startGame: () => void;

  showQuestion: () => void;
  skip: () => void;
  nameSomeone: (id: string) => void;
  callCoin: (side: Side) => void;
  payUp: () => void;
  next: () => void;
  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
}

const defaultSettings: Settings = { rounds: 2, payToKnow: true, ...defaultPrompts(paranoiaBank) };

// ------------------------------------------------------------------ helpers

type Seats = Pick<ParanoiaState, "players" | "turn">;

/** Who reads this turn's question. */
export const asked = (s: Seats): Player | undefined => s.players[s.turn % Math.max(1, s.players.length)];

export const totalTurns = (s: Pick<ParanoiaState, "players" | "settings">) =>
  s.players.length * s.settings.rounds;

/** Whether the whole room gets to see the question. */
export const isOut = (s: Pick<ParanoiaState, "called" | "coin" | "paid">) =>
  s.paid || (s.coin !== null && s.called === s.coin);

export const timesNamed = (history: TurnRecord[], id: string) => history.filter((h) => h.namedId === id).length;

const clear = { card: null, namedId: null, called: null, coin: null, paid: false };

function withTurn(s: ParanoiaState): TurnRecord[] {
  const askedId = asked(s)?.id;
  if (s.phase !== "reveal" || !askedId || !s.namedId || !s.card) return s.history;
  return [...s.history, { askedId, namedId: s.namedId, question: isOut(s) ? s.card.text : null }];
}

// ------------------------------------------------------------------ store

export const useParanoia = create<ParanoiaState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      players: makePlayers(4),
      settings: defaultSettings,
      turn: 0,
      ...clear,
      history: [],
      played: [],
      notice: null,
      muted: false,

      ...playerActions(set, MIN_PLAYERS, MAX_PLAYERS),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      togglePack: (id) => set((s) => ({ settings: togglePack(s.settings, id) })),
      setCustom: (lines) => set((s) => ({ settings: withCustom(paranoiaBank, s.settings, lines) })),
      resetPlayed: () => set({ played: [] }),

      startGame: () =>
        set((s) => ({
          ...clear,
          phase: "handoff",
          players: namedPlayers(s.players),
          turn: 0,
          history: [],
          notice: null,
        })),

      // Dealt on opening, so the question isn't sitting there during the handoff.
      showQuestion: () =>
        set((s) => {
          if (s.phase !== "handoff") return s;
          const dealt = drawPrompt(paranoiaBank, s.settings, s.played);
          return dealt.card ? { ...clear, ...dealt, phase: "question" } : s;
        }),
      skip: () =>
        set((s) => (s.phase === "question" ? drawPrompt(paranoiaBank, s.settings, s.played) : s)),
      nameSomeone: (id) =>
        set((s) => {
          if (s.phase !== "question" || id === asked(s)?.id || !s.players.some((p) => p.id === id)) return s;
          return { phase: "call", namedId: id, notice: null };
        }),
      callCoin: (side) =>
        set((s) => {
          if (s.phase !== "call" || (side !== "heads" && side !== "tails")) return s;
          return { phase: "reveal", called: side, coin: Math.random() < 0.5 ? "heads" : "tails" };
        }),
      payUp: () =>
        set((s) => (s.phase === "reveal" && s.settings.payToKnow && !isOut(s) ? { paid: true } : s)),

      next: () =>
        set((s) => {
          if (s.phase !== "reveal") return s;
          const turn = s.turn + 1;
          return {
            ...clear,
            history: withTurn(s),
            turn,
            phase: turn >= totalTurns(s) ? "gameover" : "handoff",
          };
        }),

      endGame: () =>
        set((s) =>
          s.phase === "setup" ? s : { ...clear, history: withTurn(s), phase: "gameover", notice: null },
        ),
      rematch: () => get().startGame(),
      newSetup: () => set({ ...clear, phase: "setup", turn: 0, history: [], notice: null }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
    }),
    {
      name: STORAGE_KEYS.paranoia,
      version: 1,
      // Rehydrated manually after mount so server and client HTML match.
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        players: s.players,
        settings: s.settings,
        turn: s.turn,
        card: s.card,
        namedId: s.namedId,
        called: s.called,
        coin: s.coin,
        paid: s.paid,
        history: s.history,
        played: s.played,
        muted: s.muted,
      }),
    },
  ),
);
