export type Stake = "sips" | "clean";

export type CardActionKind =
  | "mate"
  | "rule"
  | "rhyme"
  | "category"
  | "question-master"
  | "king";

export interface RuleCopy {
  title: string;
  summary: string;
  detail: string;
}

export interface CardRule {
  /** 2..10, 11 Jack, 12 Queen, 13 King, 14 Ace */
  rank: number;
  label: string;
  sips: RuleCopy;
  clean: RuleCopy;
  kind?: CardActionKind;
}

export const KINGS_CUP_RULES: readonly CardRule[] = [
  {
    rank: 14,
    label: "A",
    sips: {
      title: "Waterfall",
      summary: "Everyone starts sipping at once.",
      detail:
        "You start sipping and everyone follows round the circle. Nobody can stop until the person before them stops.",
    },
    clean: {
      title: "Freeze!",
      summary: "Everyone freezes like a statue right now.",
      detail:
        "Nobody moves or laughs. The first person to break character takes a dare or a penalty point.",
    },
  },
  {
    rank: 2,
    label: "2",
    sips: {
      title: "You",
      summary: "Pick someone else to take a sip.",
      detail: "Point at anyone in the room. They take a sip — no arguing.",
    },
    clean: {
      title: "You",
      summary: "Pick someone else for a quick dare.",
      detail: "Point at anyone in the room. Give them a quick mini-dare or a penalty point.",
    },
  },
  {
    rank: 3,
    label: "3",
    sips: {
      title: "Me",
      summary: "You take a sip yourself.",
      detail: "Tough luck — this one is on you. Take a sip.",
    },
    clean: {
      title: "Me",
      summary: "Your turn to confess or take a point.",
      detail: "Tell the room one quick truth about your week, or take a penalty point.",
    },
  },
  {
    rank: 4,
    label: "4",
    sips: {
      title: "Floor",
      summary: "Last person to touch the floor sips.",
      detail: "Drop your hand to the floor straight away. Whoever is last takes a sip.",
    },
    clean: {
      title: "Floor",
      summary: "Last person to touch the floor loses.",
      detail: "Drop your hand to the floor straight away. Whoever is last takes a penalty point.",
    },
  },
  {
    rank: 5,
    label: "5",
    sips: {
      title: "Guys",
      summary: "All the guys take a sip.",
      detail:
        "Every guy in the room takes a sip. All-one-group table? Everyone wearing dark colours sips instead.",
    },
    clean: {
      title: "Dark colours",
      summary: "Everyone wearing black, navy or grey.",
      detail: "Anyone wearing a dark colour takes a penalty point (or does five jumping jacks).",
    },
  },
  {
    rank: 6,
    label: "6",
    sips: {
      title: "Girls",
      summary: "All the girls take a sip.",
      detail:
        "Every girl in the room takes a sip. All-one-group table? Everyone wearing bright or light colours sips instead.",
    },
    clean: {
      title: "Light colours",
      summary: "Everyone wearing white, yellow or bright colours.",
      detail: "Anyone wearing white or a bright colour takes a penalty point (or gives a compliment).",
    },
  },
  {
    rank: 7,
    label: "7",
    sips: {
      title: "Heaven",
      summary: "Hands up! Last person to point to the sky sips.",
      detail: "Throw both hands up straight away. The slowest reaction in the room takes a sip.",
    },
    clean: {
      title: "Heaven",
      summary: "Hands up! Last person to reach for the sky loses.",
      detail: "Throw both hands up straight away. The slowest reaction takes a penalty point.",
    },
  },
  {
    rank: 8,
    label: "8",
    kind: "mate",
    sips: {
      title: "Mate",
      summary: "Pick a partner — when you sip, they sip too.",
      detail: "Choose anyone at the table as your mate. From now on, whenever you have to sip, they join you.",
    },
    clean: {
      title: "Mate",
      summary: "Pick a partner — you share every forfeit.",
      detail: "Choose anyone at the table as your mate. Whenever you get a dare or point, they do too.",
    },
  },
  {
    rank: 9,
    label: "9",
    kind: "rhyme",
    sips: {
      title: "Rhyme",
      summary: "Say a word and rhyme round the circle.",
      detail:
        "Pick any word and go clockwise. Each person adds a real rhyme — first one to blank or repeat takes a sip.",
    },
    clean: {
      title: "Rhyme",
      summary: "Say a word and rhyme round the circle.",
      detail:
        "Pick any word and go clockwise. Each person adds a real rhyme — first one to blank or repeat takes a point.",
    },
  },
  {
    rank: 10,
    label: "10",
    kind: "category",
    sips: {
      title: "Categories",
      summary: "Pick a category and name one each round the circle.",
      detail:
        "Name a category like Indian street foods or IPL teams. Go round naming one each — first to stall or repeat sips.",
    },
    clean: {
      title: "Categories",
      summary: "Pick a category and name one each round the circle.",
      detail:
        "Name a category like Indian street foods or IPL teams. Go round naming one each — first to stall or repeat takes a point.",
    },
  },
  {
    rank: 11,
    label: "J",
    kind: "rule",
    sips: {
      title: "Make a Rule",
      summary: "Invent a house rule everyone has to obey.",
      detail:
        "Make up a rule that stays active for the rest of the game (like no saying 'bhai' or no pointing). Anyone who breaks it sips.",
    },
    clean: {
      title: "Make a Rule",
      summary: "Invent a house rule everyone has to obey.",
      detail:
        "Make up a rule that stays active for the rest of the game (like ending sentences with 'ji'). Anyone who breaks it takes a point.",
    },
  },
  {
    rank: 12,
    label: "Q",
    kind: "question-master",
    sips: {
      title: "Question Master",
      summary: "Nobody may answer your questions.",
      detail:
        "You're the Question Master until the next Queen is drawn. Anyone who answers a question you ask has to sip — unless they reply with a question.",
    },
    clean: {
      title: "Question Master",
      summary: "Nobody may answer your questions.",
      detail:
        "You're the Question Master until the next Queen is drawn. Anyone who falls for a question you ask takes a penalty point.",
    },
  },
  {
    rank: 13,
    label: "K",
    kind: "king",
    sips: {
      title: "King's Cup",
      summary: "Pour into the centre cup — the 4th King drinks it all.",
      detail:
        "Kings 1, 2 and 3 pour a splash of their drink into the cup in the middle. Whoever draws the 4th King finishes the King's Cup.",
    },
    clean: {
      title: "King's Cup",
      summary: "Add to the pot — the 4th King takes the big forfeit.",
      detail:
        "Kings 1, 2 and 3 each add one silly dare to the King's Cup pot. Whoever draws the 4th King performs the whole combo.",
    },
  },
];

const BY_RANK = new Map(KINGS_CUP_RULES.map((r) => [r.rank, r]));

export function ruleFor(rank: number): CardRule {
  return BY_RANK.get(rank) ?? KINGS_CUP_RULES[0];
}

export const RHYME_STARTERS = [
  "Chai",
  "Night",
  "Rain",
  "King",
  "Plate",
  "Cake",
  "Light",
  "Phone",
  "Star",
  "Moon",
  "Gold",
  "Game",
  "Blue",
  "Song",
  "Book",
  "Tree",
  "Fast",
  "Boat",
  "Door",
  "Ring",
  "Sweet",
  "Train",
  "Bell",
  "Coat",
  "Play",
  "Day",
  "Shoe",
  "Hot",
  "Tea",
  "Ball",
] as const;

export const CATEGORY_IDEAS = [
  "Indian street foods",
  "Bollywood villains",
  "IPL teams",
  "Hill stations in India",
  "Things in a kitchen",
  "90s cartoons",
  "Pizza toppings",
  "Car brands",
  "Indian sweets",
  "Things you lose at home",
  "Tea-time snacks",
  "Bollywood actors",
  "Board games",
  "Ice cream flavours",
  "Countries in Asia",
  "Things in a school bag",
  "Excuses for being late",
  "Superheroes",
  "Things that are yellow",
  "Indian cities",
  "Kitchen spices",
  "Musical instruments",
  "Sports played with a ball",
  "Things at an Indian wedding",
  "Breakfast foods",
  "Things in a fridge",
  "Dog breeds",
  "Hollywood franchises",
  "Cold drinks & sodas",
  "Cricket legends",
] as const;

export const RULE_IDEAS = [
  "No saying anyone's first name",
  "End every sentence with 'ji'",
  "No saying 'bhai' or 'bro'",
  "Use your other hand to drink or tap",
  "No pointing with one finger",
  "No saying 'yes' or 'no'",
  "Call everyone 'Captain'",
  "Start every sentence with 'Honestly…'",
  "No looking at your phone",
  "Tap the table twice before taking a turn",
  "No crossing your legs",
  "No saying numbers out loud",
  "Compliment the player on your left before drawing",
  "Talk in a whisper until the next Jack",
  "No swearing — polite words only",
  "Address the Question Master as 'Your Honour'",
] as const;
