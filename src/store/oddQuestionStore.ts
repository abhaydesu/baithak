import { create } from "zustand";
import { persist } from "zustand/middleware";

import { moveById } from "@/lib/moveById";
import { oddQuestionBank, splitPair } from "@/lib/oddQuestion/pairs";
import { makePlayer } from "@/lib/players";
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
 * handoff  → pass the phone to the next player
 * question → only they see their question (and type their answer, in type mode)
 * reveal   → everyone's answers appear under the group's question; discuss!
 * vote     → point on 3 and tap who had the odd question
 * verdict  → shows who was the odd one out, and what their sneaky question was
 */
export type Phase = "setup" | "handoff" | "question" | "reveal" | "vote" | "verdict" | "gameover";
export type AnswerMode = "type" | "speak";

export interface ScoredPlayer {
  id: string;
  name: string;
  score: number;
}

export interface Settings extends PromptSettings {
  rounds: number;
  answerMode: AnswerMode;
}

export interface RoundRecord {
  round: number;
  mainQuestion: string;
  oddQuestion: string;
  oddId: string;
  accusedId: string;
  caught: boolean;
  answers: Record<string, string>;
}

interface OddQuestionState {
  phase: Phase;
  players: ScoredPlayer[];
  settings: Settings;
  round: number;
  turnIndex: number;
  card: PromptCard | null;
  oddId: string | null;
  answers: Record<string, string>;
  /** In speak mode, stays false until everyone says their answer out loud. */
  questionShown: boolean;
  accusedId: string | null;
  history: RoundRecord[];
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
  showQuestion: () => void;
  skipPair: () => void;
  submitAnswer: (answer?: string) => void;
  revealGroupQuestion: () => void;
  goToVote: () => void;
  accuse: (id: string) => void;
  nextRound: () => void;
  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
}

const makeScoredPlayers = (n: number): ScoredPlayer[] =>
  Array.from({ length: n }, (_, i) => ({ ...makePlayer(i), score: 0 }));

const defaultSettings: Settings = {
  rounds: 5,
  answerMode: "type",
  ...defaultPrompts(oddQuestionBank),
};

// ------------------------------------------------------------------ helpers

export const currentPlayer = (s: Pick<OddQuestionState, "players" | "turnIndex">): ScoredPlayer | undefined =>
  s.players[s.turnIndex];

export function questionFor(s: Pick<OddQuestionState, "card" | "oddId">, playerId: string): string {
  if (!s.card) return "";
  const [main, odd] = splitPair(s.card.text);
  return playerId === s.oddId ? odd : main;
}

export function pickOddPlayer(players: ScoredPlayer[], prevOddId: string | null): string | null {
  if (players.length === 0) return null;
  const pool = players.length > 1 && prevOddId ? players.filter((p) => p.id !== prevOddId) : players;
  return pool[Math.floor(Math.random() * pool.length)]?.id ?? players[0].id;
}

const clearRound = {
  turnIndex: 0,
  card: null as PromptCard | null,
  oddId: null as string | null,
  answers: {} as Record<string, string>,
  questionShown: false,
  accusedId: null as string | null,
};

// ------------------------------------------------------------------ store

export const useOddQuestion = create<OddQuestionState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      players: makeScoredPlayers(4),
      settings: defaultSettings,
      round: 1,
      ...clearRound,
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
      setCustom: (lines) => set((s) => ({ settings: withCustom(oddQuestionBank, s.settings, lines) })),
      resetPlayed: () => set({ played: [] }),

      startGame: () =>
        set((s) => {
          const players = s.players.map((p, i) => ({
            ...p,
            name: p.name.trim() || `Player ${i + 1}`,
            score: 0,
          }));
          const dealt = drawPrompt(oddQuestionBank, s.settings, s.played);
          if (!dealt.card) return s;
          return {
            ...clearRound,
            phase: "handoff",
            players,
            round: 1,
            card: dealt.card,
            played: dealt.played,
            notice: dealt.notice,
            oddId: pickOddPlayer(players, null),
            history: [],
          };
        }),

      showQuestion: () =>
        set((s) => (s.phase === "handoff" ? { phase: "question" } : s)),

      skipPair: () =>
        set((s) => {
          // Only safe before the second player has seen their question.
          if (s.phase !== "question" || s.turnIndex !== 0) return s;
          const dealt = drawPrompt(oddQuestionBank, s.settings, s.played);
          if (!dealt.card) return s;
          return { card: dealt.card, played: dealt.played, notice: dealt.notice };
        }),

      submitAnswer: (answer) =>
        set((s) => {
          if (s.phase !== "question") return s;
          const player = currentPlayer(s);
          if (!player) return s;
          let answers = s.answers;
          if (s.settings.answerMode === "type") {
            if (typeof answer !== "string") return s;
            const cleaned = answer.trim().slice(0, 80);
            if (!cleaned) return s;
            answers = { ...s.answers, [player.id]: cleaned };
          }
          const next = s.turnIndex + 1;
          if (next < s.players.length) {
            return { answers, turnIndex: next, phase: "handoff", notice: null };
          }
          return {
            answers,
            phase: "reveal",
            questionShown: s.settings.answerMode === "type",
            notice: null,
          };
        }),

      revealGroupQuestion: () =>
        set((s) => (s.phase === "reveal" ? { questionShown: true } : s)),

      goToVote: () =>
        set((s) => (s.phase === "reveal" && s.questionShown ? { phase: "vote" } : s)),

      accuse: (id) =>
        set((s) => {
          if (s.phase !== "vote" || !s.card || !s.oddId) return s;
          if (!s.players.some((p) => p.id === id)) return s;
          const [mainQuestion, oddQuestion] = splitPair(s.card.text);
          const caught = id === s.oddId;
          const players = s.players.map((p) => {
            if (caught && p.id !== s.oddId) return { ...p, score: p.score + 1 };
            if (!caught && p.id === s.oddId) return { ...p, score: p.score + 2 };
            return p;
          });
          const record: RoundRecord = {
            round: s.round,
            mainQuestion,
            oddQuestion,
            oddId: s.oddId,
            accusedId: id,
            caught,
            answers: { ...s.answers },
          };
          return {
            phase: "verdict",
            players,
            accusedId: id,
            history: [...s.history, record],
          };
        }),

      nextRound: () =>
        set((s) => {
          if (s.phase !== "verdict") return s;
          if (s.round >= s.settings.rounds) return { ...clearRound, phase: "gameover" };
          const dealt = drawPrompt(oddQuestionBank, s.settings, s.played);
          if (!dealt.card) return { ...clearRound, phase: "gameover" };
          return {
            ...clearRound,
            phase: "handoff",
            round: s.round + 1,
            card: dealt.card,
            played: dealt.played,
            notice: dealt.notice,
            oddId: pickOddPlayer(s.players, s.oddId),
          };
        }),

      endGame: () =>
        set((s) => (s.phase === "setup" ? s : { ...clearRound, phase: "gameover", notice: null })),
      rematch: () => get().startGame(),
      newSetup: () => set({ ...clearRound, phase: "setup", round: 1, history: [], notice: null }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
    }),
    {
      name: STORAGE_KEYS.oddQuestion,
      version: 1,
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        players: s.players,
        settings: s.settings,
        round: s.round,
        turnIndex: s.turnIndex,
        card: s.card,
        oddId: s.oddId,
        answers: s.answers,
        questionShown: s.questionShown,
        accusedId: s.accusedId,
        history: s.history,
        played: s.played,
        muted: s.muted,
      }),
    },
  ),
);
