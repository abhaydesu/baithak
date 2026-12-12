import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  buildPool,
  forbiddenCategories,
  normalize,
  shuffle,
  type ForbiddenCard,
} from "@/lib/forbidden/cards";
import type { Tone } from "@/lib/games";
import { STORAGE_KEYS } from "@/lib/storageKeys";

export const MAX_TEAMS = 4;
const REFILL_AT = 3;

export type Phase = "setup" | "handoff" | "describing" | "result" | "gameover";

/**
 * got = guessed; buzzed = the describer said a forbidden word;
 * passed = skipped; timeout = on screen when the clock hit 0.
 */
export type Verdict = "got" | "buzzed" | "passed" | "timeout";

export interface Team {
  id: string;
  name: string;
  tone: Tone;
  players: string[];
  /** Manual score corrections from the scoreboard. */
  bonus: number;
}

export interface Settings {
  roundSeconds: number;
  turnsPerTeam: number;
  categories: string[];
  /** Skips per turn; null = as many as you like. */
  passes: number | null;
  /** A buzzed card costs the describing team a point. */
  buzzPenalty: boolean;
}

export interface TurnCard {
  word: string;
  banned: string[];
  categoryId: string;
  verdict: Verdict;
}

export interface TurnRecord {
  teamId: string;
  describer: string | null;
  cards: TurnCard[];
}

interface Timer {
  /** Epoch ms when the clock hits zero; null while paused or not started. */
  endsAt: number | null;
  remainingMs: number;
}

interface ForbiddenState {
  phase: Phase;
  teams: Team[];
  settings: Settings;
  turn: number;
  deck: ForbiddenCard[];
  /** The card on screen right now. */
  current: ForbiddenCard | null;
  /** Cards dealt so far this turn, in order. */
  turnCards: TurnCard[];
  passesUsed: number;
  timer: Timer;
  history: TurnRecord[];
  /** Words already shown, across games, so they don't repeat. */
  played: string[];
  notice: string | null;
  muted: boolean;

  // setup
  addTeam: () => void;
  removeTeam: (id: string) => void;
  renameTeam: (id: string, name: string) => void;
  setPlayers: (id: string, players: string[]) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  toggleCategory: (id: string) => void;
  setCategories: (ids: string[]) => void;
  resetPlayed: () => void;
  startGame: () => void;

  // turn flow
  startTurn: () => void;
  gotIt: () => void;
  buzz: () => void;
  pass: () => void;
  pauseClock: () => void;
  resumeClock: () => void;
  endTurn: () => void;
  cycleVerdict: (index: number) => void;
  nextTurn: () => void;

  // scores + game
  adjustScore: (teamId: string, delta: number) => void;
  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
  dismissNotice: () => void;
}

const TEAM_PRESETS: Array<{ name: string; tone: Tone }> = [
  { name: "Blue Whales", tone: "blue" },
  { name: "Red Rockets", tone: "red" },
  { name: "Green Geckos", tone: "green" },
  { name: "Yellow Yetis", tone: "yellow" },
];

function makeTeam(index: number): Team {
  const preset = TEAM_PRESETS[index % TEAM_PRESETS.length];
  return {
    id: `${preset.tone}-${Date.now().toString(36)}-${index}`,
    name: preset.name,
    tone: preset.tone,
    players: [],
    bonus: 0,
  };
}

export const defaultSettings: Settings = {
  roundSeconds: 60,
  turnsPerTeam: 3,
  categories: forbiddenCategories.map((c) => c.id),
  passes: 2,
  buzzPenalty: true,
};

// ------------------------------------------------------------------ helpers

export function currentTeam(state: Pick<ForbiddenState, "teams" | "turn">) {
  return state.teams[state.turn % Math.max(1, state.teams.length)];
}

/** The team that watches the screen and buzzes: the next one round. */
export function watchingTeam(state: Pick<ForbiddenState, "teams" | "turn">) {
  return state.teams[(state.turn + 1) % Math.max(1, state.teams.length)];
}

export function currentRound(state: Pick<ForbiddenState, "teams" | "turn">) {
  return Math.floor(state.turn / Math.max(1, state.teams.length)) + 1;
}

/** Who describes this turn, rotating through the team's players. */
export function currentDescriber(state: Pick<ForbiddenState, "teams" | "turn">) {
  const team = currentTeam(state);
  if (!team || team.players.length === 0) return null;
  return team.players[(currentRound(state) - 1) % team.players.length];
}

export const totalTurns = (s: Pick<ForbiddenState, "teams" | "settings">) =>
  s.teams.length * s.settings.turnsPerTeam;

export const gotCount = (cards: TurnCard[]) => cards.filter((c) => c.verdict === "got").length;
export const buzzCount = (cards: TurnCard[]) => cards.filter((c) => c.verdict === "buzzed").length;

/** A turn's score: one per card guessed, minus one per buzz if that's on. */
export function scoreOf(cards: TurnCard[], settings: Pick<Settings, "buzzPenalty">) {
  return gotCount(cards) - (settings.buzzPenalty ? buzzCount(cards) : 0);
}

export function teamScore(team: Team, history: TurnRecord[], settings: Pick<Settings, "buzzPenalty">) {
  let score = team.bonus;
  for (const record of history) {
    if (record.teamId === team.id) score += scoreOf(record.cards, settings);
  }
  return score;
}

export function passesLeft(s: Pick<ForbiddenState, "settings" | "passesUsed">) {
  return s.settings.passes === null ? null : Math.max(0, s.settings.passes - s.passesUsed);
}

/**
 * Takes the next card off the deck, rebuilding it when it runs low. When
 * every card in the chosen categories has been shown, they're freed up again.
 */
function drawCard(state: ForbiddenState) {
  let { deck, played } = state;
  let notice: string | null = null;

  if (deck.length < REFILL_AT) {
    const pool = buildPool(state.settings.categories);
    const playedSet = new Set(played);
    let fresh = pool.filter((c) => !playedSet.has(normalize(c.word)));
    if (fresh.length < REFILL_AT) {
      const keys = new Set(pool.map((c) => normalize(c.word)));
      played = played.filter((w) => !keys.has(w));
      fresh = pool;
      notice = "You've seen every card in these categories, so the deck has been reshuffled.";
    }
    const left = new Set(deck.map((c) => normalize(c.word)));
    deck = [...deck, ...shuffle(fresh.filter((c) => !left.has(normalize(c.word))))];
  }

  const [card, ...rest] = deck;
  return {
    card: card ?? null,
    deck: rest,
    played: card
      ? [...played.filter((w) => w !== normalize(card.word)), normalize(card.word)]
      : played,
    notice,
  };
}

const toTurnCard = (card: ForbiddenCard, verdict: Verdict): TurnCard => ({
  word: card.word,
  banned: card.banned,
  categoryId: card.categoryId,
  verdict,
});

/** The turn is over: whatever was on screen counts as a timeout. */
function finishTurn(state: ForbiddenState): Partial<ForbiddenState> {
  const turnCards = state.current
    ? [...state.turnCards, toTurnCard(state.current, "timeout")]
    : state.turnCards;
  return {
    phase: "result",
    current: null,
    turnCards,
    timer: { endsAt: null, remainingMs: 0 },
  };
}

const freshTurn = {
  current: null,
  turnCards: [] as TurnCard[],
  passesUsed: 0,
};

const NEXT_VERDICT: Record<Verdict, Verdict> = {
  got: "buzzed",
  buzzed: "passed",
  passed: "got",
  timeout: "got",
};

// ------------------------------------------------------------------ store

export const useForbidden = create<ForbiddenState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      teams: [makeTeam(0), makeTeam(1)],
      settings: defaultSettings,
      turn: 0,
      deck: [],
      ...freshTurn,
      timer: { endsAt: null, remainingMs: 0 },
      history: [],
      played: [],
      notice: null,
      muted: false,

      addTeam: () =>
        set((s) => {
          if (s.teams.length >= MAX_TEAMS) return s;
          const used = new Set(s.teams.map((t) => t.tone));
          const index = TEAM_PRESETS.findIndex((p) => !used.has(p.tone));
          return { teams: [...s.teams, makeTeam(index === -1 ? s.teams.length : index)] };
        }),
      removeTeam: (id) =>
        set((s) => (s.teams.length <= 2 ? s : { teams: s.teams.filter((t) => t.id !== id) })),
      renameTeam: (id, name) =>
        set((s) => ({ teams: s.teams.map((t) => (t.id === id ? { ...t, name } : t)) })),
      setPlayers: (id, players) =>
        set((s) => ({ teams: s.teams.map((t) => (t.id === id ? { ...t, players } : t)) })),
      updateSettings: (patch) =>
        set((s) => {
          const settings = { ...s.settings, ...patch };
          // Only a change of categories needs a new deck.
          return patch?.categories ? { settings, deck: [] } : { settings };
        }),
      toggleCategory: (id) =>
        set((s) => {
          const has = s.settings.categories.includes(id);
          if (has && s.settings.categories.length === 1) return s;
          const categories = has
            ? s.settings.categories.filter((c) => c !== id)
            : [...s.settings.categories, id];
          return { settings: { ...s.settings, categories }, deck: [] };
        }),
      setCategories: (ids) =>
        set((s) => {
          const categories = ids.filter((id) => forbiddenCategories.some((c) => c.id === id));
          return categories.length === 0
            ? s
            : { settings: { ...s.settings, categories }, deck: [] };
        }),
      resetPlayed: () => set({ played: [], deck: [] }),

      startGame: () => {
        const s = get();
        if (s.settings.categories.length === 0) return;
        set({
          phase: "handoff",
          teams: s.teams.map((t, i) => ({
            ...t,
            name: t.name.trim() || TEAM_PRESETS[i % TEAM_PRESETS.length].name,
            bonus: 0,
          })),
          turn: 0,
          history: [],
          deck: [],
          ...freshTurn,
          timer: { endsAt: null, remainingMs: s.settings.roundSeconds * 1000 },
          notice: null,
        });
      },

      startTurn: () =>
        set((s) => {
          if (s.phase !== "handoff") return s;
          const dealt = drawCard(s);
          const ms = s.settings.roundSeconds * 1000;
          return {
            phase: "describing",
            current: dealt.card,
            deck: dealt.deck,
            played: dealt.played,
            notice: dealt.notice,
            turnCards: [],
            passesUsed: 0,
            timer: { endsAt: Date.now() + ms, remainingMs: ms },
          };
        }),

      gotIt: () =>
        set((s) => {
          if (s.phase !== "describing" || !s.current) return s;
          const dealt = drawCard(s);
          return {
            turnCards: [...s.turnCards, toTurnCard(s.current, "got")],
            current: dealt.card,
            deck: dealt.deck,
            played: dealt.played,
          };
        }),

      buzz: () =>
        set((s) => {
          if (s.phase !== "describing" || !s.current) return s;
          const dealt = drawCard(s);
          return {
            turnCards: [...s.turnCards, toTurnCard(s.current, "buzzed")],
            current: dealt.card,
            deck: dealt.deck,
            played: dealt.played,
          };
        }),

      pass: () =>
        set((s) => {
          if (s.phase !== "describing" || !s.current) return s;
          if (s.settings.passes !== null && s.passesUsed >= s.settings.passes) return s;
          const dealt = drawCard(s);
          return {
            turnCards: [...s.turnCards, toTurnCard(s.current, "passed")],
            passesUsed: s.passesUsed + 1,
            current: dealt.card,
            deck: dealt.deck,
            played: dealt.played,
          };
        }),

      pauseClock: () =>
        set((s) =>
          s.timer.endsAt === null
            ? s
            : { timer: { endsAt: null, remainingMs: Math.max(0, s.timer.endsAt - Date.now()) } },
        ),
      resumeClock: () =>
        set((s) =>
          s.timer.endsAt !== null || s.phase !== "describing"
            ? s
            : { timer: { endsAt: Date.now() + s.timer.remainingMs, remainingMs: s.timer.remainingMs } },
        ),

      endTurn: () => set((s) => (s.phase === "describing" ? finishTurn(s) : s)),

      cycleVerdict: (index) =>
        set((s) => {
          if (s.phase !== "result") return s;
          return {
            turnCards: s.turnCards.map((c, i) =>
              i === index ? { ...c, verdict: NEXT_VERDICT[c.verdict] } : c,
            ),
          };
        }),

      nextTurn: () =>
        set((s) => {
          if (s.phase !== "result") return s;
          const record: TurnRecord = {
            teamId: currentTeam(s).id,
            describer: currentDescriber(s),
            cards: s.turnCards,
          };
          const turn = s.turn + 1;
          return {
            history: [...s.history, record],
            turn,
            phase: turn >= totalTurns(s) ? "gameover" : "handoff",
            ...freshTurn,
            notice: null,
            timer: { endsAt: null, remainingMs: s.settings.roundSeconds * 1000 },
          };
        }),

      adjustScore: (teamId, delta) =>
        set((s) => ({
          teams: s.teams.map((t) => (t.id === teamId ? { ...t, bonus: t.bonus + delta } : t)),
        })),

      endGame: () => {
        // A turn that's under way, or waiting on its results, still counts.
        if (get().phase === "describing") get().endTurn();
        if (get().phase === "result") get().nextTurn();
        if (get().phase === "setup") return;
        set({ phase: "gameover", ...freshTurn, timer: { endsAt: null, remainingMs: 0 } });
      },
      rematch: () => get().startGame(),
      newSetup: () =>
        set((s) => ({
          phase: "setup",
          teams: s.teams.map((t) => ({ ...t, bonus: 0 })),
          history: [],
          turn: 0,
          ...freshTurn,
          notice: null,
        })),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
      dismissNotice: () => set({ notice: null }),
    }),
    {
      name: STORAGE_KEYS.forbidden,
      version: 1,
      // Rehydrated manually after mount so server and client HTML match.
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        teams: s.teams,
        settings: s.settings,
        turn: s.turn,
        deck: s.deck,
        current: s.current,
        turnCards: s.turnCards,
        passesUsed: s.passesUsed,
        timer: s.timer,
        history: s.history,
        played: s.played,
        muted: s.muted,
      }),
    },
  ),
);
