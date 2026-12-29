import { create } from "zustand";
import { persist } from "zustand/middleware";

import { freshPile, judge, type Card, type Direction, type Outcome } from "@/lib/hilo/cards";
import { makePlayers, namedPlayers, playerActions, type Player, type PlayerActions } from "@/lib/players";
import { STORAGE_KEYS } from "@/lib/storageKeys";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;

/**
 * play     → the player holding the phone guesses the next card
 * bust     → they got it wrong and take the pot
 * gameover → the cards ran out; whoever took the least wins
 */
export type Phase = "setup" | "play" | "bust" | "gameover";

export interface Settings {
  /** Right guesses in a row before you may pass the phone on. */
  need: 1 | 2 | 3;
  decks: 1 | 2 | 3;
  /** What the pot is made of. */
  stake: "sips" | "points";
}

export interface BustRecord {
  playerId: string;
  amount: number;
}

interface HiloState extends PlayerActions {
  phase: Phase;
  players: Player[];
  settings: Settings;
  /** Cards still face down, next one first. */
  pile: Card[];
  current: Card | null;
  /** The card before this one, shown small beside it. */
  previous: Card | null;
  turn: number;
  /** Right guesses this turn. */
  streak: number;
  /** What a wrong guess costs. Grows with every right one, even across players. */
  pot: number;
  last: Outcome | null;
  busts: BustRecord[];
  /** The longest run of right guesses in one turn. */
  best: { playerId: string; streak: number } | null;
  muted: boolean;

  updateSettings: (patch: Partial<Settings>) => void;
  startGame: () => void;
  guess: (direction: Direction) => void;
  passOn: () => void;
  next: () => void;
  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
}

const defaultSettings: Settings = { need: 2, decks: 1, stake: "sips" };

// ------------------------------------------------------------------ helpers

export const holder = (s: Pick<HiloState, "players" | "turn">): Player | undefined =>
  s.players[s.turn % Math.max(1, s.players.length)];
export const upNext = (s: Pick<HiloState, "players" | "turn">): Player | undefined =>
  s.players[(s.turn + 1) % Math.max(1, s.players.length)];

export const taken = (busts: BustRecord[], id: string) =>
  busts.reduce((n, b) => n + (b.playerId === id ? b.amount : 0), 0);

export const canPass = (s: Pick<HiloState, "phase" | "streak" | "settings">) =>
  s.phase === "play" && s.streak >= s.settings.need;

const fresh = {
  pile: [],
  current: null,
  previous: null,
  turn: 0,
  streak: 0,
  pot: 1,
  last: null,
  busts: [],
  best: null,
};

// ------------------------------------------------------------------ store

export const useHilo = create<HiloState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      players: makePlayers(4),
      settings: defaultSettings,
      ...fresh,
      muted: false,

      ...playerActions(set, MIN_PLAYERS, MAX_PLAYERS),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      startGame: () =>
        set((s) => {
          const [current, ...pile] = freshPile(s.settings.decks);
          return { ...fresh, phase: "play", players: namedPlayers(s.players), current, pile };
        }),

      guess: (direction) =>
        set((s) => {
          const player = holder(s);
          const [card, ...pile] = s.pile;
          if (s.phase !== "play" || !s.current || !card || !player) return s;
          if (direction !== "higher" && direction !== "lower") return s;
          const last = judge(s.current, card, direction);
          const drawn = { pile, previous: s.current, current: card, last };
          if (last !== "right") {
            const amount = last === "same" ? s.pot * 2 : s.pot;
            return { ...drawn, phase: "bust", busts: [...s.busts, { playerId: player.id, amount }] };
          }
          const streak = s.streak + 1;
          return {
            ...drawn,
            streak,
            pot: s.pot + 1,
            best: streak > (s.best?.streak ?? 0) ? { playerId: player.id, streak } : s.best,
            phase: pile.length === 0 ? "gameover" : "play",
          };
        }),

      passOn: () =>
        set((s) => (canPass(s) ? { turn: s.turn + 1, streak: 0, last: null } : s)),

      next: () =>
        set((s) => {
          if (s.phase !== "bust") return s;
          if (s.pile.length === 0) return { phase: "gameover" };
          return { phase: "play", turn: s.turn + 1, streak: 0, pot: 1, last: null };
        }),

      endGame: () => set((s) => (s.phase === "setup" ? s : { phase: "gameover" })),
      rematch: () => get().startGame(),
      newSetup: () => set({ phase: "setup", ...fresh }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
    }),
    {
      name: STORAGE_KEYS.hilo,
      version: 1,
      // Rehydrated manually after mount so server and client HTML match.
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        players: s.players,
        settings: s.settings,
        pile: s.pile,
        current: s.current,
        previous: s.previous,
        turn: s.turn,
        streak: s.streak,
        pot: s.pot,
        last: s.last,
        busts: s.busts,
        best: s.best,
        muted: s.muted,
      }),
    },
  ),
);
