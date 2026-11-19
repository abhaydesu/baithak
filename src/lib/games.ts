export type Tone =
  | "red"
  | "orange"
  | "yellow"
  | "green"
  | "blue"
  | "purple"
  | "pink"
  | "white";

export type CharacterKind =
  | "detective"
  | "actor"
  | "artist"
  | "fibber"
  | "teller"
  | "mimer"
  | "hotseat"
  | "writer"
  | "bomber"
  | "jamun"
  | "vadapav"
  | "paan"
  | "bhutta"
  | "pakora"
  | "host";

export type GameKind = "on-screen" | "offline";

export interface CatalogGame {
  slug: string;
  title: string;
  tagline: string;
  href: string;
  kind: GameKind;
  tone: Tone;
  character: CharacterKind;
  players: string;
  duration: string;
  /** Physical things you need beyond a phone. Empty = nothing extra. */
  needs: string[];
}

export const onScreenGames: CatalogGame[] = [
  {
    slug: "top-9",
    title: "Top 9",
    tagline: "Family Feud-style rounds with hidden answers and hype reveals.",
    href: "/games/top-9",
    kind: "on-screen",
    tone: "yellow",
    character: "host",
    players: "4–12",
    duration: "20–40 min",
    needs: [],
  },
  {
    slug: "pass-the-bomb",
    title: "Pass the Bomb",
    tagline: "Rapid-fire word guessing with a ticking timer and chaos.",
    href: "/games/pass-the-bomb",
    kind: "on-screen",
    tone: "red",
    character: "bomber",
    players: "3–10",
    duration: "10–20 min",
    needs: [],
  },
];

export const offlineCatalogGames: CatalogGame[] = [
  {
    slug: "mafia-werewolf",
    title: "Mafia / Werewolf",
    tagline:
      "Secret roles, quiet night moves and loud day debates. Find the Mafia before they take over the village.",
    href: "/games/offline/mafia-werewolf",
    kind: "offline",
    tone: "purple",
    character: "detective",
    players: "5–15",
    duration: "20–40 min",
    needs: [],
  },
  {
    slug: "charades",
    title: "Charades",
    tagline:
      "Rapid-fire: act out as many words as you can before the clock runs out.",
    href: "/games/offline/charades",
    kind: "offline",
    tone: "orange",
    character: "actor",
    players: "4+",
    duration: "15–30 min",
    needs: [],
  },
  {
    slug: "dumb-charades",
    title: "Dumb Charades",
    tagline:
      "The classic: one team picks a movie, the other team's actor mimes it. No clock, just patience.",
    href: "/games/offline/dumb-charades",
    kind: "offline",
    tone: "purple",
    character: "mimer",
    players: "4+",
    duration: "20–40 min",
    needs: [],
  },
  {
    slug: "pictionary",
    title: "Pictionary",
    tagline: "Draw the prompt while your team races to guess it.",
    href: "/games/offline/pictionary",
    kind: "offline",
    tone: "blue",
    character: "artist",
    players: "4+",
    duration: "20–40 min",
    needs: ["Paper or whiteboard", "Markers"],
  },
  {
    slug: "imposter",
    title: "Imposter",
    tagline:
      "Everyone gets the secret word except one. Give clues, then find the faker.",
    href: "/games/offline/imposter",
    kind: "offline",
    tone: "green",
    character: "fibber",
    players: "3–15",
    duration: "10–30 min",
    needs: [],
  },
  {
    slug: "two-truths-one-lie",
    title: "Two Truths & a Lie",
    tagline:
      "Share three statements about yourself and let the group spot the lie.",
    href: "/games/offline/two-truths-one-lie",
    kind: "offline",
    tone: "pink",
    character: "teller",
    players: "3+",
    duration: "10–20 min",
    needs: [],
  },
  {
    slug: "hot-seat",
    title: "Hot Seat",
    tagline:
      "One player sits with their back to the phone while their team describes words to them. Guess as many as you can before the clock runs out.",
    href: "/games/offline/hot-seat",
    kind: "offline",
    tone: "red",
    character: "hotseat",
    players: "4+",
    duration: "15–30 min",
    needs: [],
  },
  {
    slug: "categories-quickfire",
    title: "Categories (Quickfire)",
    tagline:
      "Shout out as many answers to a category as you can before the clock runs out. No pens, no paper, just your voice.",
    href: "/games/offline/categories-quickfire",
    kind: "offline",
    tone: "green",
    character: "writer",
    players: "3+",
    duration: "10–20 min",
    needs: [],
  },
  {
    slug: "five-second-challenge",
    title: "Five Second Challenge",
    tagline:
      "Name three things in a category in five seconds. Sounds easy until the clock is ticking and everyone is staring at you.",
    href: "/games/offline/five-second-challenge",
    kind: "offline",
    tone: "orange",
    character: "jamun",
    players: "4+",
    duration: "15–25 min",
    needs: [],
  },
  {
    slug: "rank-your-friends",
    title: "Rank Your Friends",
    tagline:
      "Rank everyone in the room from best to worst on a topic, then argue about who is wrong.",
    href: "/games/offline/rank-your-friends",
    kind: "offline",
    tone: "pink",
    character: "vadapav",
    players: "3–10",
    duration: "20–40 min",
    needs: [],
  },
  {
    slug: "weakest-link",
    title: "The Weakest Link",
    tagline:
      "A quiz where the group votes someone out after every round, until one player is left.",
    href: "/games/offline/weakest-link",
    kind: "offline",
    tone: "blue",
    character: "paan",
    players: "5–10",
    duration: "20–30 min",
    needs: ["One non-playing quizmaster"],
  },
];

export const allGames: CatalogGame[] = [...onScreenGames, ...offlineCatalogGames];
