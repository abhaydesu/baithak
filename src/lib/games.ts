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
  | "ranker"
  | "spy"
  | "confessor"
  | "accuser"
  | "whisperer"
  | "dealer"
  | "decider"
  | "usher"
  | "nobody"
  | "operator"
  | "monarch"
  | "outlier"
  | "doctor"
  | "host";

/** How the phone gets used at the table. Some games can be played more than one way. */
export type PhoneUse = "pass" | "middle" | "host" | "none";

export type GameType =
  | "deduction"
  | "acting-drawing"
  | "word-speed"
  | "quiz-trivia"
  | "icebreaker-debate";

export const GAME_TYPES: readonly { id: GameType; label: string }[] = [
  { id: "deduction", label: "Social deduction" },
  { id: "acting-drawing", label: "Acting & drawing" },
  { id: "word-speed", label: "Word games" },
  { id: "quiz-trivia", label: "Quiz & trivia" },
  { id: "icebreaker-debate", label: "Party & icebreakers" },
] as const;

export const GAME_TYPE_LABELS: Record<GameType, string> = Object.fromEntries(
  GAME_TYPES.map((t) => [t.id, t.label]),
) as Record<GameType, string>;

export const PHONE_USES: readonly { id: PhoneUse; label: string; hint: string }[] = [
  { id: "pass", label: "Pass the phone", hint: "It goes round, one person at a time" },
  { id: "middle", label: "Phone in the middle", hint: "Everyone watches the same screen" },
  { id: "host", label: "One person hosts", hint: "A host holds it and runs the game" },
  { id: "none", label: "No phone", hint: "Just talk" },
] as const;

export const PHONE_USE_LABELS: Record<PhoneUse, string> = Object.fromEntries(
  PHONE_USES.map((p) => [p.id, p.label]),
) as Record<PhoneUse, string>;

export interface CatalogGame {
  slug: string;
  title: string;
  tagline: string;
  href: string;
  /** How the phone is used; the first is the usual way. */
  phone: PhoneUse[];
  type: GameType;
  tone: Tone;
  character: CharacterKind;
  players: string;
  duration: string;
  /** Physical things you need beyond a phone. Empty = nothing extra. */
  needs: string[];
  /** Extra search aliases/terms (e.g. "family feud", "spy", "5 second rule"). */
  keywords: string[];
}

export const onScreenGames: CatalogGame[] = [
  {
    slug: "top-9",
    title: "Top 9",
    tagline: "Family Feud-style rounds with hidden answers and hype reveals.",
    href: "/games/top-9",
    phone: ["middle", "host"],
    type: "quiz-trivia",
    tone: "yellow",
    character: "host",
    players: "4–12",
    duration: "20–40 min",
    needs: [],
    keywords: ["family feud", "survey", "feud", "teams", "board", "answers"],
  },
  {
    slug: "pass-the-bomb",
    title: "Pass the Bomb",
    tagline: "Rapid-fire word guessing with a ticking timer and chaos.",
    href: "/games/pass-the-bomb",
    phone: ["pass"],
    type: "word-speed",
    tone: "red",
    character: "bomber",
    players: "3–10",
    duration: "10–20 min",
    needs: [],
    keywords: ["hot potato", "timer", "ticking", "rapid fire", "fast"],
  },
];

export const offlineCatalogGames: CatalogGame[] = [
  {
    slug: "mafia-werewolf",
    title: "Mafia / Werewolf",
    tagline:
      "Secret roles, quiet night moves and loud day debates. Find the Mafia before they take over the village.",
    href: "/games/offline/mafia-werewolf",
    phone: ["pass", "host"],
    type: "deduction",
    tone: "purple",
    character: "detective",
    players: "5–15",
    duration: "20–40 min",
    needs: [],
    keywords: ["werewolf", "villager", "detective", "doctor", "secret roles", "bluff", "accuse"],
  },
  {
    slug: "charades",
    title: "Charades",
    tagline:
      "Rapid-fire: act out as many words as you can before the clock runs out.",
    href: "/games/offline/charades",
    phone: ["pass"],
    type: "acting-drawing",
    tone: "orange",
    character: "actor",
    players: "4+",
    duration: "15–30 min",
    needs: [],
    keywords: ["acting", "mime", "gestures", "rapid fire", "teams"],
  },
  {
    slug: "dumb-charades",
    title: "Dumb Charades",
    tagline:
      "The classic: one team picks a movie, the other team's actor mimes it. No clock, just patience.",
    href: "/games/offline/dumb-charades",
    phone: ["pass"],
    type: "acting-drawing",
    tone: "purple",
    character: "mimer",
    players: "4+",
    duration: "20–40 min",
    needs: [],
    keywords: ["bollywood", "movies", "mime", "acting", "desi", "teams"],
  },
  {
    slug: "pictionary",
    title: "Pictionary",
    tagline: "Draw the prompt while your team races to guess it.",
    href: "/games/offline/pictionary",
    phone: ["pass"],
    type: "acting-drawing",
    tone: "blue",
    character: "artist",
    players: "4+",
    duration: "20–40 min",
    needs: ["Paper or whiteboard, or draw on screen"],
    keywords: ["draw", "drawing", "sketch", "whiteboard", "paper", "art", "teams", "tablet", "ipad", "canvas"],
  },
  {
    slug: "imposter",
    title: "Imposter",
    tagline:
      "Everyone gets the secret word except one. Give clues, then find the faker.",
    href: "/games/offline/imposter",
    phone: ["pass"],
    type: "deduction",
    tone: "green",
    character: "fibber",
    players: "3–15",
    duration: "10–30 min",
    needs: [],
    keywords: ["spy", "spyfall", "undercover", "faker", "bluff", "secret word", "accuse"],
  },
  {
    slug: "two-truths-one-lie",
    title: "Two Truths & a Lie",
    tagline:
      "Share three statements about yourself and let the group spot the lie.",
    href: "/games/offline/two-truths-one-lie",
    phone: ["none"],
    type: "icebreaker-debate",
    tone: "pink",
    character: "teller",
    players: "3+",
    duration: "10–20 min",
    needs: [],
    keywords: ["2 truths", "icebreaker", "bluff", "lie", "truth", "intro", "strangers", "conversation"],
  },
  {
    slug: "hot-seat",
    title: "Hot Seat",
    tagline:
      "One player sits with their back to the phone while their team describes words to them. Guess as many as you can before the clock runs out.",
    href: "/games/offline/hot-seat",
    phone: ["pass"],
    type: "word-speed",
    tone: "red",
    character: "hotseat",
    players: "4+",
    duration: "15–30 min",
    needs: [],
    keywords: ["heads up", "describe", "guessing", "teams", "verbal"],
  },
  {
    slug: "categories-quickfire",
    title: "Categories (Quickfire)",
    tagline:
      "Shout out as many answers to a category as you can before the clock runs out. No pens, no paper, just your voice.",
    href: "/games/offline/categories-quickfire",
    phone: ["pass"],
    type: "word-speed",
    tone: "green",
    character: "writer",
    players: "3+",
    duration: "10–20 min",
    needs: [],
    keywords: ["scattergories", "alphabet", "fast", "shout", "categories"],
  },
  {
    slug: "five-second-challenge",
    title: "Five Second Challenge",
    tagline:
      "Name three things in a category in five seconds. Sounds easy until the clock is ticking and everyone is staring at you.",
    href: "/games/offline/five-second-challenge",
    phone: ["pass"],
    type: "word-speed",
    tone: "orange",
    character: "jamun",
    players: "4+",
    duration: "15–25 min",
    needs: [],
    keywords: ["5 second rule", "5 seconds", "three things", "timer", "fast"],
  },
  {
    slug: "rank-your-friends",
    title: "Rank Your Friends",
    tagline:
      "Rank everyone in the room from best to worst on a topic, then argue about who is wrong.",
    href: "/games/offline/rank-your-friends",
    phone: ["pass"],
    type: "icebreaker-debate",
    tone: "pink",
    character: "vadapav",
    players: "3–10",
    duration: "20–40 min",
    needs: [],
    keywords: ["debate", "spicy", "voting", "tier list", "opinions", "arguments"],
  },
  {
    slug: "weakest-link",
    title: "The Weakest Link",
    tagline:
      "A quiz where the group votes someone out after every round, until one player is left.",
    href: "/games/offline/weakest-link",
    phone: ["host"],
    type: "quiz-trivia",
    tone: "blue",
    character: "paan",
    players: "5–10",
    duration: "20–30 min",
    needs: ["One non-playing quizmaster"],
    keywords: ["quiz", "trivia", "quizmaster", "bank", "elimination", "chain"],
  },
  {
    slug: "spectrum",
    title: "Spectrum",
    tagline:
      "One player sees a secret spot between two words, like Cold and Hot, and gives one clue. Everyone else works out where the spot is, with teams or without.",
    href: "/games/offline/spectrum",
    phone: ["pass"],
    type: "icebreaker-debate",
    tone: "pink",
    character: "bhutta",
    players: "3–12",
    duration: "20–40 min",
    needs: [],
    keywords: ["no teams", "wavelength", "dial", "scale", "clue", "guessing", "teams", "opinions", "psychic", "debate"],
  },
  {
    slug: "forbidden-words",
    title: "Forbidden Words",
    tagline:
      "Get your team to guess a word, without saying the five easy clue words listed on the card.",
    href: "/games/offline/forbidden-words",
    phone: ["pass"],
    type: "word-speed",
    tone: "orange",
    character: "pakora",
    players: "4+",
    duration: "15–30 min",
    needs: [],
    keywords: ["taboo", "banned words", "describe", "buzzer", "guessing", "teams", "articulate"],
  },
  {
    slug: "blind-ranking",
    title: "Blind Ranking",
    tagline:
      "Rank ten things from best to worst, but you only see them one at a time, and you can't move anything once it's placed.",
    href: "/games/offline/blind-ranking",
    phone: ["middle"],
    type: "icebreaker-debate",
    tone: "purple",
    character: "ranker",
    players: "2+",
    duration: "10–30 min",
    needs: [],
    keywords: ["blind rank", "ranking", "top 10", "tier list", "list", "debate", "opinions", "spicy", "sidemen"],
  },
  {
    slug: "spymaster",
    title: "Spymaster",
    tagline:
      "Two teams, 25 words. Your spymaster gives one-word clues so you can find your team's secret words before the other team finds theirs.",
    href: "/games/offline/spymaster",
    phone: ["middle"],
    type: "word-speed",
    tone: "blue",
    character: "spy",
    players: "4–12",
    duration: "15–30 min",
    needs: [],
    keywords: ["codenames", "code names", "spy", "clue", "word grid", "word association", "teams", "secret agents", "strategy", "no timer"],
  },
  {
    slug: "never-have-i-ever",
    title: "Never Have I Ever",
    tagline:
      "A statement comes up, and everyone who's done it has to own up. Lose a finger, take a sip, or just tell the story.",
    href: "/games/offline/never-have-i-ever",
    phone: ["middle"],
    type: "icebreaker-debate",
    tone: "orange",
    character: "confessor",
    players: "2–12",
    duration: "15–40 min",
    needs: [],
    keywords: ["party", "drinking game", "drinks", "10 fingers", "ten fingers", "confessions", "truth", "secrets", "questions", "after dark", "adults"],
  },
  {
    slug: "most-likely-to",
    title: "Most Likely To",
    tagline:
      "Who's most likely to miss their own flight? Count to three, point at someone, and see who your friends think you are.",
    href: "/games/offline/most-likely-to",
    phone: ["middle", "pass"],
    type: "icebreaker-debate",
    tone: "yellow",
    character: "accuser",
    players: "3–12",
    duration: "15–30 min",
    needs: [],
    keywords: ["party", "drinking game", "drinks", "who's most likely to", "whos most likely to", "pointing", "vote", "secret vote", "friends", "questions", "after dark", "adults"],
  },
  {
    slug: "paranoia",
    title: "Paranoia",
    tagline:
      "You read a secret question and say someone's name out loud. They only find out why if they win the coin toss.",
    href: "/games/offline/paranoia",
    phone: ["pass"],
    type: "icebreaker-debate",
    tone: "purple",
    character: "whisperer",
    players: "3–12",
    duration: "15–40 min",
    needs: [],
    keywords: ["party", "drinking game", "drinks", "whisper", "secret question", "coin toss", "coin flip", "heads or tails", "friends", "questions", "after dark", "adults"],
  },
  {
    slug: "higher-or-lower",
    title: "Higher or Lower",
    tagline:
      "Guess if the next card is higher or lower. The pot grows with every right guess, so pass it on before it lands on you.",
    href: "/games/offline/higher-or-lower",
    phone: ["pass"],
    type: "icebreaker-debate",
    tone: "red",
    character: "dealer",
    players: "2–12",
    duration: "10–20 min",
    needs: [],
    keywords: ["party", "drinking game", "drinks", "cards", "card game", "deck", "hi lo", "hi-lo", "high low", "luck", "push your luck"],
  },
  {
    slug: "would-you-rather",
    title: "Would You Rather",
    tagline:
      "Two choices, and you have to take one. The smaller side pays up, or argue it out and win people over.",
    href: "/games/offline/would-you-rather",
    phone: ["middle"],
    type: "icebreaker-debate",
    tone: "pink",
    character: "decider",
    players: "3–12",
    duration: "15–40 min",
    needs: [],
    keywords: ["wyr", "this or that", "dilemma", "choices", "debate", "argue", "questions", "party", "road trip", "couples", "friends", "after dark"],
  },
  {
    slug: "guess-the-movie-by-emoji",
    title: "Guess the Movie by Emoji",
    tagline:
      "Movies told in emoji, from Sholay to Shrek. Shout the title first, and use the hints if you're stuck.",
    href: "/games/offline/guess-the-movie-by-emoji",
    phone: ["middle"],
    type: "quiz-trivia",
    tone: "green",
    character: "usher",
    players: "2–12",
    duration: "10–25 min",
    needs: [],
    keywords: ["emoji", "emojis", "emoji quiz", "emoji movie quiz", "film", "films", "bollywood", "hollywood", "south indian", "tollywood", "cinema", "teams", "family"],
  },
  {
    slug: "who-am-i",
    title: "Who Am I?",
    tagline:
      "Phone on your forehead, a famous name on the screen. Everyone gives you clues, and you nod when you've got it.",
    href: "/games/offline/who-am-i",
    phone: ["pass"],
    type: "acting-drawing",
    tone: "blue",
    character: "nobody",
    players: "2–12",
    duration: "10–30 min",
    needs: [],
    keywords: ["forehead", "phone on forehead", "head", "tilt", "guess the name", "celebrity", "famous people", "characters", "clues", "describe", "family", "kids"],
  },
  {
    slug: "drawing-telephone",
    title: "Drawing Telephone",
    tagline:
      "Draw it, pass it on, guess it, pass it on. See what a cow on a scooter has turned into by the end.",
    href: "/games/offline/drawing-telephone",
    phone: ["pass"],
    type: "acting-drawing",
    tone: "purple",
    character: "operator",
    players: "3–12",
    duration: "10–40 min",
    needs: [],
    keywords: ["draw", "drawing", "sketch", "telephone pictionary", "broken picture telephone", "chinese whispers", "pass the drawing", "ipad", "tablet", "art", "family", "kids"],
  },
  {
    slug: "kings-cup",
    title: "King's Cup",
    tagline:
      "A virtual deck of cards where every rank has a rule — Waterfall, Categories, Make a Rule, and the dreaded fourth King.",
    href: "/games/offline/kings-cup",
    phone: ["middle", "pass"],
    type: "icebreaker-debate",
    tone: "red",
    character: "monarch",
    players: "2–12",
    duration: "15–30 min",
    needs: [],
    keywords: ["kings", "kings cup", "ring of fire", "circle of death", "drinking game", "drinks", "party", "cards", "deck", "waterfall", "question master", "house rules"],
  },
  {
    slug: "odd-question-out",
    title: "Odd Question Out",
    tagline:
      "Everyone secretly gets the same question except one person. Compare your answers and spot who got the sneaky twist.",
    href: "/games/offline/odd-question-out",
    phone: ["pass"],
    type: "deduction",
    tone: "purple",
    character: "outlier",
    players: "3–12",
    duration: "15–30 min",
    needs: [],
    keywords: ["odd one out", "imposter", "secret question", "fake question", "bluff", "accuse", "vote", "party", "paranoia", "after dark"],
  },
  {
    slug: "psychiatrist",
    title: "Psychiatrist",
    tagline:
      "One person steps out while everyone else gets a secret shared quirk. Ask questions, watch the room, and diagnose the rule.",
    href: "/games/offline/psychiatrist",
    phone: ["middle", "host"],
    type: "deduction",
    tone: "blue",
    character: "doctor",
    players: "4–12",
    duration: "15–30 min",
    needs: [],
    keywords: ["therapist", "quirk", "secret rule", "diagnosis", "improv", "acting", "detective", "guessing", "parlor game", "party", "family"],
  },
];

export const allGames: CatalogGame[] = [...onScreenGames, ...offlineCatalogGames];

/** Match and rank games against a free-text query across titles, types, keywords and details. */
export function searchGames(games: CatalogGame[], query: string): CatalogGame[] {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return games;

  const tokens = normalized.split(/\s+/).filter(Boolean);
  const scored: { game: CatalogGame; score: number; index: number }[] = [];

  for (let index = 0; index < games.length; index++) {
    const game = games[index];
    const title = game.title.toLowerCase();
    const titleWords = title.split(/[\s/()&-]+/).filter(Boolean);
    const typeLabel = GAME_TYPE_LABELS[game.type].toLowerCase();
    const phoneLabel = game.phone.map((p) => PHONE_USE_LABELS[p]).join(" ").toLowerCase();
    const propsLabel = game.needs.length === 0 ? "no props needed" : game.needs.join(" ").toLowerCase();
    const keywords = game.keywords.join(" ").toLowerCase();
    const haystack = [
      title,
      game.slug.replaceAll("-", " "),
      typeLabel,
      phoneLabel,
      propsLabel,
      keywords,
      game.tagline.toLowerCase(),
      game.players.toLowerCase(),
      game.duration.toLowerCase(),
    ].join(" ");

    if (!tokens.every((token) => haystack.includes(token))) continue;

    let score = 0;
    if (title.startsWith(normalized)) score += 100;
    else if (title.includes(normalized)) score += 60;

    for (const token of tokens) {
      if (titleWords.some((word) => word.startsWith(token))) score += 35;
      else if (title.includes(token)) score += 20;
      else if (typeLabel.includes(token) || keywords.includes(token)) score += 12;
      else score += 5;
    }

    scored.push({ game, score, index });
  }

  return scored
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((entry) => entry.game);
}
