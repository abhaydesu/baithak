import surveyMeta from "@/data/top9/survey-meta.json";
import { charadesCategories } from "./charades/words";
import { allGames } from "./games";
import { imposterCategories } from "./imposter/words";
import { originalQuestions } from "./top9/originals";
import { pictionaryCategories } from "./words/pictionary";
import type { RegularKind } from "./regulars";

const roundDown = (n: number, to: number) => Math.floor(n / to) * to;
const fmt = (n: number) => n.toLocaleString("en-IN");

export interface HomeStats {
  gameCount: number;
  noPropsCount: number;
  top9Boards: string;
  imposterWords: number;
  imposterPacks: number;
  drawActWords: number;
}

export function getHomeStats(): HomeStats {
  const imposterWordTotal = imposterCategories.reduce((n, c) => n + c.words.length, 0);
  const pictionaryWordTotal = pictionaryCategories.reduce(
    (n, c) => n + Object.values(c.words).flat().length,
    0,
  );
  const charadesWordTotal = charadesCategories.reduce(
    (n, c) => n + Object.values(c.words).flat().length,
    0,
  );
  const top9Total = surveyMeta.total + originalQuestions.length;

  return {
    gameCount: allGames.length,
    noPropsCount: allGames.filter((g) => g.needs.length === 0).length,
    top9Boards: fmt(roundDown(top9Total, 500)),
    imposterWords: roundDown(imposterWordTotal, 50),
    imposterPacks: imposterCategories.length,
    drawActWords: roundDown(pictionaryWordTotal + charadesWordTotal, 50),
  };
}

/**
 * The home page sorts the catalogue by the kind of evening it makes, so a
 * visitor can choose by mood. Every game belongs to exactly one group.
 */
export interface GameGroup {
  id: string;
  title: string;
  blurb: string;
  /** The regular this kind of game belongs to (see src/lib/regulars.ts). */
  host: RegularKind;
  slugs: string[];
}

export const GAME_GROUPS: GameGroup[] = [
  {
    id: "bluff",
    title: "Bluff and accuse",
    blurb: "Secret roles, poker faces and a vote at the end.",
    host: "chupa",
    slugs: ["imposter", "mafia-werewolf", "two-truths-one-lie", "weakest-link", "spectrum", "blind-ranking", "spymaster", "odd-question-out"],
  },
  {
    id: "spill",
    title: "Spill and tease",
    blurb: "Confessions, accusations, and finding out what your friends really think.",
    host: "chhotu",
    slugs: ["never-have-i-ever", "most-likely-to", "paranoia", "would-you-rather", "rank-your-friends", "kings-cup"],
  },
  {
    id: "act",
    title: "Act and draw",
    blurb: "Mime it, sketch it, and let your team shout guesses.",
    host: "rangu",
    slugs: ["dumb-charades", "charades", "pictionary", "hot-seat", "forbidden-words", "who-am-i", "drawing-telephone", "psychiatrist"],
  },
  {
    id: "fast",
    title: "Fast and loud",
    blurb: "Ticking clocks, quick answers and plenty of noise.",
    host: "dhoom",
    slugs: ["top-9", "pass-the-bomb", "five-second-challenge", "categories-quickfire", "higher-or-lower", "guess-the-movie-by-emoji"],
  },
];
