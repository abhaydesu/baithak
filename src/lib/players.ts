import { moveById } from "@/lib/moveById";

/* The player list the one-by-one games share: add, remove, rename, reorder. */

export interface Player {
  id: string;
  name: string;
}

let idCounter = 0;
export function makePlayer(index: number): Player {
  idCounter += 1;
  return { id: `p-${Date.now().toString(36)}-${idCounter}`, name: `Player ${index + 1}` };
}

export const makePlayers = (n: number) => Array.from({ length: n }, (_, i) => makePlayer(i));

/** Blank names get their seat number back when a game starts. */
export const namedPlayers = (players: Player[]) =>
  players.map((p, i) => ({ ...p, name: p.name.trim() || `Player ${i + 1}` }));

export interface PlayerActions {
  addPlayer: () => void;
  removePlayer: (id: string) => void;
  renamePlayer: (id: string, name: string) => void;
  movePlayer: (id: string, overId: string) => void;
}

type Update = (s: { players: Player[] }) => { players: Player[] };

/** Spread into a store: `...playerActions(set, 3, 12)`. */
export function playerActions(set: (update: Update) => void, min: number, max: number): PlayerActions {
  const change = (fn: (players: Player[]) => Player[]) => set((s) => ({ players: fn(s.players) }));
  return {
    addPlayer: () => change((ps) => (ps.length >= max ? ps : [...ps, makePlayer(ps.length)])),
    removePlayer: (id) => change((ps) => (ps.length <= min ? ps : ps.filter((p) => p.id !== id))),
    renamePlayer: (id, name) => change((ps) => ps.map((p) => (p.id === id ? { ...p, name } : p))),
    movePlayer: (id, overId) => change((ps) => moveById(ps, id, overId)),
  };
}
