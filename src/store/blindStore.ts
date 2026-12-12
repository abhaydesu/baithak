import { create } from "zustand";
import { persist } from "zustand/middleware";

import { blindPacks, shuffle, topicsIn, type BlindTopic } from "@/lib/blind/topics";
import { STORAGE_KEYS } from "@/lib/storageKeys";

/**
 * setup → ranking (things come up one at a time) → done (the finished list)
 * → ranking (next topic) … → gameover (every list from the night)
 */
export type Phase = "setup" | "ranking" | "done" | "gameover";

/** together = the room agrees on every slot; turns = players take turns placing. */
export type Mode = "together" | "turns";

export interface Settings {
  /** How many things to rank each round. */
  size: 5 | 10;
  packs: string[];
  mode: Mode;
  players: string[];
}

export interface Round {
  topicId: string;
  title: string;
  best: string;
  worst: string;
  /** The things, in the order they come up. */
  queue: string[];
  /** slots[0] is #1. null = still empty. */
  slots: (string | null)[];
  /** How many have been placed so far. */
  placed: number;
}

export interface FinishedRound {
  title: string;
  best: string;
  worst: string;
  slots: string[];
}

interface BlindState {
  phase: Phase;
  settings: Settings;
  round: Round | null;
  history: FinishedRound[];
  /** Which slot the last placement went into, for one-step undo. */
  lastSlot: number | null;
  /** Topics already used, across games, so they don't repeat. */
  played: string[];
  /** Placements across the whole game, to rotate whose turn it is. */
  turnCount: number;
  notice: string | null;
  muted: boolean;

  // setup
  updateSettings: (patch: Partial<Settings>) => void;
  togglePack: (id: string) => void;
  setPlayers: (players: string[]) => void;
  resetPlayed: () => void;
  startGame: () => void;

  // play
  place: (slot: number) => void;
  undo: () => void;
  skipTopic: () => void;
  nextRound: () => void;

  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
  dismissNotice: () => void;
}

export const defaultSettings: Settings = {
  size: 10,
  packs: blindPacks.map((p) => p.id),
  mode: "together",
  players: [],
};

/** Whose turn it is to place, in "take turns" mode. */
export function placer(state: Pick<BlindState, "settings" | "turnCount">) {
  const { players, mode } = state.settings;
  if (mode !== "turns" || players.length === 0) return null;
  return players[state.turnCount % players.length];
}

/** The thing waiting to be placed, if any. */
export const upNext = (round: Round | null) =>
  round && round.placed < round.queue.length ? round.queue[round.placed] : null;

function newRound(state: Pick<BlindState, "settings" | "played">) {
  const pool = topicsIn(state.settings.packs);
  let played = state.played;
  let notice: string | null = null;
  let fresh = pool.filter((t) => !played.includes(t.id));
  if (fresh.length === 0) {
    const ids = new Set(pool.map((t) => t.id));
    played = played.filter((id) => !ids.has(id));
    fresh = pool;
    notice = "You've ranked every topic in these packs, so they're back in the mix.";
  }
  const topic: BlindTopic | undefined = shuffle(fresh)[0];
  if (!topic) return null;
  const size = state.settings.size;
  const round: Round = {
    topicId: topic.id,
    title: topic.title,
    best: topic.best,
    worst: topic.worst,
    queue: shuffle(topic.items).slice(0, size),
    slots: Array.from({ length: Math.min(size, topic.items.length) }, () => null),
    placed: 0,
  };
  return { round, played: [...played, topic.id], notice };
}

function finished(round: Round): FinishedRound {
  return {
    title: round.title,
    best: round.best,
    worst: round.worst,
    slots: round.slots.map((s) => s ?? "—"),
  };
}

export const useBlind = create<BlindState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      settings: defaultSettings,
      round: null,
      history: [],
      lastSlot: null,
      played: [],
      turnCount: 0,
      notice: null,
      muted: false,

      updateSettings: (patch) =>
        set((s) => {
          const settings = { ...s.settings, ...patch };
          if (settings.size !== 5 && settings.size !== 10) return s;
          if (!Array.isArray(settings.packs) || settings.packs.length === 0) return s;
          return { settings };
        }),
      togglePack: (id) =>
        set((s) => {
          const has = s.settings.packs.includes(id);
          if (has && s.settings.packs.length === 1) return s;
          if (!has && !blindPacks.some((p) => p.id === id)) return s;
          const packs = has ? s.settings.packs.filter((p) => p !== id) : [...s.settings.packs, id];
          return { settings: { ...s.settings, packs } };
        }),
      setPlayers: (players) =>
        set((s) =>
          Array.isArray(players)
            ? { settings: { ...s.settings, players: players.filter((p) => typeof p === "string") } }
            : s,
        ),
      resetPlayed: () => set({ played: [] }),

      startGame: () =>
        set((s) => {
          const next = newRound(s);
          if (!next) return s;
          return { phase: "ranking", history: [], turnCount: 0, lastSlot: null, ...next };
        }),

      place: (slot) =>
        set((s) => {
          const round = s.round;
          const item = upNext(round);
          if (s.phase !== "ranking" || !round || !item) return s;
          if (!Number.isInteger(slot) || slot < 0 || slot >= round.slots.length) return s;
          if (round.slots[slot] !== null) return s;
          const slots = round.slots.map((v, i) => (i === slot ? item : v));
          const placed = round.placed + 1;
          return {
            round: { ...round, slots, placed },
            lastSlot: slot,
            turnCount: s.turnCount + 1,
            phase: placed >= round.slots.length ? "done" : "ranking",
          };
        }),

      undo: () =>
        set((s) => {
          const round = s.round;
          if (!round || s.lastSlot === null || round.placed === 0) return s;
          if (s.phase !== "ranking" && s.phase !== "done") return s;
          return {
            phase: "ranking",
            round: {
              ...round,
              slots: round.slots.map((v, i) => (i === s.lastSlot ? null : v)),
              placed: round.placed - 1,
            },
            lastSlot: null,
            turnCount: Math.max(0, s.turnCount - 1),
          };
        }),

      skipTopic: () =>
        set((s) => {
          if (s.phase !== "ranking" || !s.round || s.round.placed > 0) return s;
          const next = newRound(s);
          return next ? { ...next, lastSlot: null } : s;
        }),

      nextRound: () =>
        set((s) => {
          if (s.phase !== "done" || !s.round) return s;
          const next = newRound(s);
          if (!next) return s;
          return {
            phase: "ranking",
            history: [...s.history, finished(s.round)],
            lastSlot: null,
            ...next,
          };
        }),

      endGame: () =>
        set((s) => {
          if (s.phase === "setup" || s.phase === "gameover") return s;
          // A finished list still counts; a half-done one is dropped.
          const history = s.phase === "done" && s.round ? [...s.history, finished(s.round)] : s.history;
          return { phase: "gameover", history, round: null, lastSlot: null };
        }),
      rematch: () => get().startGame(),
      newSetup: () => set({ phase: "setup", round: null, history: [], lastSlot: null, notice: null }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
      dismissNotice: () => set({ notice: null }),
    }),
    {
      name: STORAGE_KEYS.blind,
      version: 1,
      // Rehydrated manually after mount so server and client HTML match.
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        settings: s.settings,
        round: s.round,
        history: s.history,
        lastSlot: s.lastSlot,
        played: s.played,
        turnCount: s.turnCount,
        muted: s.muted,
      }),
    },
  ),
);
