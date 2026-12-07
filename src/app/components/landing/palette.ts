import type { RegularKind } from "@/lib/regulars";

/* The home page's colours: a neutral page, and five flat paints, one for each
   of the cast. Pale "fields" sit behind the characters on game cards. */

export const PAINT: Record<RegularKind, string> = {
  mukhiya: "#5a8bff",
  chupa: "#ff8abf",
  rangu: "#ffbf2f",
  dhoom: "#ff5a36",
  chhotu: "#1fb57a",
};

export const KINDS = Object.keys(PAINT) as RegularKind[];

export const FIELD = {
  sky: "#c9d7ff",
  lemon: "#f7ec8b",
  lilac: "#dccdff",
  blush: "#ffd3e4",
  mint: "#c0eed9",
  sand: "#f0e2cd",
  plum: "#4b3a9e",
  pine: "#14694d",
} as const;
