import { STORAGE_KEYS } from "@/lib/storageKeys";

export interface PlayableGameMeta {
  /** Where the game saves progress, used to offer "Resume game". */
  storageKey: string;
  /** The details page; the game itself lives at `${detailsHref}/play`. */
  detailsHref: string;
}

/**
 * Pure metadata for games with a full play mode, kept separate from the client
 * game components so details pages don't bundle every game engine.
 */
const META = {
  pictionary: {
    storageKey: STORAGE_KEYS.pictionary,
    detailsHref: "/games/offline/pictionary",
  },
  "top-9": {
    storageKey: STORAGE_KEYS.top9,
    detailsHref: "/games/top-9",
  },
  charades: {
    storageKey: STORAGE_KEYS.charades,
    detailsHref: "/games/offline/charades",
  },
  "dumb-charades": {
    storageKey: STORAGE_KEYS.dumbCharades,
    detailsHref: "/games/offline/dumb-charades",
  },
  imposter: {
    storageKey: STORAGE_KEYS.imposter,
    detailsHref: "/games/offline/imposter",
  },
  "mafia-werewolf": {
    storageKey: STORAGE_KEYS.mafia,
    detailsHref: "/games/offline/mafia-werewolf",
  },
  "pass-the-bomb": {
    storageKey: STORAGE_KEYS.bomb,
    detailsHref: "/games/pass-the-bomb",
  },
  "hot-seat": {
    storageKey: STORAGE_KEYS.hotSeat,
    detailsHref: "/games/offline/hot-seat",
  },
  "categories-quickfire": {
    storageKey: STORAGE_KEYS.categories,
    detailsHref: "/games/offline/categories-quickfire",
  },
  "five-second-challenge": {
    storageKey: STORAGE_KEYS.fiveSecond,
    detailsHref: "/games/offline/five-second-challenge",
  },
  "rank-your-friends": {
    storageKey: STORAGE_KEYS.rank,
    detailsHref: "/games/offline/rank-your-friends",
  },
  "weakest-link": {
    storageKey: STORAGE_KEYS.weakest,
    detailsHref: "/games/offline/weakest-link",
  },
  spectrum: {
    storageKey: STORAGE_KEYS.spectrum,
    detailsHref: "/games/offline/spectrum",
  },
  "forbidden-words": {
    storageKey: STORAGE_KEYS.forbidden,
    detailsHref: "/games/offline/forbidden-words",
  },
  "blind-ranking": {
    storageKey: STORAGE_KEYS.blind,
    detailsHref: "/games/offline/blind-ranking",
  },
  spymaster: {
    storageKey: STORAGE_KEYS.spymaster,
    detailsHref: "/games/offline/spymaster",
  },
  "never-have-i-ever": {
    storageKey: STORAGE_KEYS.never,
    detailsHref: "/games/offline/never-have-i-ever",
  },
  "most-likely-to": {
    storageKey: STORAGE_KEYS.likely,
    detailsHref: "/games/offline/most-likely-to",
  },
  paranoia: {
    storageKey: STORAGE_KEYS.paranoia,
    detailsHref: "/games/offline/paranoia",
  },
  "higher-or-lower": {
    storageKey: STORAGE_KEYS.hilo,
    detailsHref: "/games/offline/higher-or-lower",
  },
  "would-you-rather": {
    storageKey: STORAGE_KEYS.rather,
    detailsHref: "/games/offline/would-you-rather",
  },
  "guess-the-movie-by-emoji": {
    storageKey: STORAGE_KEYS.emoji,
    detailsHref: "/games/offline/guess-the-movie-by-emoji",
  },
  "who-am-i": {
    storageKey: STORAGE_KEYS.whoami,
    detailsHref: "/games/offline/who-am-i",
  },
  "drawing-telephone": {
    storageKey: STORAGE_KEYS.telephone,
    detailsHref: "/games/offline/drawing-telephone",
  },
  "kings-cup": {
    storageKey: STORAGE_KEYS.kingsCup,
    detailsHref: "/games/offline/kings-cup",
  },
  "odd-question-out": {
    storageKey: STORAGE_KEYS.oddQuestion,
    detailsHref: "/games/offline/odd-question-out",
  },
  psychiatrist: {
    storageKey: STORAGE_KEYS.psychiatrist,
    detailsHref: "/games/offline/psychiatrist",
  },
} satisfies Record<string, PlayableGameMeta>;

export type PlayableSlug = keyof typeof META;

export const playableMeta: Record<string, PlayableGameMeta> = META;

export function isPlayable(slug: string): boolean {
  return Object.hasOwn(playableMeta, slug);
}

export function playProps(slug: string) {
  if (!Object.hasOwn(playableMeta, slug)) return undefined;
  const game = playableMeta[slug];
  return {
    href: `${game.detailsHref}/play`,
    storageKey: game.storageKey,
  };
}
