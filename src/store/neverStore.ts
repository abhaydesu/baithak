import { create } from "zustand";
import { persist } from "zustand/middleware";

import { moveById } from "@/lib/moveById";
import {
  cleanStatement,
  CUSTOM_ID,
  DEFAULT_PACK_IDS,
  neverPool,
  type NeverCard,
} from "@/lib/never/statements";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { shuffle } from "@/lib/words/deck";

export const MIN_PLAYERS = 2;
export const MAX_PLAYERS = 12;
export const MAX_CUSTOM = 100;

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

export interface Player {
  id: string;
  name: string;
}

export interface Settings {
  mode: Mode;
  fingers: 5 | 10;
  packs: string[];
  custom: string[];
}

export interface CardRecord {
  text: string;
  /** Everyone who had done it. Always empty when only showing cards. */
  who: string[];
  tellerId: string | null;
}

interface NeverState {
  phase: Phase;
  players: Player[];
  settings: Settings;
  card: NeverCard | null;
  /** Tapped so far on this card. */
  picked: string[];
  /** Who has to tell the story behind this card. */
  tellerId: string | null;
  history: CardRecord[];
  /** Statements already seen, across games, so they don't repeat. */
  played: string[];
  notice: string | null;
  muted: boolean;

  addPlayer: () => void;
  removePlayer: (id: string) => void;
  renamePlayer: (id: string, name: string) => void;
  movePlayer: (id: string, overId: string) => void;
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

let idCounter = 0;
function makePlayer(index: number): Player {
  idCounter += 1;
  return { id: `p-${Date.now().toString(36)}-${idCounter}`, name: `Player ${index + 1}` };
}

const defaultSettings: Settings = {
  mode: "fingers",
  fingers: 10,
  packs: DEFAULT_PACK_IDS,
  custom: [],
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

const record = (s: Pick<NeverState, "picked" | "tellerId">, card: NeverCard): CardRecord => ({
  text: card.text,
  who: s.picked,
  tellerId: s.tellerId,
});

function draw(settings: Settings, played: string[]) {
  const pool = neverPool(settings.packs, settings.custom);
  const used = new Set(played);
  const last = played.at(-1);
  let fresh = pool.filter((c) => !used.has(c.text));
  let base = played;
  let notice: string | null = null;
  if (fresh.length === 0 && pool.length > 0) {
    const keys = new Set(pool.map((c) => c.text));
    base = played.filter((t) => !keys.has(t));
    // Not the same card twice in a row, unless it's the only one.
    fresh = pool.length > 1 ? pool.filter((c) => c.text !== last) : pool;
    notice = "You've seen every card in these packs, so they've been reshuffled.";
  }
  const card = shuffle(fresh)[0] ?? null;
  return { card, played: card ? [...base, card.text] : base, notice, picked: [], tellerId: null };
}

// ------------------------------------------------------------------ store

export const useNever = create<NeverState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      players: [0, 1, 2, 3].map(makePlayer),
      settings: defaultSettings,
      card: null,
      picked: [],
      tellerId: null,
      history: [],
      played: [],
      notice: null,
      muted: false,

      addPlayer: () =>
        set((s) =>
          s.players.length >= MAX_PLAYERS ? s : { players: [...s.players, makePlayer(s.players.length)] },
        ),
      removePlayer: (id) =>
        set((s) =>
          s.players.length <= MIN_PLAYERS ? s : { players: s.players.filter((p) => p.id !== id) },
        ),
      renamePlayer: (id, name) =>
        set((s) => ({ players: s.players.map((p) => (p.id === id ? { ...p, name } : p)) })),
      movePlayer: (id, overId) => set((s) => ({ players: moveById(s.players, id, overId) })),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      togglePack: (id) =>
        set((s) => {
          const { packs } = s.settings;
          const next = packs.includes(id) ? packs.filter((p) => p !== id) : [...packs, id];
          return next.length === 0 ? s : { settings: { ...s.settings, packs: next } };
        }),
      setCustom: (lines) =>
        set((s) => {
          const seen = new Set<string>();
          const custom: string[] = [];
          for (const line of lines) {
            const text = cleanStatement(line);
            const key = text.toLowerCase();
            if (!text || seen.has(key)) continue;
            seen.add(key);
            custom.push(text);
            if (custom.length >= MAX_CUSTOM) break;
          }
          const others = s.settings.packs.filter((p) => p !== CUSTOM_ID);
          const had = s.settings.custom.length > 0;
          // The first line switches the pack on; after that it stays as set.
          const on = custom.length > 0 && (!had || s.settings.packs.includes(CUSTOM_ID));
          const packs = on ? [...others, CUSTOM_ID] : others.length ? others : DEFAULT_PACK_IDS;
          return { settings: { ...s.settings, custom, packs } };
        }),
      resetPlayed: () => set({ played: [] }),

      startGame: () => {
        const s = get();
        const dealt = draw(s.settings, s.played);
        if (!dealt.card) return;
        set({
          ...dealt,
          phase: "card",
          players: s.players.map((p, i) => ({ ...p, name: p.name.trim() || `Player ${i + 1}` })),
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
      skip: () => set((s) => (s.phase === "card" ? draw(s.settings, s.played) : s)),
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
          return { ...draw(s.settings, s.played), history, phase: "card" };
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
