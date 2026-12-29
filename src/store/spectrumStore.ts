import { create } from "zustand";
import { persist } from "zustand/middleware";

import type { Tone } from "@/lib/games";
import { moveById } from "@/lib/moveById";
import {
  buildScalePool,
  pointsFor,
  randomTarget,
  scaleKey,
  spectrumPacks,
  type SpectrumScale,
} from "@/lib/spectrum/prompts";
import { STORAGE_KEYS } from "@/lib/storageKeys";

export const MAX_TEAMS = 4;
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 10;
/** Card swaps the clue-giver gets each turn. */
export const SWAPS_PER_TURN = 1;

/**
 * handoff → the clue-giver takes the phone
 * secret  → only they see the target and think of a clue
 * guess   → the team turns the dial (target hidden)
 * call    → the next team calls left or right of the needle
 * reveal  → the target is shown and points are scored
 *
 * Without teams, everyone but the clue-giver talks it over and places one
 * needle together, only the clue-giver scores, and "call" is skipped.
 */
export type Phase = "setup" | "handoff" | "secret" | "guess" | "call" | "reveal" | "gameover";

export type Side = "left" | "right";

export interface Team {
  id: string;
  name: string;
  tone: Tone;
  players: string[];
  /** Manual score corrections from the scoreboard. */
  bonus: number;
}

/** Someone taking their turn at giving clues, when there are no teams. */
export interface Player {
  id: string;
  name: string;
  /** Manual score corrections from the scoreboard. */
  bonus: number;
}

export type Mode = "teams" | "solo";

export interface Settings {
  /** Teams, or one clue-giver at a time against the whole room. */
  mode: Mode;
  /** Turns giving the clue, for each team or (without teams) each player. */
  turnsPerTeam: number;
  packs: string[];
  /** The next team calls left or right of the needle for a bonus point. */
  leftRight: boolean;
}

export interface TurnRecord {
  /** The team, or the clue-giving player when there are no teams. */
  teamId: string;
  giver: string | null;
  scale: SpectrumScale;
  target: number;
  needle: number;
  points: number;
  /** Who called left/right, and whether they got the point. */
  callerId: string | null;
  callerPoint: boolean;
}

interface SpectrumState {
  phase: Phase;
  teams: Team[];
  players: Player[];
  settings: Settings;
  turn: number;
  deck: SpectrumScale[];
  scale: SpectrumScale | null;
  /** 0 (left end) to 100 (right end). */
  target: number;
  needle: number;
  swapsUsed: number;
  call: Side | null;
  history: TurnRecord[];
  /** Scales already used, across games, so they don't repeat. */
  played: string[];
  notice: string | null;
  muted: boolean;

  // setup
  addTeam: () => void;
  removeTeam: (id: string) => void;
  renameTeam: (id: string, name: string) => void;
  setPlayers: (id: string, players: string[]) => void;
  addPlayer: () => void;
  removePlayer: (id: string) => void;
  renamePlayer: (id: string, name: string) => void;
  movePlayer: (id: string, overId: string) => void;
  updateSettings: (patch: Partial<Settings>) => void;
  togglePack: (id: string) => void;
  resetPlayed: () => void;
  startGame: () => void;

  // turn flow
  revealSecret: () => void;
  swapCard: () => void;
  hideSecret: () => void;
  setNeedle: (value: number) => void;
  lockIn: () => void;
  callSide: (side: Side) => void;
  nextTurn: () => void;

  // scores + game
  /** `id` is a team, or a player when there are no teams. */
  adjustScore: (id: string, delta: number) => void;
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

let idCounter = 0;
function makePlayer(index: number): Player {
  idCounter += 1;
  return { id: `p-${Date.now().toString(36)}-${idCounter}`, name: `Player ${index + 1}`, bonus: 0 };
}

export const defaultSettings: Settings = {
  mode: "teams",
  turnsPerTeam: 3,
  packs: spectrumPacks.map((p) => p.id),
  leftRight: true,
};

const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

// ------------------------------------------------------------------ helpers

export function currentTeam(state: Pick<SpectrumState, "teams" | "turn">) {
  return state.teams[state.turn % Math.max(1, state.teams.length)];
}

/** The team that calls left or right: the next one round. */
export function callingTeam(state: Pick<SpectrumState, "teams" | "turn">) {
  return state.teams[(state.turn + 1) % Math.max(1, state.teams.length)];
}

type Seats = Pick<SpectrumState, "teams" | "players" | "settings">;

export const isSolo = (s: Pick<SpectrumState, "settings">) => s.settings.mode === "solo";

/** How many turns make a round: one per team, or one per player. */
const seats = (s: Seats) => Math.max(1, isSolo(s) ? s.players.length : s.teams.length);

export function currentRound(state: Seats & Pick<SpectrumState, "turn">) {
  return Math.floor(state.turn / seats(state)) + 1;
}

/** Who gives the clue this turn, rotating through the team's players. */
export function currentGiver(state: Seats & Pick<SpectrumState, "turn">) {
  if (isSolo(state)) return soloGiver(state)?.name ?? null;
  const team = currentTeam(state);
  if (!team || team.players.length === 0) return null;
  return team.players[(currentRound(state) - 1) % team.players.length];
}

export const totalTurns = (s: Seats) => seats(s) * s.settings.turnsPerTeam;

/** Who gives the clue this turn, without teams. */
export const soloGiver = (s: Pick<SpectrumState, "players" | "turn">): Player | undefined =>
  s.players[s.turn % Math.max(1, s.players.length)];

/** Which side of the needle the target is on; null on a dead-centre hit. */
export function targetSide(target: number, needle: number): Side | null {
  if (target === needle) return null;
  return target < needle ? "left" : "right";
}

/** The caller scores when they're right, unless the team hit the bullseye. */
export function callerScores(target: number, needle: number, call: Side | null) {
  if (!call || pointsFor(target, needle) === 4) return false;
  return targetSide(target, needle) === call;
}

/** Works for teams, and for players when there are no teams. */
export function teamScore(team: Pick<Team, "id" | "bonus">, history: TurnRecord[]) {
  let score = team.bonus;
  for (const r of history) {
    if (r.teamId === team.id) score += r.points;
    if (r.callerId === team.id && r.callerPoint) score += 1;
  }
  return score;
}

/** Takes the next scale off the deck, reshuffling when the packs run out. */
function drawScale(state: SpectrumState) {
  let { deck, played } = state;
  let notice: string | null = null;

  if (deck.length === 0) {
    const pool = buildScalePool(state.settings.packs);
    const playedSet = new Set(played);
    let fresh = pool.filter((s) => !playedSet.has(scaleKey(s)));
    if (fresh.length === 0) {
      const keys = new Set(pool.map(scaleKey));
      played = played.filter((k) => !keys.has(k));
      fresh = pool;
      notice = "You've used every card in these packs, so they've been reshuffled.";
    }
    deck = shuffle(fresh);
  }

  const [scale, ...rest] = deck;
  return {
    scale: scale ?? null,
    deck: rest,
    played: scale ? [...played.filter((k) => k !== scaleKey(scale)), scaleKey(scale)] : played,
    notice,
  };
}

function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

const freshTurn = {
  scale: null,
  target: 50,
  needle: 50,
  swapsUsed: 0,
  call: null,
};

// ------------------------------------------------------------------ store

export const useSpectrum = create<SpectrumState>()(
  persist(
    (set, get) => ({
      phase: "setup",
      teams: [makeTeam(0), makeTeam(1)],
      players: [0, 1, 2, 3].map(makePlayer),
      settings: defaultSettings,
      turn: 0,
      deck: [],
      ...freshTurn,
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
      updateSettings: (patch) =>
        set((s) => {
          const settings = { ...s.settings, ...patch };
          if (settings.packs.length === 0) return s;
          return patch?.packs ? { settings, deck: [] } : { settings };
        }),
      togglePack: (id) =>
        set((s) => {
          const has = s.settings.packs.includes(id);
          if (has && s.settings.packs.length === 1) return s;
          const packs = has ? s.settings.packs.filter((p) => p !== id) : [...s.settings.packs, id];
          return { settings: { ...s.settings, packs }, deck: [] };
        }),
      resetPlayed: () => set({ played: [], deck: [] }),

      startGame: () => {
        const s = get();
        if (s.settings.packs.length === 0) return;
        set({
          phase: "handoff",
          teams: s.teams.map((t, i) => ({
            ...t,
            name: t.name.trim() || TEAM_PRESETS[i % TEAM_PRESETS.length].name,
            bonus: 0,
          })),
          players: s.players.map((p, i) => ({ ...p, name: p.name.trim() || `Player ${i + 1}`, bonus: 0 })),
          turn: 0,
          history: [],
          deck: [],
          ...freshTurn,
          notice: null,
        });
      },

      revealSecret: () =>
        set((s) => {
          if (s.phase !== "handoff") return s;
          const dealt = drawScale(s);
          return {
            phase: "secret",
            scale: dealt.scale,
            deck: dealt.deck,
            played: dealt.played,
            notice: dealt.notice,
            target: randomTarget(),
            needle: 50,
            swapsUsed: 0,
            call: null,
          };
        }),

      swapCard: () =>
        set((s) => {
          if (s.phase !== "secret" || s.swapsUsed >= SWAPS_PER_TURN) return s;
          const dealt = drawScale(s);
          return {
            scale: dealt.scale,
            deck: dealt.deck,
            played: dealt.played,
            notice: dealt.notice ?? s.notice,
            target: randomTarget(),
            swapsUsed: s.swapsUsed + 1,
          };
        }),

      hideSecret: () => set((s) => (s.phase === "secret" ? { phase: "guess", needle: 50 } : s)),

      setNeedle: (value) =>
        set((s) => (s.phase === "guess" && Number.isFinite(value) ? { needle: clamp(value) } : s)),

      lockIn: () =>
        set((s) => {
          if (s.phase !== "guess") return s;
          // Calling left/right needs a second team and a miss worth arguing over.
          const canCall = !isSolo(s) && s.settings.leftRight && pointsFor(s.target, s.needle) !== 4;
          return { phase: canCall ? "call" : "reveal", call: null };
        }),

      callSide: (side) => set((s) => (s.phase === "call" ? { phase: "reveal", call: side } : s)),

      nextTurn: () =>
        set((s) => {
          if (s.phase !== "reveal" || !s.scale) return s;
          const scorer = isSolo(s) ? soloGiver(s) : currentTeam(s);
          if (!scorer) return s;
          const caller = s.call ? callingTeam(s) : null;
          const record: TurnRecord = {
            teamId: scorer.id,
            giver: currentGiver(s),
            scale: s.scale,
            target: s.target,
            needle: s.needle,
            points: pointsFor(s.target, s.needle),
            callerId: caller?.id ?? null,
            callerPoint: callerScores(s.target, s.needle, s.call),
          };
          const turn = s.turn + 1;
          return {
            history: [...s.history, record],
            turn,
            phase: turn >= totalTurns(s) ? "gameover" : "handoff",
            ...freshTurn,
            notice: null,
          };
        }),

      adjustScore: (id, delta) =>
        set((s) => ({
          teams: s.teams.map((t) => (t.id === id ? { ...t, bonus: t.bonus + delta } : t)),
          players: s.players.map((p) => (p.id === id ? { ...p, bonus: p.bonus + delta } : p)),
        })),

      endGame: () => {
        // A turn that's already been revealed still counts.
        if (get().phase === "reveal") get().nextTurn();
        if (get().phase === "setup") return;
        set({ phase: "gameover", ...freshTurn });
      },
      rematch: () => get().startGame(),
      newSetup: () =>
        set((s) => ({
          phase: "setup",
          teams: s.teams.map((t) => ({ ...t, bonus: 0 })),
          players: s.players.map((p) => ({ ...p, bonus: 0 })),
          history: [],
          turn: 0,
          ...freshTurn,
          notice: null,
        })),
      toggleMuted: () => set((s) => ({ muted: !s.muted })),
      dismissNotice: () => set({ notice: null }),
    }),
    {
      name: STORAGE_KEYS.spectrum,
      version: 3,
      migrate: (persisted, version) => {
        const state = persisted as Partial<SpectrumState>;
        // v2 added playing without teams.
        if (version < 2 && state.settings) {
          state.settings = { ...defaultSettings, ...state.settings };
        }
        // v3: without teams, the room shares one needle instead of one each.
        if (version === 2 && state.settings?.mode === "solo" && state.phase !== "setup") {
          Object.assign(state, { phase: "setup", turn: 0, history: [], ...freshTurn });
        }
        return state as SpectrumState;
      },
      // Rehydrated manually after mount so server and client HTML match.
      skipHydration: true,
      partialize: (s) => ({
        phase: s.phase,
        teams: s.teams,
        players: s.players,
        settings: s.settings,
        turn: s.turn,
        deck: s.deck,
        scale: s.scale,
        target: s.target,
        needle: s.needle,
        swapsUsed: s.swapsUsed,
        call: s.call,
        history: s.history,
        played: s.played,
        muted: s.muted,
      }),
    },
  ),
);
