import type { Tone } from "@/lib/games";
import type { RegularKind } from "@/lib/regulars";
import { KINDS } from "../landing/palette";

/* Who plays whom once a game starts: every player and every team gets one of
   the regulars, and keeps them for the whole game. */

/** A player's regular, by their seat in the circle. */
export const seatKind = (seat: number): RegularKind => KINDS[Math.max(0, seat) % KINDS.length];

const BY_TONE: Record<string, RegularKind> = {
  blue: "mukhiya",
  pink: "chupa",
  purple: "chupa",
  yellow: "rangu",
  orange: "rangu",
  red: "dhoom",
  green: "chhotu",
  white: "chhotu",
};

const TONE_OF: Record<RegularKind, Tone> = {
  mukhiya: "blue",
  chupa: "pink",
  rangu: "yellow",
  dhoom: "red",
  chhotu: "green",
};

/** A team's regular: the one in the team's colour. */
export const toneKind = (tone: string): RegularKind => BY_TONE[tone] ?? "mukhiya";

/** The tone matching a regular's paint. */
export const kindTone = (kind: RegularKind): Tone => TONE_OF[kind];

/** The regular of one player in the list. */
export const playerKind = (players: { id: string }[], id: string | null | undefined): RegularKind =>
  seatKind(players.findIndex((p) => p.id === id));
