import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { Tone } from "@/lib/games";
import { BOARD_SIZE, spyPacks, wordPool } from "@/lib/spymaster/words";
import { STORAGE_KEYS } from "@/lib/storageKeys";

/**
 * setup → clue (the spymaster looks at the key and says a clue)
 *       → guess (the team taps words) → clue (the other team) … → gameover
 */
export type Phase = "setup" | "clue" | "guess" | "gameover";

export type TeamId = "a" | "b";
export type Owner = TeamId | "neutral" | "trap";

export interface Team {
  id: TeamId;
  name: string;
  tone: Tone;
  spymaster: string;
}

export interface Card {
  word: string;
  owner: Owner;
  revealed: boolean;
}

export interface Settings {
  packs: string[];
}

interface SpymasterState {
  phase: Phase;
  teams: Record<TeamId, Team>;
  settings: Settings;
  board: Card[];
  /** Who went first this game: they have one extra word to find. */
  starter: TeamId;
  turn: TeamId;
  /** The number the spymaster said; null = no limit. */
  clueCount: number | null;
  guessesMade: number;
  selected: number | null;
  winner: TeamId | null;
  /** How the game ended. */
  ending: "found" | "trap" | "ended" | null;
  /** Games won by each team this session. */
  wins: Record<TeamId, number>;
  /** Words used in recent games, so boards don't repeat. */
  recent: string[];
  /** The last card turned over, to explain why the turn passed. */
  last: { word: string; owner: Owner; by: TeamId } | null;
  muted: boolean;

  renameTeam: (id: TeamId, name: string) => void;
  setSpymaster: (id: TeamId, name: string) => void;
  togglePack: (id: string) => void;
  startGame: () => void;

  setClueCount: (n: number | null) => void;
  startGuessing: () => void;
  select: (index: number) => void;
  reveal: () => void;
  endTurn: () => void;

  endGame: () => void;
  rematch: () => void;
  newSetup: () => void;
  toggleMuted: () => void;
}

const TEAMS: Record<TeamId, Team> = {
  a: { id: "a", name: "Blue Spies", tone: "blue", spymaster: "" },
  b: { id: "b", name: "Red Spies", tone: "red", spymaster: "" },
};

export const other = (id: TeamId): TeamId => (id === "a" ? "b" : "a");

/** How many of a team's words are still face down. */
export function wordsLeft(board: Card[], team: TeamId) {
  return board.filter((c) => c.owner === team && !c.revealed).length;
}

/** Guesses the team may still make this turn; null = no limit. */
export function guessesLeft(s: Pick<SpymasterState, "clueCount" | "guessesMade">) {
  return s.clueCount === null ? null : Math.max(0, s.clueCount + 1 - s.guessesMade);
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** 9 words for the team going first, 8 for the other, 7 bystanders, 1 trap. */
export function dealBoard(words: string[], starter: TeamId): Card[] {
  const owners: Owner[] = [
    ...Array<Owner>(9).fill(starter),
    ...Array<Owner>(8).fill(other(starter)),
    ...Array<Owner>(7).fill("neutral"),
    "trap",
  ];
  const picked = shuffle(words).slice(0, BOARD_SIZE);
  return shuffle(owners).map((owner, i) => ({ word: picked[i], owner, revealed: false }));
}

function freshBoard(s: Pick<SpymasterState, "settings" | "recent">, starter: TeamId) {
  const pool = wordPool(s.settings.packs);
  const recent = new Set(s.recent);
  const fresh = pool.filter((w) => !recent.has(w));
  const words = fresh.length >= BOARD_SIZE ? fresh : pool;
  const board = dealBoard(words, starter);
  // Remember the last few boards' worth of words.
  const used = [...s.recent, ...board.map((c) => c.word)].slice(-BOARD_SIZE * 4);
  return { board, recent: used };
}

const freshTurn = { clueCount: 1 as number | null, guessesMade: 0, selected: null };

export const useSpymaster = create<SpymasterState>()(
  persist(
    (set) => ({
      phase: "setup",
      teams: TEAMS,
      settings: { packs: spyPacks.map((p) => p.id) },
      board: [],
      starter: "a",
      turn: "a",
      ...freshTurn,
      winner: null,
      ending: null,
      wins: { a: 0, b: 0 },
      recent: [],
      last: null,
      muted: false,

      renameTeam: (id, name) =>
        set((s) =>
          s.teams[id] && typeof name === "string" ? { teams: { ...s.teams, [id]: { ...s.teams[id], name } } } : s,
        ),
      setSpymaster: (id, name) =>
        set((s) =>
          s.teams[id] && typeof name === "string"
            ? { teams: { ...s.teams, [id]: { ...s.teams[id], spymaster: name } } }
            : s,
        ),
      togglePack: (id) =>
        set((s) => {
          const has = s.settings.packs.includes(id);
          if (has && s.settings.packs.length === 1) return s;
          if (!has && !spyPacks.some((p) => p.id === id)) return s;
          const packs = has ? s.settings.packs.filter((p) => p !== id) : [...s.settings.packs, id];
          return { settings: { packs } };
        }),

      startGame: () =>
        set((s) => {
          // The first game starts at random; after that, teams take turns going first.
          const starter: TeamId = Math.random() < 0.5 ? "a" : "b";
          return {
            phase: "clue",
            ...freshBoard(s, starter),
            starter,
            turn: starter,
            ...freshTurn,
            winner: null,
            ending: null,
            last: null,
            wins: { a: 0, b: 0 },
            teams: {
              a: { ...s.teams.a, name: s.teams.a.name.trim() || TEAMS.a.name },
              b: { ...s.teams.b, name: s.teams.b.name.trim() || TEAMS.b.name },
            },
          };
        }),

      setClueCount: (n) =>
        set((s) => {
          if (s.phase !== "clue") return s;
          if (n !== null && !(Number.isInteger(n) && n >= 0 && n <= 9)) return s;
          return { clueCount: n };
        }),
      startGuessing: () => set((s) => (s.phase === "clue" ? { phase: "guess", guessesMade: 0, selected: null } : s)),

      select: (index) =>
        set((s) => {
          if (s.phase !== "guess") return s;
          const card = s.board[index];
          if (!card || card.revealed) return s;
          return { selected: s.selected === index ? null : index };
        }),

      reveal: () =>
        set((s) => {
          if (s.phase !== "guess" || s.selected === null) return s;
          const index = s.selected;
          const card = s.board[index];
          if (!card || card.revealed) return { selected: null };
          const board = s.board.map((c, i) => (i === index ? { ...c, revealed: true } : c));
          const last = { word: card.word, owner: card.owner, by: s.turn };
          const wins = (team: TeamId) => ({ ...s.wins, [team]: s.wins[team] + 1 });

          if (card.owner === "trap") {
            const winner = other(s.turn);
            return { board, last, selected: null, phase: "gameover", winner, ending: "trap", wins: wins(winner) };
          }
          for (const team of ["a", "b"] as TeamId[]) {
            if (wordsLeft(board, team) === 0) {
              return { board, last, selected: null, phase: "gameover", winner: team, ending: "found", wins: wins(team) };
            }
          }
          if (card.owner === s.turn) {
            const guessesMade = s.guessesMade + 1;
            const outOfGuesses = s.clueCount !== null && guessesMade >= s.clueCount + 1;
            return outOfGuesses
              ? { board, last, phase: "clue", turn: other(s.turn), ...freshTurn }
              : { board, last, guessesMade, selected: null };
          }
          // A bystander or the other team's word: the turn passes.
          return { board, last, phase: "clue", turn: other(s.turn), ...freshTurn };
        }),

      endTurn: () =>
        set((s) => (s.phase === "guess" ? { phase: "clue", turn: other(s.turn), last: null, ...freshTurn } : s)),

      endGame: () =>
        set((s) =>
          s.phase === "clue" || s.phase === "guess"
            ? { phase: "gameover", winner: null, ending: "ended", selected: null }
            : s,
        ),
      rematch: () =>
        set((s) => {
          if (s.phase !== "gameover") return s;
          const starter = other(s.starter);
          return {
            phase: "clue",
            ...freshBoard(s, starter),
            starter,
            turn: starter,
            ...freshTurn,
            winner: null,
            ending: null,
            last: null,
          };
        }),
      newSetup: () => set({ phase: "setup", board: [], winner: null, ending: null, ...freshTurn }),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
    }),
    {
      name: STORAGE_KEYS.spymaster,
      version: 1,
      // Rehydrated manually after mount so server and client HTML match.
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        teams: s.teams,
        settings: s.settings,
        board: s.board,
        starter: s.starter,
        turn: s.turn,
        clueCount: s.clueCount,
        guessesMade: s.guessesMade,
        selected: s.selected,
        winner: s.winner,
        ending: s.ending,
        wins: s.wins,
        recent: s.recent,
        last: s.last,
        muted: s.muted,
      }),
    },
  ),
);
