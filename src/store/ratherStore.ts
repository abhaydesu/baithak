import { create } from "zustand";
import { persist } from "zustand/middleware";

import { makePlayers, namedPlayers, playerActions, type Player, type PlayerActions } from "@/lib/players";
import {
  defaultPrompts,
  drawPrompt,
  togglePack,
  withCustom,
  type PromptCard,
  type PromptSettings,
} from "@/lib/prompts";
import { ratherBank } from "@/lib/rather/prompts";
import { STORAGE_KEYS } from "@/lib/storageKeys";

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const SPEECH_MS = 30_000;

/**
 * card   → two choices are up; everyone makes up their mind
 * sides  → 3, 2, 1, and who went where
 * speak  → debate only: one speaker from each side, one after the other
 * switch → debate only: who changed their mind
 * result → the smaller side pays, or the better speaker scores
 */
export type Phase = "setup" | "card" | "sides" | "speak" | "switch" | "result" | "gameover";

/** The smaller side pays, two people argue it out, or just the cards. */
export type Mode = "quick" | "debate" | "cards";

export interface Settings extends PromptSettings {
  mode: Mode;
  /** How many cards to play; null = until they stop. */
  cards: 10 | 20 | null;
}

export interface CardRecord {
  text: string;
  /** Everyone who chose the first one. The rest chose the second. */
  first: string[];
  /** Who argued for the first and the second, if there was a debate. */
  speakers: [string, string] | null;
  /** Who changed sides after listening. */
  switched: string[];
}

interface RatherState extends PlayerActions {
  phase: Phase;
  players: Player[];
  settings: Settings;
  card: PromptCard | null;
  first: string[];
  speakers: [string, string] | null;
  /** Whose speech it is: 0 for the first choice, 1 for the second. */
  speech: 0 | 1;
  /** When the speech runs out; null = not started. */
  endsAt: number | null;
  switched: string[];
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
  begin: () => void;
  toggleSide: (id: string) => void;
  /** Everyone's on a side: on to the debate, or straight to the result. */
  lockSides: () => void;
  startSpeech: () => void;
  endSpeech: () => void;
  toggleSwitched: (id: string) => void;
  showResult: () => void;
  /** Back to fix who went where. */
  redo: () => void;
  next: () => void;
  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
}

const defaultSettings: Settings = { mode: "quick", cards: 10, ...defaultPrompts(ratherBank) };

// ------------------------------------------------------------------ helpers

type Sides = Pick<CardRecord, "first">;

export const secondOf = (players: Player[], { first }: Sides) =>
  players.map((p) => p.id).filter((id) => !first.includes(id));

/** Who pays: the smaller side, everyone when it's level, nobody when all agree. */
export function payers(players: Player[], sides: Sides): string[] {
  const second = secondOf(players, sides);
  const { first } = sides;
  if (!first.length || !second.length) return [];
  if (first.length === second.length) return players.map((p) => p.id);
  return first.length < second.length ? first : second;
}

/** Minds changed by whoever spoke for this side (0 = the first choice). */
export const convertsTo = (record: Pick<CardRecord, "first" | "switched">, side: 0 | 1) =>
  record.switched.filter((id) => record.first.includes(id) === (side === 1)).length;

export const timesPaid = (players: Player[], history: CardRecord[], id: string) =>
  history.filter((h) => payers(players, h).includes(id)).length;

export const mindsChanged = (history: CardRecord[], id: string) =>
  history.reduce((n, h) => {
    const side = h.speakers?.indexOf(id) ?? -1;
    return side < 0 ? n : n + convertsTo(h, side as 0 | 1);
  }, 0);

/** The two who chose the same thing most often, and the two who hardly ever did. */
export function pairs(players: Player[], history: CardRecord[]) {
  const all = players.flatMap((a, i) =>
    players.slice(i + 1).map((b) => ({
      ids: [a.id, b.id] as [string, string],
      same: history.filter((h) => h.first.includes(a.id) === h.first.includes(b.id)).length,
    })),
  );
  if (!all.length || history.length < 3) return null;
  const alike = all.reduce((best, p) => (p.same > best.same ? p : best));
  const apart = all.reduce((best, p) => (p.same < best.same ? p : best));
  return alike.same === apart.same ? null : { alike, apart };
}

export const isLastCard = (s: Pick<RatherState, "settings" | "history">) =>
  s.settings.cards !== null && s.history.length + 1 >= s.settings.cards;

/** The one on this side who has spoken the least; first in the circle if level. */
function pickSpeaker(ids: string[], history: CardRecord[]) {
  const spoken = (id: string) => history.filter((h) => h.speakers?.includes(id)).length;
  return ids.reduce((best, id) => (spoken(id) < spoken(best) ? id : best));
}

const clear = { first: [], speakers: null, speech: 0 as const, endsAt: null, switched: [] };
const over = { phase: "gameover" as const, card: null, notice: null, ...clear };
const deal = (settings: Settings, played: string[]) => ({
  ...drawPrompt(ratherBank, settings, played),
  ...clear,
});
const record = (s: RatherState, card: PromptCard): CardRecord => ({
  text: card.text,
  first: s.first,
  speakers: s.speakers,
  switched: s.switched,
});
const flip = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);

// ------------------------------------------------------------------ store

export const useRather = create<RatherState>()(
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
      setCustom: (lines) => set((s) => ({ settings: withCustom(ratherBank, s.settings, lines) })),
      resetPlayed: () => set({ played: [] }),

      startGame: () => {
        const s = get();
        const dealt = deal(s.settings, s.played);
        if (!dealt.card) return;
        set({ ...dealt, phase: "card", players: namedPlayers(s.players), history: [] });
      },

      skip: () => set((s) => (s.phase === "card" ? deal(s.settings, s.played) : s)),
      begin: () =>
        set((s) =>
          s.phase === "card" && s.settings.mode !== "cards" ? { phase: "sides", notice: null, ...clear } : s,
        ),
      toggleSide: (id) =>
        set((s) => (s.phase === "sides" && s.players.some((p) => p.id === id) ? { first: flip(s.first, id) } : s)),
      lockSides: () =>
        set((s) => {
          if (s.phase !== "sides") return s;
          const second = secondOf(s.players, s);
          // Nothing to argue about when everyone agrees.
          if (s.settings.mode !== "debate" || !s.first.length || !second.length) return { phase: "result" };
          return {
            phase: "speak",
            speakers: [pickSpeaker(s.players.map((p) => p.id).filter((id) => s.first.includes(id)), s.history), pickSpeaker(second, s.history)],
            speech: 0,
            endsAt: null,
          };
        }),
      startSpeech: () =>
        set((s) => (s.phase === "speak" && s.endsAt === null ? { endsAt: Date.now() + SPEECH_MS } : s)),
      endSpeech: () =>
        set((s) => {
          if (s.phase !== "speak") return s;
          return s.speech === 0 ? { speech: 1, endsAt: null } : { phase: "switch", endsAt: null };
        }),
      toggleSwitched: (id) =>
        set((s) => {
          // Nobody can talk themselves out of their own side.
          if (s.phase !== "switch" || s.speakers?.includes(id) || !s.players.some((p) => p.id === id)) return s;
          return { switched: flip(s.switched, id) };
        }),
      showResult: () => set((s) => (s.phase === "switch" ? { phase: "result" } : s)),
      redo: () =>
        set((s) => {
          if (s.phase !== "result") return s;
          return { phase: s.speakers ? "switch" : "sides" };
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
      name: STORAGE_KEYS.rather,
      version: 1,
      // Rehydrated manually after mount so server and client HTML match.
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        players: s.players,
        settings: s.settings,
        card: s.card,
        first: s.first,
        speakers: s.speakers,
        speech: s.speech,
        endsAt: s.endsAt,
        switched: s.switched,
        history: s.history,
        played: s.played,
        muted: s.muted,
      }),
    },
  ),
);
