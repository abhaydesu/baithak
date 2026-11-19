import { STORAGE_KEYS } from "@/lib/storageKeys";

export interface PlayableGameMeta {
  /** Where the game saves progress, used to offer "Resume game". */
  storageKey: string;
  /** The details page; the game itself lives at `${detailsHref}/play`. */
  detailsHref: string;
  /** One line on the "Play now" card. */
  pitch: string;
}

/**
 * Pure metadata for games with a full play mode, kept separate from the client
 * game components so details pages don't bundle every game engine.
 */
const META = {
  pictionary: {
    storageKey: STORAGE_KEYS.pictionary,
    detailsHref: "/games/offline/pictionary",
    pitch: "Set up teams and let this phone run the game.",
  },
  "top-9": {
    storageKey: STORAGE_KEYS.top9,
    detailsHref: "/games/top-9",
    pitch: "Name your teams, pick a host (or don't), and bring up the board.",
  },
  charades: {
    storageKey: STORAGE_KEYS.charades,
    detailsHref: "/games/offline/charades",
    pitch: "Set up teams, then pass the phone to whoever's acting.",
  },
  "dumb-charades": {
    storageKey: STORAGE_KEYS.dumbCharades,
    detailsHref: "/games/offline/dumb-charades",
    pitch: "Set up teams, then pass the phone to whoever's picking.",
  },
  imposter: {
    storageKey: STORAGE_KEYS.imposter,
    detailsHref: "/games/offline/imposter",
    pitch: "Add everyone in seating order and deal the cards.",
  },
  "mafia-werewolf": {
    storageKey: STORAGE_KEYS.mafia,
    detailsHref: "/games/offline/mafia-werewolf",
    pitch: "Add everyone in seating order, deal the roles and start the night.",
  },
  "pass-the-bomb": {
    storageKey: STORAGE_KEYS.bomb,
    detailsHref: "/games/pass-the-bomb",
    pitch: "Add everyone in seating order, pick a fuse and light it.",
  },
  "hot-seat": {
    storageKey: STORAGE_KEYS.hotSeat,
    detailsHref: "/games/offline/hot-seat",
    pitch: "Set up teams, then hand the phone to whoever's describing.",
  },
  "categories-quickfire": {
    storageKey: STORAGE_KEYS.categories,
    detailsHref: "/games/offline/categories-quickfire",
    pitch: "Add everyone in seating order and pick your categories.",
  },
  "five-second-challenge": {
    storageKey: STORAGE_KEYS.fiveSecond,
    detailsHref: "/games/offline/five-second-challenge",
    pitch: "Name your teams, pick your categories and start the clock.",
  },
  "rank-your-friends": {
    storageKey: STORAGE_KEYS.rank,
    detailsHref: "/games/offline/rank-your-friends",
    pitch: "Add everyone, pick your topics and start ranking.",
  },
  "weakest-link": {
    storageKey: STORAGE_KEYS.weakest,
    detailsHref: "/games/offline/weakest-link",
    pitch: "Add the players, pick a quizmaster and start the clock.",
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
    pitch: game.pitch,
  };
}
