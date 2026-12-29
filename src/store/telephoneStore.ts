import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

import { makePlayers, namedPlayers, playerActions, type Player, type PlayerActions } from "@/lib/players";
import { defaultPrompts, drawPrompt, togglePack, withCustom, type PromptSettings } from "@/lib/prompts";
import { shrinkSketch, type SmallSketch, type Stroke } from "@/lib/sketch";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { phraseBank } from "@/lib/telephone/phrases";

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const MAX_GUESS = 80;

/**
 * handoff → the phone goes to whoever is next
 * pick    → the first person chooses what the chain starts with
 * draw    → draw what the last person wrote
 * guess   → write what the last person drew
 * reveal  → the whole chain, one step at a time
 */
export type Phase = "setup" | "handoff" | "pick" | "draw" | "guess" | "reveal" | "gameover";

export interface Settings extends PromptSettings {
  /** Time to draw; null = as long as it takes. */
  seconds: 45 | 90 | null;
  /** How many chains to play. */
  chains: 1 | 2 | 3 | "everyone";
}

export type Step =
  | { playerId: string; kind: "draw"; sketch: SmallSketch }
  | { playerId: string; kind: "guess"; text: string };

export interface Chain {
  starterId: string;
  phrase: string;
  steps: Step[];
  /** What the room decided: is the last guess close enough? */
  survived: boolean | null;
}

interface TelephoneState extends PlayerActions {
  phase: Phase;
  players: Player[];
  settings: Settings;
  /** Phrases to choose from. */
  options: string[];
  phrase: string | null;
  steps: Step[];
  /** The drawing in progress, so a refresh doesn't lose it. */
  sketch: Stroke[];
  endsAt: number | null;
  /** Steps shown so far in the reveal; 0 is only the phrase. */
  shown: number;
  survived: boolean | null;
  history: Chain[];
  played: string[];
  muted: boolean;

  updateSettings: (patch: Partial<Settings>) => void;
  togglePack: (id: string) => void;
  setCustom: (lines: string[]) => void;
  resetPlayed: () => void;
  startGame: () => void;

  /** The right person has the phone. */
  open: () => void;
  moreOptions: () => void;
  pick: (phrase: string) => void;
  setSketch: (strokes: Stroke[]) => void;
  /** Takes the strokes directly, in case the last one hasn't been saved yet. */
  submitDrawing: () => void;
  submitGuess: (text: string) => void;
  showMore: () => void;
  judge: (survived: boolean) => void;
  next: () => void;
  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
}

const defaultSettings: Settings = { seconds: 90, chains: 2, ...defaultPrompts(phraseBank) };

// ------------------------------------------------------------------ helpers

type Table = Pick<TelephoneState, "players" | "history" | "phrase" | "steps">;

export const totalChains = (s: Pick<TelephoneState, "players" | "settings">) =>
  s.settings.chains === "everyone" ? s.players.length : s.settings.chains;

/**
 * A chain has to end on a guess. With an even number of players the starter
 * draws their own phrase; with an odd number they only choose it.
 */
export const starterDraws = (players: Player[]) => players.length % 2 === 0;
export const totalSteps = (players: Player[]) => (starterDraws(players) ? players.length : players.length - 1);

/** Who has the phone now: the starter to choose, then round the circle. */
export function holder({ players, history, phrase, steps }: Table): Player | undefined {
  const offset = phrase === null ? 0 : steps.length + (starterDraws(players) ? 0 : 1);
  return players[(history.length + offset) % Math.max(1, players.length)];
}

const clear = {
  options: [],
  phrase: null,
  steps: [],
  sketch: [],
  endsAt: null,
  shown: 0,
  survived: null,
};

/** Three different phrases, and all three count as seen. */
function dealOptions(settings: Settings, played: string[]) {
  const options: string[] = [];
  let seen = played;
  for (let i = 0; i < 6 && options.length < 3; i++) {
    const { card, played: after } = drawPrompt(phraseBank, settings, seen);
    seen = after;
    if (card && !options.includes(card.text)) options.push(card.text);
  }
  return { options, played: seen };
}

const startDrawing = (settings: Settings) => ({
  phase: "draw" as const,
  sketch: [],
  endsAt: settings.seconds ? Date.now() + settings.seconds * 1000 : null,
});

/** Adds a step, then on to the next person or the reveal. */
function withStep(s: TelephoneState, step: Step) {
  const steps = [...s.steps, step];
  const done = steps.length >= totalSteps(s.players);
  return { steps, sketch: [], endsAt: null, shown: 0, phase: done ? ("reveal" as const) : ("handoff" as const) };
}

function withChain(s: TelephoneState): Chain[] {
  const starter = s.players[s.history.length % Math.max(1, s.players.length)];
  if (s.phase !== "reveal" || !s.phrase || !starter) return s.history;
  return [...s.history, { starterId: starter.id, phrase: s.phrase, steps: s.steps, survived: s.survived }];
}

/** Drawings add up. If the browser runs out of room, play on without saving. */
const roomyStorage = createJSONStorage(() => ({
  getItem: (key) => localStorage.getItem(key),
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* full */
    }
  },
  removeItem: (key) => localStorage.removeItem(key),
}));

// ------------------------------------------------------------------ store

export const useTelephone = create<TelephoneState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      players: makePlayers(4),
      settings: defaultSettings,
      ...clear,
      history: [],
      played: [],
      muted: false,

      ...playerActions(set, MIN_PLAYERS, MAX_PLAYERS),
      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      togglePack: (id) => set((s) => ({ settings: togglePack(s.settings, id) })),
      setCustom: (lines) => set((s) => ({ settings: withCustom(phraseBank, s.settings, lines) })),
      resetPlayed: () => set({ played: [] }),

      startGame: () =>
        set((s) => ({ ...clear, phase: "handoff", players: namedPlayers(s.players), history: [] })),

      open: () =>
        set((s) => {
          if (s.phase !== "handoff") return s;
          if (s.phrase === null) return { phase: "pick", ...dealOptions(s.settings, s.played) };
          return s.steps.length % 2 === 0 ? startDrawing(s.settings) : { phase: "guess" };
        }),
      moreOptions: () => set((s) => (s.phase === "pick" ? dealOptions(s.settings, s.played) : s)),
      pick: (phrase) =>
        set((s) => {
          const text = typeof phrase === "string" ? phraseBank.clean(phrase) : "";
          if (s.phase !== "pick" || !text) return s;
          return {
            phrase: text,
            options: [],
            ...(starterDraws(s.players) ? startDrawing(s.settings) : { phase: "handoff" as const }),
          };
        }),
      setSketch: (strokes) => set((s) => (s.phase === "draw" && Array.isArray(strokes) ? { sketch: strokes } : s)),
      submitDrawing: () =>
        set((s) => {
          const player = holder(s);
          if (s.phase !== "draw" || !player) return s;
          return withStep(s, { playerId: player.id, kind: "draw", sketch: shrinkSketch(s.sketch) });
        }),
      submitGuess: (guess) =>
        set((s) => {
          const player = holder(s);
          const text = typeof guess === "string" ? guess.trim().replace(/\s+/g, " ").slice(0, MAX_GUESS) : "";
          if (s.phase !== "guess" || !player || !text) return s;
          return withStep(s, { playerId: player.id, kind: "guess", text });
        }),

      showMore: () =>
        set((s) => (s.phase === "reveal" && s.shown < s.steps.length ? { shown: s.shown + 1 } : s)),
      judge: (survived) =>
        set((s) => (s.phase === "reveal" && s.shown >= s.steps.length ? { survived: survived === true } : s)),
      next: () =>
        set((s) => {
          if (s.phase !== "reveal" || s.shown < s.steps.length) return s;
          const history = withChain(s);
          return { ...clear, history, phase: history.length >= totalChains(s) ? "gameover" : "handoff" };
        }),

      endGame: () => set((s) => (s.phase === "setup" ? s : { ...clear, history: withChain(s), phase: "gameover" })),
      rematch: () => get().startGame(),
      newSetup: () => set({ ...clear, phase: "setup", history: [] }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
    }),
    {
      name: STORAGE_KEYS.telephone,
      version: 1,
      storage: roomyStorage,
      // Rehydrated manually after mount so server and client HTML match.
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        players: s.players,
        settings: s.settings,
        options: s.options,
        phrase: s.phrase,
        steps: s.steps,
        sketch: s.sketch,
        endsAt: s.endsAt,
        shown: s.shown,
        survived: s.survived,
        history: s.history,
        played: s.played,
        muted: s.muted,
      }),
    },
  ),
);
