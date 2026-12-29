import { create } from "zustand";
import { persist } from "zustand/middleware";

import { neverBank } from "@/lib/never/statements";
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
import { shuffle } from "@/lib/words/deck";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;

/**
 * card   → a statement is up; tap everyone who has done it
 * result → who owned up, and whose story it is
 */
export type Phase = "setup" | "card" | "result" | "gameover";

/**
 * fingers → everyone starts with 5 or 10 and loses one each time; the game
 *           ends when somebody runs out
 * sips    → no limit, the phone just counts
 * cards   → no names at all, one statement after another
 */
export type Mode = "fingers" | "sips" | "cards";

export interface Settings extends PromptSettings {
  mode: Mode;
  fingers: 5 | 10;
}

export interface CardRecord {
  text: string;
  /** Everyone who had done it. Always empty when only showing cards. */
  who: string[];
  tellerId: string | null;
}

interface NeverState extends PlayerActions {
  phase: Phase;
  players: Player[];
  settings: Settings;
  card: PromptCard | null;
  /** Tapped so far on this card. */
  picked: string[];
  /** Who has to tell the story behind this card. */
  tellerId: string | null;
  history: CardRecord[];
  /** Statements already seen, across games, so they don't repeat. */
  played: string[];
  notice: string | null;
  muted: boolean;

  updateSettings: (patch: Partial<Settings>) => void;
  togglePack: (id: string) => void;
  setCustom: (lines: string[]) => void;
  resetPlayed: () => void;
  startGame: () => void;

  togglePicked: (id: string) => void;
  /** Swaps the card without counting it. */
  skip: () => void;
  showResult: () => void;
  backToCard: () => void;
  next: () => void;
  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
}

const defaultSettings: Settings = {
  mode: "fingers",
  fingers: 10,
  ...defaultPrompts(neverBank),
};

// ------------------------------------------------------------------ helpers

type Tally = Pick<NeverState, "phase" | "history" | "picked">;

/** Things a player has owned up to, counting the card being shown as a result. */
export function doneCount(s: Tally, id: string) {
  const past = s.history.filter((h) => h.who.includes(id)).length;
  return past + (s.phase === "result" && s.picked.includes(id) ? 1 : 0);
}

export const fingersLeft = (s: Tally & Pick<NeverState, "settings">, id: string) =>
  Math.max(0, s.settings.fingers - doneCount(s, id));

/** Whoever has no fingers left, which ends the game. */
export const outOfFingers = (s: Tally & Pick<NeverState, "settings" | "players">) =>
  s.settings.mode === "fingers" ? s.players.filter((p) => fingersLeft(s, p.id) === 0) : [];

/** Someone who owned up, choosing first from whoever has told the fewest stories. */
function pickTeller(picked: string[], history: CardRecord[]) {
  const told = (id: string) => history.filter((h) => h.tellerId === id).length;
  const fewest = Math.min(...picked.map(told));
  return shuffle(picked.filter((id) => told(id) === fewest))[0] ?? null;
}

const record = (s: Pick<NeverState, "picked" | "tellerId">, card: PromptCard): CardRecord => ({
  text: card.text,
  who: s.picked,
  tellerId: s.tellerId,
});

const deal = (settings: Settings, played: string[]) => ({
  ...drawPrompt(neverBank, settings, played),
  picked: [],
  tellerId: null,
});

// ------------------------------------------------------------------ store

export const useNever = create<NeverState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      players: makePlayers(4),
      settings: defaultSettings,
      card: null,
      picked: [],
      tellerId: null,
      history: [],
      played: [],
      notice: null,
      muted: false,

      ...playerActions(set, MIN_PLAYERS, MAX_PLAYERS),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      togglePack: (id) => set((s) => ({ settings: togglePack(s.settings, id) })),
      setCustom: (lines) => set((s) => ({ settings: withCustom(neverBank, s.settings, lines) })),
      resetPlayed: () => set({ played: [] }),

      startGame: () => {
        const s = get();
        const dealt = deal(s.settings, s.played);
        if (!dealt.card) return;
        set({
          ...dealt,
          phase: "card",
          players: namedPlayers(s.players),
          history: [],
        });
      },

      togglePicked: (id) =>
        set((s) => {
          if (s.phase !== "card" || !s.players.some((p) => p.id === id)) return s;
          return {
            picked: s.picked.includes(id) ? s.picked.filter((p) => p !== id) : [...s.picked, id],
          };
        }),
      skip: () => set((s) => (s.phase === "card" ? deal(s.settings, s.played) : s)),
      showResult: () =>
        set((s) => {
          if (s.phase !== "card" || s.settings.mode === "cards") return s;
          return { phase: "result", tellerId: pickTeller(s.picked, s.history), notice: null };
        }),
      backToCard: () => set((s) => (s.phase === "result" ? { phase: "card", tellerId: null } : s)),

      next: () =>
        set((s) => {
          const ready = s.settings.mode === "cards" ? s.phase === "card" : s.phase === "result";
          if (!ready || !s.card) return s;
          const history = [...s.history, record(s, s.card)];
          if (outOfFingers(s).length > 0) {
            return { history, phase: "gameover", card: null, picked: [], tellerId: null };
          }
          return { ...deal(s.settings, s.played), history, phase: "card" };
        }),

      endGame: () => {
        // A card that's been answered still counts.
        const s = get();
        if (s.phase === "setup") return;
        const answered = s.phase === "result" || (s.phase === "card" && s.settings.mode === "cards");
        const history = answered && s.card ? [...s.history, record(s, s.card)] : s.history;
        set({ history, phase: "gameover", card: null, picked: [], tellerId: null, notice: null });
      },
      rematch: () => get().startGame(),
      newSetup: () =>
        set({ phase: "setup", card: null, picked: [], tellerId: null, history: [], notice: null }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
    }),
    {
      name: STORAGE_KEYS.never,
      version: 1,
      // Rehydrated manually after mount so server and client HTML match.
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        players: s.players,
        settings: s.settings,
        card: s.card,
        picked: s.picked,
        tellerId: s.tellerId,
        history: s.history,
        played: s.played,
        muted: s.muted,
      }),
    },
  ),
);
