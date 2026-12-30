import type { RegularKind } from "@/lib/regulars";
import { FIELD } from "./palette";

/* Each game's picture: a field of colour, who is on it, and where the game's
   object sits. Drawn by GameScene.tsx. Adding a game means adding a line. */

type Pose = "rest" | "left" | "right" | "cheer";
/* [x, y, width, turn]: the middle of the thing, in % of the picture */
export type Spot = [x: number, y: number, w: number, turn?: number];
export interface Scene {
  field: keyof typeof FIELD;
  who: { kind: RegularKind; pose?: Pose; at: Spot }[];
  glyph: Spot;
  /** The object goes behind them, not in front */
  behind?: boolean;
}

/* Neighbours in catalogue order never share a field or a character */
export const SCENES: Record<string, Scene> = {
  "top-9": { field: "lemon", who: [{ kind: "mukhiya", pose: "right", at: [39, 58, 58] }], glyph: [76, 34, 40] },
  "pass-the-bomb": { field: "sky", who: [{ kind: "dhoom", pose: "cheer", at: [50, 64, 62] }], glyph: [53, 19, 36, 8] },
  "mafia-werewolf": { field: "plum", who: [{ kind: "chupa", at: [50, 60, 68] }], glyph: [50, 28, 50, -6] },
  charades: { field: "blush", who: [{ kind: "chhotu", pose: "left", at: [58, 59, 60] }], glyph: [22, 34, 40] },
  "dumb-charades": { field: "lilac", who: [{ kind: "dhoom", pose: "right", at: [40, 59, 58] }], glyph: [77, 31, 42, 8] },
  pictionary: { field: "pine", who: [{ kind: "rangu", pose: "left", at: [58, 58, 62] }], glyph: [20, 36, 42, 6] },
  imposter: { field: "lemon", who: [{ kind: "chupa", pose: "right", at: [41, 57, 64] }], glyph: [78, 34, 42, 8] },
  "two-truths-one-lie": { field: "sky", who: [{ kind: "chhotu", at: [38, 60, 58] }], glyph: [76, 33, 46] },
  "hot-seat": { field: "mint", who: [{ kind: "dhoom", pose: "cheer", at: [50, 42, 52] }], glyph: [50, 64, 76], behind: true },
  "categories-quickfire": { field: "blush", who: [{ kind: "mukhiya", pose: "left", at: [60, 58, 58] }], glyph: [23, 34, 42, -8] },
  "five-second-challenge": { field: "lilac", who: [{ kind: "rangu", pose: "right", at: [40, 59, 60] }], glyph: [78, 32, 42, 8] },
  "rank-your-friends": {
    field: "sand",
    who: [
      { kind: "mukhiya", at: [27, 41, 27] },
      { kind: "chupa", pose: "cheer", at: [50, 26, 30] },
      { kind: "chhotu", at: [73, 49, 26] },
    ],
    glyph: [50, 63, 98],
    behind: true,
  },
  "weakest-link": { field: "sky", who: [{ kind: "rangu", pose: "right", at: [40, 59, 60] }], glyph: [76, 32, 44] },
  spectrum: { field: "mint", who: [{ kind: "mukhiya", pose: "left", at: [60, 59, 58] }], glyph: [23, 33, 46, -6] },
  "forbidden-words": { field: "blush", who: [{ kind: "dhoom", pose: "right", at: [40, 59, 60] }], glyph: [77, 32, 42, 8] },
  "blind-ranking": { field: "lemon", who: [{ kind: "chhotu", pose: "left", at: [60, 59, 58] }], glyph: [24, 33, 44, -6] },
  spymaster: { field: "plum", who: [{ kind: "chupa", pose: "right", at: [40, 59, 60] }], glyph: [77, 32, 40, 8] },
  "never-have-i-ever": { field: "mint", who: [{ kind: "rangu", pose: "left", at: [60, 59, 60] }], glyph: [22, 31, 42, -8] },
  "most-likely-to": { field: "lemon", who: [{ kind: "dhoom", pose: "right", at: [40, 60, 58] }], glyph: [77, 33, 44, -6] },
  paranoia: { field: "plum", who: [{ kind: "chupa", pose: "left", at: [60, 59, 60] }], glyph: [23, 32, 42, -6] },
  "higher-or-lower": { field: "sky", who: [{ kind: "mukhiya", pose: "right", at: [40, 59, 60] }], glyph: [77, 33, 46, 6] },
  "would-you-rather": { field: "blush", who: [{ kind: "chhotu", pose: "right", at: [38, 60, 58] }], glyph: [75, 40, 52] },
  "guess-the-movie-by-emoji": { field: "pine", who: [{ kind: "dhoom", pose: "left", at: [61, 59, 58] }], glyph: [24, 35, 46, -8] },
  "who-am-i": { field: "lilac", who: [{ kind: "chupa", at: [50, 62, 62] }], glyph: [50, 31, 46] },
  "drawing-telephone": { field: "sand", who: [{ kind: "rangu", pose: "left", at: [62, 59, 58] }], glyph: [25, 36, 48, -4] },
  "kings-cup": { field: "plum", who: [{ kind: "mukhiya", pose: "cheer", at: [40, 59, 60] }], glyph: [76, 33, 44, 6] },
  "odd-question-out": { field: "mint", who: [{ kind: "chupa", pose: "right", at: [40, 59, 60] }], glyph: [77, 32, 44, 6] },
  psychiatrist: { field: "lemon", who: [{ kind: "dhoom", pose: "left", at: [60, 59, 60] }], glyph: [23, 33, 44, -6] },
};

export const sceneFor = (slug: string): Scene => SCENES[slug] ?? SCENES["top-9"];

/** A game's own colour, and the text colour that reads on it. */
export function fieldFor(slug: string) {
  const { field } = sceneFor(slug);
  const deep = field === "plum" || field === "pine";
  return { color: FIELD[field], on: deep ? "#ffffff" : "#1c1917", deep };
}
