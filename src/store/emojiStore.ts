import { create } from "zustand";
import { persist } from "zustand/middleware";

import { movieBank } from "@/lib/emoji/movies";
import { makePlayers, namedPlayers, playerActions, type Player, type PlayerActions } from "@/lib/players";
import { defaultPrompts, drawPrompt, togglePack, type PromptSettings } from "@/lib/prompts";
import { STORAGE_KEYS } from "@/lib/storageKeys";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;
/** Hints per movie; each one costs a point. */
export const MAX_HINTS = 2;
export const MAX_POINTS = 3;

/**
 * guess  → the emoji are up and everyone shouts
 * answer → the title, and who said it first
 */
export type Phase = "setup" | "guess" | "answer" | "gameover";

export interface Settings extends PromptSettings {
  /** Off = no names and no points. */
  scores: boolean;
  /** Time for each movie; null = no clock. */
  seconds: 30 | 60 | null;
  /** How many movies to play; null = until they stop. */
  movies: 10 | 20 | null;
}

export interface MovieRecord {
  title: string;
  /** Who got it first; null = nobody. */
  playerId: string | null;
  points: number;
}

interface EmojiState extends PlayerActions {
  phase: Phase;
  players: Player[];
  settings: Settings;
  title: string | null;
  /** Hints shown for this movie. */
  hints: number;
  endsAt: number | null;
  /** Who said it first, once the answer is up. */
  winnerId: string | null;
  history: MovieRecord[];
  played: string[];
  notice: string | null;
  muted: boolean;

  updateSettings: (patch: Partial<Settings>) => void;
  togglePack: (id: string) => void;
  resetPlayed: () => void;
  startGame: () => void;

  hint: () => void;
  showAnswer: () => void;
  /** Tap once to give it to them, again to take it back. */
  pickWinner: (id: string) => void;
  next: () => void;
  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
}

const defaultSettings: Settings = { scores: true, seconds: 60, movies: 10, ...defaultPrompts(movieBank) };

// ------------------------------------------------------------------ helpers

export const pointsFor = (hints: number) => Math.max(1, MAX_POINTS - hints);

export const scoreOf = (history: MovieRecord[], id: string) =>
  history.reduce((n, h) => n + (h.playerId === id ? h.points : 0), 0);

export const isLastMovie = (s: Pick<EmojiState, "settings" | "history">) =>
  s.settings.movies !== null && s.history.length + 1 >= s.settings.movies;

const clear = { title: null, hints: 0, endsAt: null, winnerId: null };

function deal(settings: Settings, played: string[]) {
  const { card, ...rest } = drawPrompt(movieBank, settings, played);
  return {
    ...rest,
    ...clear,
    title: card?.text ?? null,
    endsAt: settings.seconds ? Date.now() + settings.seconds * 1000 : null,
  };
}

function withMovie(s: EmojiState): MovieRecord[] {
  if (s.phase !== "answer" || !s.title) return s.history;
  return [...s.history, { title: s.title, playerId: s.winnerId, points: s.winnerId ? pointsFor(s.hints) : 0 }];
}

// ------------------------------------------------------------------ store

export const useEmoji = create<EmojiState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      players: makePlayers(4),
      settings: defaultSettings,
      ...clear,
      history: [],
      played: [],
      notice: null,
      muted: false,

      ...playerActions(set, MIN_PLAYERS, MAX_PLAYERS),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      togglePack: (id) => set((s) => ({ settings: togglePack(s.settings, id) })),
      resetPlayed: () => set({ played: [] }),

      startGame: () => {
        const s = get();
        const dealt = deal(s.settings, s.played);
        if (!dealt.title) return;
        set({ ...dealt, phase: "guess", players: namedPlayers(s.players), history: [] });
      },

      hint: () =>
        set((s) => (s.phase === "guess" && s.hints < MAX_HINTS ? { hints: s.hints + 1 } : s)),
      showAnswer: () =>
        set((s) => (s.phase === "guess" ? { phase: "answer", endsAt: null, notice: null } : s)),
      pickWinner: (id) =>
        set((s) => {
          if (s.phase !== "answer" || !s.settings.scores || !s.players.some((p) => p.id === id)) return s;
          return { winnerId: s.winnerId === id ? null : id };
        }),

      next: () =>
        set((s) => {
          if (s.phase !== "answer") return s;
          const history = withMovie(s);
          if (isLastMovie(s)) return { ...clear, history, phase: "gameover" };
          return { ...deal(s.settings, s.played), history, phase: "guess" };
        }),

      endGame: () =>
        set((s) =>
          s.phase === "setup" ? s : { ...clear, history: withMovie(s), phase: "gameover", notice: null },
        ),
      rematch: () => get().startGame(),
      newSetup: () => set({ ...clear, phase: "setup", history: [], notice: null }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
    }),
    {
      name: STORAGE_KEYS.emoji,
      version: 1,
      // Rehydrated manually after mount so server and client HTML match.
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        players: s.players,
        settings: s.settings,
        title: s.title,
        hints: s.hints,
        endsAt: s.endsAt,
        winnerId: s.winnerId,
        history: s.history,
        played: s.played,
        muted: s.muted,
      }),
    },
  ),
);
