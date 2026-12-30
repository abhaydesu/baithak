import { create } from "zustand";
import { persist } from "zustand/middleware";

import { freshPile, type Card } from "@/lib/hilo/cards";
import { CATEGORY_IDEAS, RHYME_STARTERS, type Stake } from "@/lib/kingsCup/rules";
import { makePlayers, namedPlayers, playerActions, type Player, type PlayerActions } from "@/lib/players";
import { STORAGE_KEYS } from "@/lib/storageKeys";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;

/**
 * draw     → tap the deck to flip the next card
 * card     → the card and its rule are on screen (with mate/rule helpers)
 * gameover → the 4th King was drawn (classic) or all 52 cards ran out
 */
export type Phase = "setup" | "draw" | "card" | "gameover";
export type EndMode = "fourth-king" | "full-deck";

export interface Settings {
  stake: Stake;
  endMode: EndMode;
  withNames: boolean;
}

export interface HouseRule {
  id: string;
  text: string;
  authorId: string | null;
}

export interface MatePair {
  aId: string;
  bId: string;
}

export interface KingDraw {
  playerId: string | null;
  card: Card;
}

interface KingsCupState extends PlayerActions {
  phase: Phase;
  players: Player[];
  settings: Settings;
  pile: Card[];
  current: Card | null;
  previous: Card | null;
  turn: number;
  drawnCount: number;
  kings: KingDraw[];
  questionMasterId: string | null;
  rules: HouseRule[];
  mates: MatePair[];
  ideaIndex: number;
  ruleAddedForTurn: boolean;
  matePickedForTurn: boolean;
  muted: boolean;

  updateSettings: (patch: Partial<Settings>) => void;
  startGame: () => void;
  drawCard: () => void;
  pickMate: (targetId: string) => void;
  addRule: (text: string) => void;
  removeRule: (id: string) => void;
  nextIdea: () => void;
  nextTurn: () => void;
  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
}

const defaultSettings: Settings = {
  stake: "sips",
  endMode: "fourth-king",
  withNames: true,
};

let ruleCounter = 0;

// ------------------------------------------------------------------ helpers

export const drawer = (s: Pick<KingsCupState, "players" | "turn" | "settings">): Player | undefined =>
  s.settings.withNames ? s.players[s.turn % Math.max(1, s.players.length)] : undefined;

export const upNext = (s: Pick<KingsCupState, "players" | "turn" | "settings">): Player | undefined =>
  s.settings.withNames ? s.players[(s.turn + 1) % Math.max(1, s.players.length)] : undefined;

export const isFinalCard = (s: Pick<KingsCupState, "pile" | "kings" | "settings">) =>
  s.pile.length === 0 || (s.settings.endMode === "fourth-king" && s.kings.length >= 4);

const fresh = {
  pile: [] as Card[],
  current: null as Card | null,
  previous: null as Card | null,
  turn: 0,
  drawnCount: 0,
  kings: [] as KingDraw[],
  questionMasterId: null as string | null,
  rules: [] as HouseRule[],
  mates: [] as MatePair[],
  ideaIndex: 0,
  ruleAddedForTurn: false,
  matePickedForTurn: false,
};

// ------------------------------------------------------------------ store

export const useKingsCup = create<KingsCupState>()(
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
        set((s) => ({
          ...fresh,
          phase: "draw",
          players: namedPlayers(s.players),
          pile: freshPile(1),
        })),

      drawCard: () =>
        set((s) => {
          if (s.phase !== "draw") return s;
          const [card, ...pile] = s.pile;
          if (!card) return { phase: "gameover" };
          const active = drawer(s);
          const kings = card.rank === 13 ? [...s.kings, { playerId: active?.id ?? null, card }] : s.kings;
          const questionMasterId = card.rank === 12 ? (active?.id ?? null) : s.questionMasterId;
          const ideaSize = card.rank === 9 ? RHYME_STARTERS.length : CATEGORY_IDEAS.length;
          return {
            phase: "card",
            pile,
            previous: s.current,
            current: card,
            drawnCount: s.drawnCount + 1,
            kings,
            questionMasterId,
            ideaIndex: Math.floor(Math.random() * ideaSize),
            ruleAddedForTurn: false,
            matePickedForTurn: false,
          };
        }),

      pickMate: (targetId) =>
        set((s) => {
          if (s.phase !== "card" || s.current?.rank !== 8 || !s.settings.withNames) return s;
          const active = drawer(s);
          if (!active || targetId === active.id || !s.players.some((p) => p.id === targetId)) return s;
          // One active mate per drawer; picking again replaces their mate.
          const others = s.mates.filter((m) => m.aId !== active.id);
          return {
            mates: [...others, { aId: active.id, bId: targetId }],
            matePickedForTurn: true,
          };
        }),

      addRule: (text) =>
        set((s) => {
          if (s.phase !== "card" || s.current?.rank !== 11 || s.ruleAddedForTurn) return s;
          if (typeof text !== "string") return s;
          const cleaned = text.trim().slice(0, 120);
          if (!cleaned) return s;
          ruleCounter += 1;
          const active = drawer(s);
          return {
            rules: [...s.rules, { id: `r-${Date.now().toString(36)}-${ruleCounter}`, text: cleaned, authorId: active?.id ?? null }],
            ruleAddedForTurn: true,
          };
        }),

      removeRule: (id) =>
        set((s) => ({ rules: s.rules.filter((r) => r.id !== id) })),

      nextIdea: () =>
        set((s) => (s.phase === "card" ? { ideaIndex: s.ideaIndex + 1 } : s)),

      nextTurn: () =>
        set((s) => {
          if (s.phase !== "card") return s;
          if (isFinalCard(s)) return { phase: "gameover" };
          return { phase: "draw", turn: s.turn + 1 };
        }),

      endGame: () => set((s) => (s.phase === "setup" ? s : { phase: "gameover" })),
      rematch: () => get().startGame(),
      newSetup: () => set({ ...fresh, phase: "setup" }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
    }),
    {
      name: STORAGE_KEYS.kingsCup,
      version: 1,
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        players: s.players,
        settings: s.settings,
        pile: s.pile,
        current: s.current,
        previous: s.previous,
        turn: s.turn,
        drawnCount: s.drawnCount,
        kings: s.kings,
        questionMasterId: s.questionMasterId,
        rules: s.rules,
        mates: s.mates,
        ideaIndex: s.ideaIndex,
        ruleAddedForTurn: s.ruleAddedForTurn,
        matePickedForTurn: s.matePickedForTurn,
        muted: s.muted,
      }),
    },
  ),
);
