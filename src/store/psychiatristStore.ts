import { create } from "zustand";
import { persist } from "zustand/middleware";

import { moveById } from "@/lib/moveById";
import { makePlayer } from "@/lib/players";
import {
  defaultPrompts,
  drawPrompt,
  togglePack,
  withCustom,
  type PromptCard,
  type PromptSettings,
} from "@/lib/prompts";
import { psychiatristBank } from "@/lib/psychiatrist/quirks";
import { STORAGE_KEYS } from "@/lib/storageKeys";

export const MIN_PLAYERS = 4;
export const MAX_PLAYERS = 12;

/**
 * leave    → the Psychiatrist steps out of earshot
 * briefing → the group sees the secret quirk (and can swap it)
 * session  → Psychiatrist returns, asks questions, guesses the quirk
 * verdict  → quirk revealed, points awarded
 */
export type Phase = "setup" | "leave" | "briefing" | "session" | "verdict" | "gameover";
export type Outcome = "guessed" | "out-of-guesses" | "gave-up" | "time-up";

export interface ScoredPlayer {
  id: string;
  name: string;
  score: number;
}

export interface Settings extends PromptSettings {
  /** Times each player takes a turn as Psychiatrist. */
  rounds: number;
  /** 0 means unlimited guesses. */
  maxGuesses: 3 | 5 | 0;
  /** Optional round timer in seconds. 0 means untimed (stopwatch only). */
  seconds: 0 | 180 | 300 | 420;
}

export interface SessionRecord {
  round: number;
  psychiatristId: string;
  quirk: string;
  outcome: Outcome;
  guessesUsed: number;
  elapsedSec: number;
}

interface PsychiatristState {
  phase: Phase;
  players: ScoredPlayer[];
  settings: Settings;
  turn: number;
  card: PromptCard | null;
  guessesUsed: number;
  startedAt: number | null;
  elapsedSec: number;
  outcome: Outcome | null;
  history: SessionRecord[];
  played: string[];
  notice: string | null;
  muted: boolean;

  addPlayer: () => void;
  removePlayer: (id: string) => void;
  renamePlayer: (id: string, name: string) => void;
  movePlayer: (id: string, overId: string) => void;
  adjustScore: (id: string, delta: number) => void;

  updateSettings: (patch: Partial<Settings>) => void;
  togglePack: (id: string) => void;
  setCustom: (lines: string[]) => void;
  resetPlayed: () => void;

  startGame: () => void;
  showBriefing: () => void;
  swapQuirk: () => void;
  startSession: () => void;
  wrongGuess: () => void;
  guessedIt: () => void;
  giveUp: () => void;
  timeUp: () => void;
  nextTurn: () => void;
  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
}

const makeScoredPlayers = (n: number): ScoredPlayer[] =>
  Array.from({ length: n }, (_, i) => ({ ...makePlayer(i), score: 0 }));

const defaultSettings: Settings = {
  rounds: 1,
  maxGuesses: 3,
  seconds: 0,
  ...defaultPrompts(psychiatristBank),
};

// ------------------------------------------------------------------ helpers

export const psychiatrist = (s: Pick<PsychiatristState, "players" | "turn">): ScoredPlayer | undefined =>
  s.players[s.turn % Math.max(1, s.players.length)];

export const totalRounds = (s: Pick<PsychiatristState, "players" | "settings">) =>
  s.players.length * s.settings.rounds;

export const guessesLeft = (s: Pick<PsychiatristState, "settings" | "guessesUsed">): number | null =>
  s.settings.maxGuesses === 0 ? null : Math.max(0, s.settings.maxGuesses - s.guessesUsed);

const clearSession = {
  card: null as PromptCard | null,
  guessesUsed: 0,
  startedAt: null as number | null,
  elapsedSec: 0,
  outcome: null as Outcome | null,
};

function finishSession(s: PsychiatristState, outcome: Outcome, guessesUsed: number): Partial<PsychiatristState> {
  const doctor = psychiatrist(s);
  if (!doctor || !s.card) return { phase: "verdict", outcome };
  const elapsedSec = s.startedAt ? Math.max(1, Math.round((Date.now() - s.startedAt) / 1000)) : 0;
  const won = outcome === "guessed";
  const players = s.players.map((p) => {
    if (won && p.id === doctor.id) return { ...p, score: p.score + 2 };
    if (!won && p.id !== doctor.id) return { ...p, score: p.score + 1 };
    return p;
  });
  const record: SessionRecord = {
    round: s.turn + 1,
    psychiatristId: doctor.id,
    quirk: s.card.text,
    outcome,
    guessesUsed,
    elapsedSec,
  };
  return {
    phase: "verdict",
    players,
    guessesUsed,
    startedAt: null,
    elapsedSec,
    outcome,
    history: [...s.history, record],
  };
}

// ------------------------------------------------------------------ store

export const usePsychiatrist = create<PsychiatristState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      players: makeScoredPlayers(5),
      settings: defaultSettings,
      turn: 0,
      ...clearSession,
      history: [],
      played: [],
      notice: null,
      muted: false,

      addPlayer: () =>
        set((s) =>
          s.players.length >= MAX_PLAYERS
            ? s
            : { players: [...s.players, { ...makePlayer(s.players.length), score: 0 }] },
        ),
      removePlayer: (id) =>
        set((s) =>
          s.players.length <= MIN_PLAYERS ? s : { players: s.players.filter((p) => p.id !== id) },
        ),
      renamePlayer: (id, name) =>
        set((s) => ({
          players: s.players.map((p) => (p.id === id ? { ...p, name } : p)),
        })),
      movePlayer: (id, overId) =>
        set((s) => ({ players: moveById(s.players, id, overId) })),
      adjustScore: (id, delta) =>
        set((s) => ({
          players: s.players.map((p) =>
            p.id === id && Number.isFinite(delta) ? { ...p, score: Math.max(0, p.score + delta) } : p,
          ),
        })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      togglePack: (id) => set((s) => ({ settings: togglePack(s.settings, id) })),
      setCustom: (lines) => set((s) => ({ settings: withCustom(psychiatristBank, s.settings, lines) })),
      resetPlayed: () => set({ played: [] }),

      startGame: () =>
        set((s) => {
          const players = s.players.map((p, i) => ({
            ...p,
            name: p.name.trim() || `Player ${i + 1}`,
            score: 0,
          }));
          const dealt = drawPrompt(psychiatristBank, s.settings, s.played);
          if (!dealt.card) return s;
          return {
            ...clearSession,
            phase: "leave",
            players,
            turn: 0,
            card: dealt.card,
            played: dealt.played,
            notice: dealt.notice,
            history: [],
          };
        }),

      showBriefing: () =>
        set((s) => (s.phase === "leave" ? { phase: "briefing" } : s)),

      swapQuirk: () =>
        set((s) => {
          if (s.phase !== "briefing") return s;
          const dealt = drawPrompt(psychiatristBank, s.settings, s.played);
          return dealt.card ? { card: dealt.card, played: dealt.played, notice: dealt.notice } : s;
        }),

      startSession: () =>
        set((s) =>
          s.phase === "briefing" && s.card
            ? { phase: "session", startedAt: Date.now(), guessesUsed: 0, notice: null }
            : s,
        ),

      wrongGuess: () =>
        set((s) => {
          if (s.phase !== "session") return s;
          const used = s.guessesUsed + 1;
          if (s.settings.maxGuesses > 0 && used >= s.settings.maxGuesses) {
            return finishSession(s, "out-of-guesses", used);
          }
          return { guessesUsed: used };
        }),

      guessedIt: () =>
        set((s) => (s.phase === "session" ? finishSession(s, "guessed", s.guessesUsed + 1) : s)),

      giveUp: () =>
        set((s) => (s.phase === "session" ? finishSession(s, "gave-up", s.guessesUsed) : s)),

      timeUp: () =>
        set((s) =>
          s.phase === "session" && s.settings.seconds > 0
            ? finishSession(s, "time-up", s.guessesUsed)
            : s,
        ),

      nextTurn: () =>
        set((s) => {
          if (s.phase !== "verdict") return s;
          const next = s.turn + 1;
          if (next >= totalRounds(s)) return { ...clearSession, phase: "gameover" };
          const dealt = drawPrompt(psychiatristBank, s.settings, s.played);
          if (!dealt.card) return { ...clearSession, phase: "gameover" };
          return {
            ...clearSession,
            phase: "leave",
            turn: next,
            card: dealt.card,
            played: dealt.played,
            notice: dealt.notice,
          };
        }),

      endGame: () =>
        set((s) => (s.phase === "setup" ? s : { ...clearSession, phase: "gameover", notice: null })),
      rematch: () => get().startGame(),
      newSetup: () => set({ ...clearSession, phase: "setup", turn: 0, history: [], notice: null }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
    }),
    {
      name: STORAGE_KEYS.psychiatrist,
      version: 1,
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        players: s.players,
        settings: s.settings,
        turn: s.turn,
        card: s.card,
        guessesUsed: s.guessesUsed,
        startedAt: s.startedAt,
        elapsedSec: s.elapsedSec,
        outcome: s.outcome,
        history: s.history,
        played: s.played,
        muted: s.muted,
      }),
    },
  ),
);
