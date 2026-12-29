import { create } from "zustand";
import { persist } from "zustand/middleware";

import { likelyBank } from "@/lib/likely/prompts";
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
 * card   → a prompt is up; everyone gets ready to point
 * point  → 3, 2, 1, and then who got the most fingers
 * vote   → the phone goes round, one secret vote each
 * result → who it is
 */
export type Phase = "setup" | "card" | "point" | "vote" | "result" | "gameover";

/** Everyone points at once, votes in secret, or just reads the cards. */
export type Mode = "point" | "secret" | "cards";

export interface Settings extends PromptSettings {
  mode: Mode;
  /** How many cards to play; null = until they stop. */
  cards: 10 | 20 | null;
}

export interface CardRecord {
  text: string;
  /** Whoever got the most, or everyone level at the top. */
  winners: string[];
  /** Who each secret vote was for, in no particular order. */
  votes: string[];
}

interface LikelyState extends PlayerActions {
  phase: Phase;
  players: Player[];
  settings: Settings;
  card: PromptCard | null;
  /** Pointing: who got the most fingers. */
  picked: string[];
  /** Secret votes so far, one per player in seating order. */
  votes: string[];
  history: CardRecord[];
  played: string[];
  notice: string | null;
  muted: boolean;

  updateSettings: (patch: Partial<Settings>) => void;
  togglePack: (id: string) => void;
  setCustom: (lines: string[]) => void;
  resetPlayed: () => void;
  startGame: () => void;

  skip: () => void;
  /** Everyone's ready: count down, or start passing the phone. */
  begin: () => void;
  togglePicked: (id: string) => void;
  castVote: (id: string) => void;
  showResult: () => void;
  /** Back to counting fingers, or voting again from the start. */
  redo: () => void;
  next: () => void;
  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
}

const defaultSettings: Settings = { mode: "point", cards: 10, ...defaultPrompts(likelyBank) };

// ------------------------------------------------------------------ helpers

export const votesFor = (votes: string[], id: string) => votes.filter((v) => v === id).length;

type Round = Pick<LikelyState, "settings" | "players" | "picked" | "votes">;

/** Who this card goes to: the most votes, or the most fingers. */
export function winnersOf({ settings, players, picked, votes }: Round) {
  if (settings.mode !== "secret") return players.map((p) => p.id).filter((id) => picked.includes(id));
  const most = Math.max(0, ...players.map((p) => votesFor(votes, p.id)));
  return most === 0 ? [] : players.map((p) => p.id).filter((id) => votesFor(votes, id) === most);
}

/** Whose turn it is to vote. */
export const voter = (s: Pick<LikelyState, "players" | "votes">): Player | undefined =>
  s.players[s.votes.length];

export const titlesOf = (history: CardRecord[], id: string) =>
  history.filter((h) => h.winners.includes(id)).map((h) => h.text);

export const isLastCard = (s: Pick<LikelyState, "settings" | "history">) =>
  s.settings.cards !== null && s.history.length + 1 >= s.settings.cards;

const record = (s: Round, card: PromptCard): CardRecord => ({
  text: card.text,
  winners: winnersOf(s),
  // Sorted, so the saved game can't tell you who voted for whom.
  votes: [...s.votes].sort(),
});

const clear = { picked: [], votes: [] };
const over = { phase: "gameover" as const, card: null, notice: null, ...clear };
const deal = (settings: Settings, played: string[]) => ({
  ...drawPrompt(likelyBank, settings, played),
  ...clear,
});

// ------------------------------------------------------------------ store

export const useLikely = create<LikelyState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      players: makePlayers(4),
      settings: defaultSettings,
      card: null,
      ...clear,
      history: [],
      played: [],
      notice: null,
      muted: false,

      ...playerActions(set, MIN_PLAYERS, MAX_PLAYERS),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      togglePack: (id) => set((s) => ({ settings: togglePack(s.settings, id) })),
      setCustom: (lines) => set((s) => ({ settings: withCustom(likelyBank, s.settings, lines) })),
      resetPlayed: () => set({ played: [] }),

      startGame: () => {
        const s = get();
        const dealt = deal(s.settings, s.played);
        if (!dealt.card) return;
        set({ ...dealt, phase: "card", players: namedPlayers(s.players), history: [] });
      },

      skip: () => set((s) => (s.phase === "card" ? deal(s.settings, s.played) : s)),
      begin: () =>
        set((s) => {
          if (s.phase !== "card" || s.settings.mode === "cards") return s;
          return { phase: s.settings.mode === "secret" ? "vote" : "point", notice: null, ...clear };
        }),
      togglePicked: (id) =>
        set((s) => {
          if (s.phase !== "point" || !s.players.some((p) => p.id === id)) return s;
          return { picked: s.picked.includes(id) ? s.picked.filter((p) => p !== id) : [...s.picked, id] };
        }),
      castVote: (id) =>
        set((s) => {
          if (s.phase !== "vote" || !s.players.some((p) => p.id === id)) return s;
          const votes = [...s.votes, id];
          return { votes, phase: votes.length >= s.players.length ? "result" : "vote" };
        }),
      showResult: () => set((s) => (s.phase === "point" ? { phase: "result" } : s)),
      redo: () =>
        set((s) => {
          if (s.phase !== "result") return s;
          return s.settings.mode === "secret" ? { phase: "vote", votes: [] } : { phase: "point" };
        }),

      next: () =>
        set((s) => {
          const ready = s.settings.mode === "cards" ? s.phase === "card" : s.phase === "result";
          if (!ready || !s.card) return s;
          const history = [...s.history, record(s, s.card)];
          if (isLastCard(s)) return { ...over, history };
          return { ...deal(s.settings, s.played), history, phase: "card" };
        }),

      endGame: () => {
        // A card that's been decided still counts.
        const s = get();
        if (s.phase === "setup" || s.phase === "gameover") return;
        const decided = s.phase === "result" || (s.phase === "card" && s.settings.mode === "cards");
        set({ ...over, history: decided && s.card ? [...s.history, record(s, s.card)] : s.history });
      },
      rematch: () => get().startGame(),
      newSetup: () => set({ ...over, phase: "setup", history: [] }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
    }),
    {
      name: STORAGE_KEYS.likely,
      version: 1,
      // Rehydrated manually after mount so server and client HTML match.
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        players: s.players,
        settings: s.settings,
        card: s.card,
        picked: s.picked,
        votes: s.votes,
        history: s.history,
        played: s.played,
        muted: s.muted,
      }),
    },
  ),
);
