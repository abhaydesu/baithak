import { blindPacks, blindTopics } from "./blind/topics";
import { topicPacks } from "./categories/topics";
import { charadesCategories } from "./charades/words";
import { movieCount as emojiMovieCount, moviePacks } from "./emoji/movies";
import type { Faq } from "./faq";
import { forbiddenCategories } from "./forbidden/cards";
import { COUNTS } from "./gameGuides";
import { imposterCategories, parseEntry } from "./imposter/words";
import { CATEGORY_IDEAS, KINGS_CUP_RULES, RHYME_STARTERS, RULE_IDEAS } from "./kingsCup/rules";
import { likelyBank, likelyCount } from "./likely/prompts";
import { neverBank, neverCount } from "./never/statements";
import { oddQuestionBank, oddQuestionCount, splitPair } from "./oddQuestion/pairs";
import { paranoiaBank, paranoiaCount } from "./paranoia/questions";
import { psychiatristBank, psychiatristCount } from "./psychiatrist/quirks";
import { rankPacks } from "./rank/topics";
import { ratherBank, ratherCount, sidesOf } from "./rather/prompts";
import { spectrumPacks } from "./spectrum/prompts";
import { originalQuestions } from "./top9/originals";
import { quizPacks } from "./weakest/questions";
import { nameBank, nameCount } from "./whoami/names";
import { pictionaryCategories } from "./words/pictionary";

/**
 * The word banks as pages of their own, at /words/[slug].
 *
 * People search for a game's words as often as for the game ("imposter game
 * words list hindi", "dumb charades movies bollywood hard"), whether or not
 * they want an app. Each page has to be worth opening by itself: the real
 * list, a picker, and how to choose. Don't add one that only rewords another
 * (see docs/search.md).
 */
export interface ListItem {
  text: string;
  /** Hint, answer or banned words. The picker keeps it hidden until asked. */
  detail?: string;
}

export interface ListSection {
  id: string;
  title: string;
  note?: string;
  items: ListItem[];
}

export interface WordList {
  slug: string;
  /** Short name for menus and links. */
  label: string;
  /** The page's h1. */
  title: string;
  metaTitle: string;
  metaDescription: string;
  /** Opens the page: what's here, in two or three sentences. */
  lead: string;
  /** Games that use this list; the first is the one the page sends you to. */
  games: string[];
  /** Short words sit side by side; anything longer gets a line each. */
  layout: "words" | "lines";
  /** What one item is called: "Pick a word", "Pick a movie". */
  noun: string;
  /** What the hidden detail is called, if there is one. */
  detailLabel?: string;
  sections: ListSection[];
  tips: { title: string; body: string }[];
  faqs: Faq[];
  /** A brand the page mentions, for the "not connected" line. */
  brand?: string;
}

type Level = "easy" | "medium" | "hard";
const LEVELS: Level[] = ["easy", "medium", "hard"];
const plain = (words: string[]): ListItem[] => words.map((text) => ({ text }));
const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const MOVIES = ["bollywood", "hollywood", "south"];
const movieCategories = charadesCategories.filter((c) => MOVIES.includes(c.id));
const bollywood = charadesCategories.find((c) => c.id === "bollywood")!;
const movieCount = movieCategories.flatMap((c) => Object.values(c.words).flat()).length;
const bollywoodCount = Object.values(bollywood.words).flat().length;
const charadesWords = charadesCategories.filter((c) => !MOVIES.includes(c.id));
const charadesCount = charadesWords.flatMap((c) => Object.values(c.words).flat()).length;
const desiPacks = imposterCategories.filter((c) => c.desi);

/** Enough boards to host a round from, with the rest kept for the game. */
const FEUD_SAMPLE = 20;
const desiBoards = originalQuestions.filter((q) => q.categories.includes("desi"));
/** Per pack, so the quiz isn't spoiled for people who go on to play it. */
const QUIZ_SAMPLE = 12;

const list = {
  imposter: {
    slug: "imposter-game-words",
    label: "Imposter words",
    title: "Imposter game words list",
    metaTitle: `Imposter game words: ${COUNTS.imposter} Hindi & Bollywood`,
    metaDescription: `${COUNTS.imposter} Imposter game words in ${imposterCategories.length} packs, each with a hint: desi khana, Bollywood, cricket, shaadi, festivals and more. Pick one at random or play free.`,
    lead: `${COUNTS.imposter} words in ${imposterCategories.length} packs, and ${desiPacks.length} of the packs are Indian: food, Bollywood, cricket, festivals, shaadi and home. Each word has a one-word hint for the imposter.`,
    games: ["imposter"],
    layout: "words",
    noun: "word",
    detailLabel: "Hint",
    sections: imposterCategories.map((c) => ({
      id: c.id,
      title: c.label,
      items: c.words.map((entry) => {
        const { word, hint } = parseEntry(entry, c.id);
        return { text: word, detail: hint };
      }),
    })),
    tips: [
      {
        title: "What makes a good word",
        body: "Everyone has to know it, and there should be at least five different things to say about it. “Biryani” gives you rice, Hyderabad, Eid, dum and Sunday. “Cumin” gives you almost nothing.",
      },
      {
        title: "For a mixed group",
        body: "If some people didn't grow up in India, use the food, animals, jobs and places packs. One person who has never heard the word looks exactly like the imposter.",
      },
      {
        title: "For a harder game",
        body: "Give the imposter only the pack name, or nothing. Movies are the hardest pack to fake, because a clue like “train” fits so many films.",
      },
      {
        title: "Playing without the app",
        body: "One person has to sit out to choose the word, write it on chits and mark one chit “imposter”. On the phone nobody sits out, because it deals the cards.",
      },
    ],
    faqs: [
      {
        question: "What are good Hindi words for the Imposter game?",
        answer:
          "Things everyone at home has an opinion on: jugaad, pressure cooker, Sharma ji ka beta, baraat and gully cricket. Look at the Desi life, Desi ghar and Shaadi season packs above.",
      },
      {
        question: "How do you pick a word without anyone seeing it?",
        answer:
          "If you use the list yourself, you can't be a player that round. In the free Imposter game the phone picks the word and shows it to one person at a time, so everyone plays.",
        link: { href: "/games/offline/imposter", label: "Play Imposter" },
      },
      {
        question: "What should the imposter's hint be?",
        answer:
          "Loosely linked, never a giveaway. For Masala Dosa the hint is “South”, which helps them bluff but still leaves hundreds of possible words.",
      },
    ],
  },

  movies: {
    slug: "dumb-charades-movies",
    label: "Dumb charades movies",
    title: "Dumb charades movies, easy to hard",
    metaTitle: `Dumb charades movies: ${movieCount} Bollywood & more`,
    metaDescription: `${bollywoodCount} Bollywood movies for dumb charades, plus Hollywood and South Indian films, sorted easy, medium and hard. Pick one at random or let your phone run the game.`,
    lead: `${movieCount} movie names sorted by how hard they are to act: ${bollywoodCount} from Bollywood, then Hollywood and South Indian hits. Send this to the team that's choosing, or let the picker decide.`,
    games: ["dumb-charades", "charades"],
    layout: "words",
    noun: "movie",
    sections: movieCategories.flatMap((c) =>
      LEVELS.map((level) => ({
        id: `${c.id}-${level}`,
        title: `${c.label}: ${level}`,
        note:
          c.id !== "bollywood"
            ? undefined
            : {
                easy: "Short titles with one clear action or thing to point to.",
                medium: "Everyone knows the film, but you'll need to act word by word.",
                hard: "Long titles, abstract words and a few that are just cruel.",
              }[level],
        items: plain(c.words[level]),
      })),
    ),
    tips: [
      {
        title: "What makes a title hard",
        body: "Length matters less than you'd think. A long title made of things you can act, like Chennai Express, is easier than a short one made of ideas, like Tamasha.",
      },
      {
        title: "Act the smallest word first",
        body: "In Dum Laga Ke Haisha, get “dum” by pretending to lift something. Once one word lands, someone in your team will usually shout the whole title.",
      },
      {
        title: "Be fair to the other team",
        body: "Pick films that at least one person on their team has heard of. A title nobody knows isn't hard, it's just a long silence.",
      },
      {
        title: "Handy signals",
        body: "Crank a camera for a movie, fingers for the number of words, fingers on your forearm for syllables, and tug your ear for “sounds like”.",
      },
    ],
    faqs: [
      {
        question: "What is the toughest movie name for dumb charades?",
        answer:
          "Try Kabhi Khushi Kabhie Gham, Zindagi Na Milegi Dobara or Jaane Bhi Do Yaaro. Long titles full of feelings and everyday words are much harder to mime than a single action.",
      },
      {
        question: "Which movies are easy for beginners and kids?",
        answer:
          "Frozen, Titanic, The Lion King, Dangal, Krrish and Dhoom. Each has one action or character that gives it away in seconds.",
      },
      {
        question: "Is there an app that picks the movie for you?",
        answer:
          "Baithak's Dumb Charades does it in the browser, with nothing to install. The choosing team gets three titles to pick from or types their own, and skipped titles go back in the deck.",
        link: { href: "/games/offline/dumb-charades", label: "Play Dumb Charades" },
      },
    ],
  },

  charades: {
    slug: "charades-words",
    label: "Charades words",
    title: "Charades words and ideas",
    metaTitle: `Charades words: ${charadesCount} ideas, easy to hard`,
    metaDescription: `${charadesCount} charades words sorted easy, medium and hard: songs, famous people, TV shows, animals, everyday actions, cricket and desi moments. With a random picker.`,
    lead: `${charadesCount} things to act out that aren't movie titles: songs, famous faces, shows, animals, cricket and scenes from every Indian household. They're sorted from easy to hard.`,
    games: ["charades", "hot-seat"],
    layout: "words",
    noun: "word",
    sections: charadesWords.map((c) => ({
      id: c.id,
      title: c.label,
      items: LEVELS.flatMap((level) => c.words[level].map((text) => ({ text: capital(text) }))),
    })),
    tips: [
      {
        title: "For kids",
        body: "Start with Animals and Everyday actions. Every word there is something they can do with their whole body, and nobody needs to be able to read a long title.",
      },
      {
        title: "For the family",
        body: "Desi moments is the pack where grandparents win. Mix it with Songs, so every generation gets a turn it's good at.",
      },
      {
        title: "How many you need",
        body: "A fast team gets through 6 to 8 words a minute. For two teams with three one-minute turns each, have about 50 words ready.",
      },
    ],
    faqs: [
      {
        question: "What are funny things to act out in charades?",
        answer:
          "Everyday scenes beat famous names, because everyone recognises themselves. Look at the Desi moments and Everyday actions packs above.",
      },
      {
        question: "Can I use these words for Hot Seat or Heads Up?",
        answer:
          "Yes. Any word people can act out can also be described out loud. Our Hot Seat game uses the same packs.",
        link: { href: "/games/offline/hot-seat", label: "Play Hot Seat" },
      },
    ],
    brand: "Heads Up!",
  },

  pictionary: {
    slug: "pictionary-words",
    label: "Pictionary words",
    title: "Pictionary words: easy, medium and hard",
    metaTitle: `Pictionary words: ${COUNTS.pictionary} easy, medium and hard ideas`,
    metaDescription: `${COUNTS.pictionary} Pictionary words you can actually draw, sorted easy, medium and hard, including an Indian pack. Pick one at random or play free with a timer and scores.`,
    lead: `${COUNTS.pictionary} words to draw, picked because a normal person with a normal pen can draw them. Easy words are one object, medium ones need some detail, and hard ones are scenes and ideas.`,
    games: ["pictionary"],
    layout: "words",
    noun: "word",
    sections: LEVELS.flatMap((level) =>
      pictionaryCategories.map((c) => ({
        id: `${level}-${c.id}`,
        title: `${capital(level)}: ${c.label}`,
        items: plain(c.words[level].map(capital)),
      })),
    ),
    tips: [
      {
        title: "Choosing a level",
        body: "Use easy words for children and the first round. Medium suits most adults. Save hard words for people who say they're good at this.",
      },
      {
        title: "For an office",
        body: "Add things only your team would know: the coffee machine, the Monday call, the office plant. Write your own word when it's your turn to choose.",
      },
      {
        title: "For a stuck artist",
        body: "Draw the place first and the thing second. A pitch makes a bat obvious, and a kitchen makes a pressure cooker obvious.",
      },
    ],
    faqs: [
      {
        question: "What are Indian words for Pictionary?",
        answer: "The Desi life pack has 60 of them across all three levels, from things in every kitchen to whole wedding scenes.",
      },
      {
        question: "Can two teams use this list without cheating?",
        answer:
          "Use the picker and pass the phone to the drawer, or play the full game, which shows the word only to the drawer and keeps time.",
        link: { href: "/games/offline/pictionary", label: "Play Pictionary" },
      },
    ],
  },

  feud: {
    slug: "indian-family-feud-questions",
    label: "Indian Family Feud questions",
    title: "Indian Family Feud questions with answers",
    metaTitle: "Indian Family Feud questions with answers",
    metaDescription: `${FEUD_SAMPLE} Family Feud-style questions for Indian families, each with nine ranked answers and points: weddings, aunties, chai, trains and cricket. Host one tonight.`,
    lead: `${FEUD_SAMPLE} questions written for Indian families, each with nine answers and points, so you can host a round from this page. We wrote them ourselves, and the points are our guess at what a crowd would say, not a real survey.`,
    games: ["top-9"],
    layout: "lines",
    noun: "question",
    detailLabel: "Answers",
    sections: [
      {
        id: "questions",
        title: "Questions and answers",
        items: desiBoards.slice(0, FEUD_SAMPLE).map((q) => ({
          text: q.prompt,
          detail: q.answers.map((a) => `${a.text} (${a.points})`).join(", "),
        })),
      },
    ],
    tips: [
      {
        title: "Hosting from this page",
        body: "You read the question, and one player from each team races to answer. The higher answer takes control. That team keeps naming answers until they get three wrong, then the other team gets one chance to steal.",
      },
      {
        title: "Judging close answers",
        body: "If someone says “shaadi kab hai” for “When are you getting married?”, give it to them. Accept anything that means the same thing, in any language.",
      },
      {
        title: "How many you need",
        body: "Five questions make a game of about 20 to 30 minutes. Double the points on the last one, so nobody is out of it early.",
      },
      {
        title: "Letting the phone do it",
        body: `Top 9 is our version with hidden boards, strikes and scores. It has ${COUNTS.top9Desi - FEUD_SAMPLE} more desi boards that aren't on this page, so you won't have seen the answers.`,
      },
    ],
    faqs: [
      {
        question: "Can I play this online for free?",
        answer:
          "Yes. Top 9 is free, runs in the browser and needs no sign-up. One phone or laptop shows the board to everyone in the room.",
        link: { href: "/games/top-9", label: "Play Top 9" },
      },
      {
        question: "Are these from the Indian TV show?",
        answer: "No. They're original questions written for Baithak and have no link to any TV show.",
      },
    ],
    brand: "Family Feud",
  },

  taboo: {
    slug: "taboo-words",
    label: "Taboo-style cards",
    title: "Taboo words with the words you can't say",
    metaTitle: `Taboo words: ${COUNTS.forbidden} Indian cards with forbidden words`,
    metaDescription: `${COUNTS.forbidden} Taboo-style cards for Indian groups, each with five words you can't say: samosa, IPL, baraat and more. Pick one at random or play with a timer and buzzer.`,
    lead: `${COUNTS.forbidden} cards for playing a Taboo-style game, each with a word to describe and the five words you can't use. They're written for Indian groups, so the clues are ones your friends will get.`,
    games: ["forbidden-words"],
    layout: "lines",
    noun: "card",
    detailLabel: "Can't say",
    sections: forbiddenCategories.map((c) => ({
      id: c.id,
      title: c.label,
      items: c.cards.map(([word, ...banned]) => ({ text: word, detail: banned.join(", ") })),
    })),
    tips: [
      {
        title: "Describe where, not what",
        body: "The banned words cover what a thing is. They rarely cover where you'd find it, who uses it or when you last had it.",
      },
      {
        title: "Agree on Hindi first",
        body: "Decide before you start whether “aloo” counts when “potato” is banned. We say it does, or the game gets too easy.",
      },
      {
        title: "Making your own cards",
        body: "Write the word, then the first five things you'd say to describe it. Those five are your banned words.",
      },
    ],
    faqs: [
      {
        question: "How many cards do you need for a game?",
        answer:
          "About 6 to 10 per minute of play. Two teams with three one-minute turns each will use 40 to 60 cards, so this list lasts for a few games.",
      },
      {
        question: "Is there a free version with a buzzer?",
        answer:
          "Yes. Forbidden Words is our free version: the phone deals these cards, runs the clock, and has a buzz button for the other team.",
        link: { href: "/games/offline/forbidden-words", label: "Play Forbidden Words" },
      },
    ],
    brand: "Taboo",
  },

  fiveSecond: {
    slug: "five-second-rule-questions",
    label: "Five-second questions",
    title: "Name three things: 5 Second Rule questions",
    metaTitle: `5 Second Rule questions: ${COUNTS.topics} to play, with a picker`,
    metaDescription: `${COUNTS.topics} questions for a 5 Second Rule-style game or a round of Categories: Indian, food, everyday, world, pop culture and silly ones. Name three before time's up.`,
    lead: `${COUNTS.topics} categories to use two ways. Name three things in five seconds, or name as many as you can in a minute. Put “Name three” in front of any of them.`,
    games: ["five-second-challenge", "categories-quickfire"],
    layout: "lines",
    noun: "category",
    sections: topicPacks.map((p) => ({ id: p.id, title: p.label, items: plain(p.topics) })),
    tips: [
      {
        title: "Why broad is better",
        body: "The fun is in knowing hundreds of answers and still going blank. If a category only has five possible answers, people fail because they don't know, and that isn't funny.",
      },
      {
        title: "For kids",
        body: "Use Everyday and Food & drink, give them ten seconds, and let them name two things if they're under eight.",
      },
      {
        title: "For the Categories game",
        body: "Give each player 45 seconds and count their answers. Add a starting letter when people get too good.",
      },
    ],
    faqs: [
      {
        question: "Do you need a special timer?",
        answer:
          "Any five-second timer works. Our free Five Second Challenge shows the category and starts the clock at the same moment, so nobody gets extra thinking time.",
        link: { href: "/games/offline/five-second-challenge", label: "Play Five Second Challenge" },
      },
      {
        question: "What counts as a wrong answer?",
        answer: "Repeats, “umm”, and anything that doesn't fit. If it's close, let the other team decide quickly and move on.",
      },
    ],
    brand: "5 Second Rule",
  },

  spectrum: {
    slug: "wavelength-prompts",
    label: "Wavelength-style prompts",
    title: "Wavelength prompts and spectrum cards",
    metaTitle: `Wavelength prompts: ${COUNTS.spectrum} classic & desi cards`,
    metaDescription: `${COUNTS.spectrum} prompts for a Wavelength-style game: classic pairs like Cold and Hot, a desi pack, and hot takes to argue about. Pick one at random or play on one phone.`,
    lead: `${COUNTS.spectrum} pairs of opposites for a Wavelength-style game, in three packs: classic, desi and hot takes. One person knows the spot between the two ends and gives a single clue.`,
    games: ["spectrum"],
    layout: "words",
    noun: "pair",
    sections: spectrumPacks.map((p) => ({
      id: p.id,
      title: p.label,
      items: p.scales.map(([left, right]) => ({ text: `${left} ↔ ${right}` })),
    })),
    tips: [
      {
        title: "Playing with only this list",
        body: "Pick a pair. One person thinks of a number from 1 to 10 between the two ends, then names one thing that fits it. Everyone else agrees on a number. Within one of it is a win.",
      },
      {
        title: "Which pairs work best",
        body: "Pairs with no correct answer. “Cheap to Expensive” has facts in it, while “Bad gift to Great gift” starts an argument, and the argument is the game.",
      },
      {
        title: "Making your own",
        body: "Take something your group already argues about, like which cousin is always late, and make the two extremes your ends.",
      },
    ],
    faqs: [
      {
        question: "Can you play without the board or a spinner?",
        answer:
          "Yes, with numbers as described above, or with our free game Spectrum, which gives you the dial, the hidden target and the scoring on one phone.",
        link: { href: "/games/offline/spectrum", label: "Play Spectrum" },
      },
    ],
    brand: "Wavelength",
  },

  blind: {
    slug: "blind-ranking-topics",
    label: "Blind ranking topics",
    title: "Blind ranking topics, with ten items each",
    metaTitle: `Blind ranking topics: ${COUNTS.blind} ideas with all ten items`,
    metaDescription: `${COUNTS.blind} blind ranking topics with the ten items ready to use: street food, Bollywood, cricketers, footballers, pizza toppings and more. Free generator included.`,
    lead: `${COUNTS.blind} topics, each with ten things ready to rank. Read them out one at a time, and don't let anyone see what's coming.`,
    games: ["blind-ranking"],
    layout: "lines",
    noun: "topic",
    detailLabel: "Items",
    sections: blindPacks.map((p) => ({
      id: p.id,
      title: p.label,
      items: blindTopics
        .filter((t) => t.pack === p.id)
        .map((t) => ({ text: t.title, detail: t.items.join(", ") })),
    })),
    tips: [
      {
        title: "Mix the order",
        body: "Don't save the best for last every time. The game works because people never know whether to hold the top spot, so shuffle the ten before you read them.",
      },
      {
        title: "Making your own",
        body: "Choose ten things everyone in the room knows, with at least three that could be number one. If there's a clear winner, there's nothing to worry about.",
      },
      {
        title: "Filming it",
        body: "Have one person read the items from behind the camera, and don't tell whoever is ranking what the topic is until you start.",
      },
    ],
    faqs: [
      {
        question: "Is there a generator that shows them one by one?",
        answer:
          "Yes. Our free Blind Ranking game shuffles the ten items, shows them one at a time and locks each into its spot.",
        link: { href: "/games/offline/blind-ranking", label: "Play Blind Ranking" },
      },
    ],
  },

  rank: {
    slug: "rank-your-friends-questions",
    label: "Rank your friends questions",
    title: "Rank your friends questions",
    metaTitle: `Rank your friends: ${COUNTS.rank} funny questions for groups`,
    metaDescription: `${COUNTS.rank} Rank Your Friends questions that start arguments without ending friendships: who'd be late to their own wedding, who leaves people on read. With a picker.`,
    lead: `${COUNTS.rank} questions for ranking everyone in the room. They also work as “who is most likely to” questions, where the whole group points at one person.`,
    games: ["rank-your-friends"],
    layout: "lines",
    noun: "question",
    sections: rankPacks.map((p) => ({ id: p.id, title: p.label, items: plain(p.topics) })),
    tips: [
      {
        title: "Keep it about habits",
        body: "Questions about what people do, like losing keys or ignoring calls, stay funny. Questions about looks, money or exes don't.",
      },
      {
        title: "Make them defend it",
        body: "The ranking is only half the game. Ask why the last person is last, and let them answer back before anyone votes.",
      },
    ],
    faqs: [
      {
        question: "How many people do you need?",
        answer: "3 to 10. With 3 there are only two people to rank, so 5 or more is much better.",
        link: { href: "/games/offline/rank-your-friends", label: "Play Rank Your Friends" },
      },
    ],
  },

  quiz: {
    slug: "weakest-link-questions",
    label: "Quick quiz questions",
    title: "Weakest Link-style questions and answers",
    metaTitle: "Weakest Link questions and answers for a home quiz",
    metaDescription: `${QUIZ_SAMPLE * quizPacks.length} quick quiz questions with one-word answers for a Weakest Link-style game: general knowledge, India, films, sport and science. Easy to hard.`,
    lead: `${QUIZ_SAMPLE * quizPacks.length} quick questions with short answers, so a quizmaster can read, judge and move on in a few seconds. There are ${QUIZ_SAMPLE} from each of the ${quizPacks.length} packs in the game.`,
    games: ["weakest-link"],
    layout: "lines",
    noun: "question",
    detailLabel: "Answer",
    sections: quizPacks.map((p) => ({
      id: p.id,
      title: p.label,
      // Spread across the pack, which is written easy to hard
      items: Array.from({ length: QUIZ_SAMPLE }, (_, i) => {
        const { q, a } = p.questions[Math.floor((i * p.questions.length) / QUIZ_SAMPLE)];
        return { text: q, detail: a };
      }),
    })),
    tips: [
      {
        title: "Read fast",
        body: "The clock is what makes it tense. Don't repeat a question unless someone asks, and say “correct” or give the right answer straight away.",
      },
      {
        title: "How many you need",
        body: "A quick group gets through 8 or so a minute. A full game with eight players can use around 60, which is why the phone version keeps more.",
      },
    ],
    faqs: [
      {
        question: "Where can I get more questions?",
        answer: `Our free game has ${COUNTS.quiz} questions and shows the answers only to the quizmaster. It also runs the clock, the chain and the votes.`,
        link: { href: "/games/offline/weakest-link", label: "Play The Weakest Link" },
      },
    ],
    brand: "The Weakest Link",
  },

  truths: {
    slug: "two-truths-and-a-lie-examples",
    label: "Two truths and a lie examples",
    title: "Two truths and a lie examples",
    metaTitle: "Two truths and a lie: funny, work & student sets",
    metaDescription:
      "Ready-made two truths and a lie examples for friends, work, students and Indian families, plus a simple way to write your own that nobody will guess.",
    lead: "Sets of three to borrow or change. Swap in your own details so two of them are true for you, then pick any one to be the lie. None of them sounds more made up than the others, which is the whole trick.",
    games: ["two-truths-one-lie"],
    layout: "lines",
    noun: "set",
    sections: [
      {
        id: "funny",
        title: "Funny",
        items: plain([
          "I once waved back at someone who was waving at the person behind me, then pretended to stretch. I have never finished a packet of chips in one sitting. I've been locked in a public bathroom.",
          "I've fallen asleep in a cinema and woken up during a different film. I once called my teacher “Mummy” in front of the class. I've eaten a dog biscuit by mistake.",
          "I've sent a screenshot of a chat to the person in the chat. I once walked into the wrong wedding and stayed for dinner. I've been chased by a goose.",
          "I can't whistle. I've worn two different shoes to work. I once clapped alone at the end of a speech that wasn't over.",
        ]),
      },
      {
        id: "work",
        title: "For work",
        items: plain([
          "I've never had a full cup of coffee. I once joined the wrong company's meeting and stayed for ten minutes. My first job was tutoring two brothers in maths.",
          "I've worked from a train for a whole day. I type with only four fingers. I was the class monitor for three years.",
          "I've been on local TV. I keep a paper to-do list. I've never missed a flight.",
          "I moved house four times before I was ten. I can solve a Rubik's cube. I've run a half marathon.",
        ]),
      },
      {
        id: "students",
        title: "For students",
        items: plain([
          "I've read the same book five times. I once wore my uniform to school on a holiday. I've broken the same arm twice.",
          "I have a cousin who was born on the same day as me. I've never been to a zoo. I once won a spoon race.",
          "I learned to swim before I could ride a bicycle. I've been to three different schools. I've slept through a fire drill.",
          "I once submitted my homework with my sister's name on it. I can say the alphabet backwards. I've had stitches on my chin.",
        ]),
      },
      {
        id: "desi",
        title: "For Indian friends and family",
        items: plain([
          "I've never watched Sholay. I once danced in a stranger's baraat. I don't like mangoes.",
          "I've travelled 24 hours in a general coach. I've met someone from the IPL. I've never learned to ride a scooter.",
          "I once got off at the wrong station and didn't notice for an hour. I've eaten 30 golgappas in one go. I've never burst a cracker.",
          "My parents picked my name out of a TV serial. I've been to more than ten weddings in one season. I've never tasted paan.",
        ]),
      },
    ],
    tips: [
      {
        title: "Write the lie by changing one detail",
        body: "Take something true and change the place, the person or the number. You already know the story, so you won't get caught when people ask questions.",
      },
      {
        title: "Make your truths odd",
        body: "The best truths sound invented. Think of a time something went wrong: a missed train, a wrong house, a mix-up with a name.",
      },
      {
        title: "Match the lengths",
        body: "People give lies more detail than they need. Keep all three to one short sentence, and say the lie first or second instead of last.",
      },
      {
        title: "At work, keep it light",
        body: "Avoid health, relationships, religion and salary. Travel, food, school and first jobs give you plenty.",
      },
    ],
    faqs: [
      {
        question: "How do you play?",
        answer:
          "Say three things about yourself, two true and one false. The group asks questions for a minute, then everyone points at the one they think is the lie. You get a point for each person you fool.",
        link: { href: "/games/offline/two-truths-one-lie", label: "Full rules and tips" },
      },
      {
        question: "What lies are too easy to spot?",
        answer:
          "Anything huge, like meeting a film star, and anything your friends can check. A lie should be a little boring.",
      },
    ],
  },

  never: {
    slug: "never-have-i-ever-questions",
    label: "Never Have I Ever questions",
    title: "Never Have I Ever questions",
    metaTitle: `Never Have I Ever: ${neverCount} funny & desi lines`,
    metaDescription: `${neverCount} Never Have I Ever statements across ${neverBank.packs.length} packs, including Desi life, everyday sins, travel and school days. Pick one at random or play free.`,
    lead: `${neverCount} Never Have I Ever statements across ${neverBank.packs.length} packs — everyday habits, Indian family and wedding moments, travel and more. Pick one at random or open the full game to track fingers on one phone.`,
    games: ["never-have-i-ever"],
    layout: "lines",
    noun: "statement",
    sections: neverBank.packs.map((p) => ({
      id: p.id,
      title: p.label,
      items: p.prompts.map((line) => ({ text: `Never have I ever ${line}.` })),
    })),
    tips: [
      {
        title: "Aim for a 50/50 split",
        body: "The best statements make half the room own up and half stay quiet. If everyone has done it — or nobody would ever admit to it — skip ahead.",
      },
      {
        title: "Follow the story, not the score",
        body: "When only one person puts a finger down, pause for ten seconds and ask what happened. The game is really an excuse for those stories.",
      },
      {
        title: "Match the packs to the room",
        body: "Everyday sins and Desi life work for cousins and mixed ages. Keep the separate After dark pack inside the game for late-night adult groups.",
      },
      {
        title: "Use ten fingers or zero drinks",
        body: "Start everyone with ten fingers up and drop one each time you've done it. Last person with fingers left wins — no drinks required.",
      },
    ],
    faqs: [
      {
        question: "What are good clean Never Have I Ever questions for Indian groups?",
        answer:
          "Shared desi experiences work best: going to a wedding just for the food, pretending to study when your mum walked in, or being compared to Sharma ji ka beta. See the Desi life pack above.",
      },
      {
        question: "How many fingers do you start with in Never Have I Ever?",
        answer:
          "Usually ten, or five for a quick 10-minute game. In Baithak's Never Have I Ever game the phone tracks everyone's fingers for you.",
        link: { href: "/games/offline/never-have-i-ever", label: "Play Never Have I Ever" },
      },
      {
        question: "Can we add our own statements?",
        answer:
          "Yes. Inside the full game you can paste inside jokes and custom prompts, and they shuffle straight into the deck without repeating.",
      },
    ],
  },

  rather: {
    slug: "would-you-rather-questions",
    label: "Would You Rather questions",
    title: "Would You Rather questions",
    metaTitle: `Would You Rather: ${ratherCount} funny & desi picks`,
    metaDescription: `${ratherCount} Would You Rather questions across ${ratherBank.packs.length} packs: everyday dilemmas, Indian choices, superpowers and hot takes. Random picker or play free.`,
    lead: `${ratherCount} Would You Rather dilemmas built to split the room, including a Desi dilemmas pack about chai, weddings, Bengaluru traffic and Mumbai locals. Use the picker for road trips or play debate mode on one phone.`,
    games: ["would-you-rather"],
    layout: "lines",
    noun: "question",
    sections: ratherBank.packs.map((p) => ({
      id: p.id,
      title: p.label,
      items: p.prompts.map((line) => {
        const [a, b] = sidesOf(line);
        return { text: `Would you rather ${a}, or ${b}?` };
      }),
    })),
    tips: [
      {
        title: "Count to three before answering",
        body: "Have everyone reveal their side at the same time — thumbs up for the first option, down for the second — so nobody waits to copy the crowd.",
      },
      {
        title: "Give each side 30 seconds",
        body: "If the room splits cleanly, pick one person from each side to argue their case and let anyone switch before locking votes.",
      },
      {
        title: "No “neither” allowed",
        body: "The whole fun comes from committing to an awkward trade-off. If a card genuinely doesn't fit your group, just tap next.",
      },
      {
        title: "Great for two people or travel",
        body: "Cards-only mode needs no setup or scorekeeping, which makes it an easy time-killer in a car, train or airport queue.",
      },
    ],
    faqs: [
      {
        question: "What makes a Would You Rather question actually hard?",
        answer:
          "Both sides should have a real catch or a real upside. “Give up chai forever, or give up rice forever?” works because almost everyone hesitates.",
      },
      {
        question: "Can you play Would You Rather with two people?",
        answer:
          "Yes. Use the random picker above or open Cards-only mode in the game to trade answers back and forth.",
        link: { href: "/games/offline/would-you-rather", label: "Play Would You Rather" },
      },
      {
        question: "Are these questions family-friendly?",
        answer:
          "Every pack listed on this page is safe for friends, cousins and road trips. An optional adult pack stays tucked inside the game and off by default.",
      },
    ],
  },

  likely: {
    slug: "most-likely-to-questions",
    label: "Most Likely To questions",
    title: "Who's Most Likely To questions",
    metaTitle: `Most Likely To: ${likelyCount} funny & desi prompts`,
    metaDescription: `${likelyCount} Who's Most Likely To questions across ${likelyBank.packs.length} packs: everyday chaos, desi drama, travel and friends. Pick one at random or vote on one phone.`,
    lead: `${likelyCount} Who's Most Likely To questions that tease habits without getting mean, including a Desi drama pack for Indian friend groups. Point on three, or run secret votes and a yearbook on one phone.`,
    games: ["most-likely-to"],
    layout: "lines",
    noun: "question",
    sections: likelyBank.packs.map((p) => ({
      id: p.id,
      title: p.label,
      items: p.prompts.map((line) => ({ text: `Who's most likely to ${line}?` })),
    })),
    tips: [
      {
        title: "Point on three, no peeking",
        body: "Read the prompt, count “one, two, three”, and everyone points at once. Instant consensus gets a laugh; a two-way split starts the debate.",
      },
      {
        title: "Try secret voting for bigger groups",
        body: "Passing the phone for secret votes stops people from copying the loudest friend, and makes the reveal much funnier.",
      },
      {
        title: "Keep it about habits, not sore spots",
        body: "Being late, losing phones, bargaining for free dhaniya or forwarding WhatsApp flowers are fair game for everyone.",
      },
      {
        title: "End with superlatives",
        body: "Play ten to fifteen rounds and crown the person who picked up the most titles — Baithak's game builds a yearbook screen automatically.",
      },
    ],
    faqs: [
      {
        question: "How many people do you need for Most Likely To?",
        answer:
          "At least 3, though 5 to 10 friends who know each other's habits is the sweet spot. Baithak supports up to 12 players.",
        link: { href: "/games/offline/most-likely-to", label: "Play Most Likely To" },
      },
      {
        question: "What are funny desi Most Likely To questions?",
        answer:
          "Try who's most likely to dance in a stranger's baraat, bargain in a fixed-price shop, or ask for free dhaniya at a supermarket — all in the Desi drama pack above.",
      },
    ],
  },

  paranoia: {
    slug: "paranoia-questions",
    label: "Paranoia questions",
    title: "Paranoia game questions",
    metaTitle: `Paranoia questions: ${paranoiaCount} clean & spicy lines`,
    metaDescription: `${paranoiaCount} Paranoia party game questions across ${paranoiaBank.packs.length} packs: silent judgement, secrets and tough picks. Every question is answered with someone's name.`,
    lead: `${paranoiaCount} Paranoia questions across ${paranoiaBank.packs.length} packs. One player reads a secret question and says someone's name out loud — and the room only hears the question if the coin toss lands in their favour.`,
    games: ["paranoia"],
    layout: "lines",
    noun: "question",
    sections: paranoiaBank.packs.map((p) => ({
      id: p.id,
      title: p.label,
      items: plain(p.prompts),
    })),
    tips: [
      {
        title: "Mix compliments with roasts",
        body: "If every question is harsh, hearing your name stops being mysterious. Mixing nice and cheeky prompts keeps people guessing what was asked.",
      },
      {
        title: "Never repeat the same target twice in a row",
        body: "Spread names around the circle so nobody feels picked on and everyone stays curious about the coin flip.",
      },
      {
        title: "Play without whispering",
        body: "Passing one phone lets the answerer read the question privately without leaning over to whisper, which keeps the pace fast.",
      },
      {
        title: "Agree on the pay-to-know rule first",
        body: "If the coin flip loses, let the named player trade a dare, a point or a sip to unlock the question anyway.",
      },
    ],
    faqs: [
      {
        question: "How do you play the Paranoia game?",
        answer:
          "One player reads a secret “Who here…” question and says a name in the room out loud. Flip a coin: heads reveals the question to everyone, tails keeps it secret forever.",
        link: { href: "/games/offline/paranoia", label: "Full Paranoia rules" },
      },
      {
        question: "Can you play Paranoia without drinking?",
        answer:
          "Yes. Use points or silly dares for pay-to-know reveals, or just let the suspense of an unanswered tails flip be the penalty.",
      },
    ],
  },

  emojiMovies: {
    slug: "guess-the-movie-by-emoji",
    label: "Emoji movie quiz",
    title: "Guess the movie by emoji, with answers",
    metaTitle: `Guess the movie by emoji: ${emojiMovieCount} Bollywood+`,
    metaDescription: `${emojiMovieCount} guess the movie by emoji puzzles with hidden answers and hints: Bollywood classics, new Hindi hits, South Indian, Hollywood and animated films.`,
    lead: `${emojiMovieCount} movies told in emoji — Bollywood classics, recent Hindi hits, South Indian blockbusters, Hollywood and animated films. Every puzzle hides the answer and cast hint until you tap to reveal.`,
    games: ["guess-the-movie-by-emoji"],
    layout: "lines",
    noun: "puzzle",
    detailLabel: "Answer",
    sections: moviePacks.map((p) => ({
      id: p.id,
      title: p.label,
      items: p.movies.map((m) => ({
        text: m.emoji,
        detail: `${m.title} (${m.hint})`,
      })),
    })),
    tips: [
      {
        title: "Score with tiered hints",
        body: "Give 3 points for guessing from emoji alone, 2 points if you read out the cast and year hint, and 1 point if you give the first letters.",
      },
      {
        title: "Play sofa against sofa",
        body: "Great for family gatherings and Diwali nights — read the emoji on a TV or pass the screen so everyone shouts at once.",
      },
      {
        title: "Pick the right era for the room",
        body: "Use Bollywood classics for parents and grandparents, New Bollywood for cousins, and Animated for kids.",
      },
      {
        title: "Copy puzzles into WhatsApp groups",
        body: "Every emoji row uses standard pre-2021 emoji so it renders cleanly on older Android and iPhone screens without blank boxes.",
      },
    ],
    faqs: [
      {
        question: "How many Bollywood emoji movie puzzles are included?",
        answer: `${moviePacks
          .filter((p) => p.id === "classics" || p.id === "hindi")
          .reduce((n, p) => n + p.movies.length, 0)} Bollywood movies across Classics and New Bollywood, plus South Indian, Hollywood and Animated packs (${emojiMovieCount} total).`,
      },
      {
        question: "Can we play with a timer and scoreboard?",
        answer:
          "Yes. Open Baithak's Guess the Movie by Emoji game to run rounds with automatic hints, first-letter reveals and team scores on one phone.",
        link: { href: "/games/offline/guess-the-movie-by-emoji", label: "Play Guess the Movie by Emoji" },
      },
    ],
  },

  whoami: {
    slug: "who-am-i-names",
    label: "Who Am I? names",
    title: "Who Am I? game names list",
    metaTitle: `Who Am I names: ${nameCount} Bollywood, sport & more`,
    metaDescription: `${nameCount} Who Am I? forehead game names across ${nameBank.packs.length} packs: Bollywood stars, cricketers, film characters, cartoons and history. Random picker included.`,
    lead: `${nameCount} well-known people, characters and everyday types across ${nameBank.packs.length} packs — Bollywood stars, Indian cricketers, world icons, cartoons and desi characters. Pick one at random or play forehead tilt mode on your phone.`,
    games: ["who-am-i"],
    layout: "words",
    noun: "name",
    sections: nameBank.packs.map((p) => ({
      id: p.id,
      title: p.label,
      items: plain(p.prompts),
    })),
    tips: [
      {
        title: "Only pick names the room knows",
        body: "A clue stalls instantly if the clue-givers don't recognise the name. Switch off packs that don't fit the age group.",
      },
      {
        title: "Play forehead mode or sticky-note mode",
        body: "Hold the phone to your forehead for fast 60-second rounds, or write names from this list on sticky notes for a slow dinner-table version.",
      },
      {
        title: "Film characters get the best impressions",
        body: "Names like Gabbar Singh, Baburao, Jethalal and Mogambo let friends act out catchphrases instead of just reading facts.",
      },
      {
        title: "Add family members for the final round",
        body: "Inside the full game, “Write your own” lets you mix friends, cousins and teachers straight into the deck.",
      },
    ],
    faqs: [
      {
        question: "What are the best Who Am I? categories for Indian families?",
        answer:
          "Bollywood stars, Cricket & sport, and Film & TV characters cover multiple generations at once — from Amitabh Bachchan and Sachin Tendulkar to Jethalal and Bahubali.",
      },
      {
        question: "How do you play Who Am I? without sticky notes?",
        answer:
          "Open Baithak's Who Am I? game, hold the phone on your forehead facing your friends, nod down when you guess right and tilt up to pass.",
        link: { href: "/games/offline/who-am-i", label: "Play Who Am I?" },
      },
    ],
  },

  kingsCup: {
    slug: "kings-cup-rules",
    label: "King's Cup rules",
    title: "King's Cup card rules & house rule ideas",
    metaTitle: "King's Cup rules: all 13 cards & rule ideas",
    metaDescription: `Complete King's Cup (Ring of Fire) rules for all 13 cards, plus ${RULE_IDEAS.length} Make-a-Rule ideas, ${CATEGORY_IDEAS.length} categories and ${RHYME_STARTERS.length} rhyme starters. Party and clean modes.`,
    lead: `Every card rule for King's Cup (Ace through King) in both Party / sips and No-drinks / dares versions, plus ${RULE_IDEAS.length} ready-to-use Make a Rule ideas, ${CATEGORY_IDEAS.length} Categories prompts and ${RHYME_STARTERS.length} Rhyme starters straight from Baithak's virtual deck.`,
    games: ["kings-cup"],
    layout: "lines",
    noun: "rule or idea",
    detailLabel: "No-drinks version",
    sections: [
      {
        id: "card-rules",
        title: "All 13 card rules (Ace to King)",
        note: "Classic rules for every rank in a 52-card deck, with the drink-free alternative underneath.",
        items: KINGS_CUP_RULES.map((r) => ({
          text: `${r.label} — ${r.sips.title}: ${r.sips.summary}`,
          detail: `${r.clean.title} — ${r.clean.summary}`,
        })),
      },
      {
        id: "rule-ideas",
        title: "Make a Rule ideas (Jack)",
        note: "House rules to pin on the table whenever someone draws a Jack.",
        items: plain([...RULE_IDEAS]),
      },
      {
        id: "categories",
        title: "Categories ideas (10)",
        note: "Fast topics to go round the circle when someone draws a 10.",
        items: plain([...CATEGORY_IDEAS]),
      },
      {
        id: "rhymes",
        title: "Rhyme starter words (9)",
        note: "Short words with plenty of rhymes so rounds stay lively.",
        items: plain([...RHYME_STARTERS]),
      },
    ],
    tips: [
      {
        title: "Agree on the 4th King rule up front",
        body: "Decide before the first card whether the game ends on the 4th King (classic) or plays through all 52 cards.",
      },
      {
        title: "Keep Jack rules short and enforceable",
        body: "Rules like “no saying 'bhai'” or “end every sentence with 'ji'” trigger laughs all night; complicated multi-step rules get forgotten in two minutes.",
      },
      {
        title: "Use No-drinks mode for mixed groups",
        body: "Every card still works with points or mini-dares — Ace becomes Freeze, and the 4th King performs the combo of dares collected on Kings 1–3.",
      },
      {
        title: "Skip the paper deck if you don't have one",
        body: "Baithak's virtual deck tracks the 4-King meter, pins your Jack rules on screen, and remembers who the Question Master and Mates are.",
      },
    ],
    faqs: [
      {
        question: "What does each card mean in King's Cup?",
        answer:
          "Ace is Waterfall, 2 is You, 3 is Me, 4 is Floor, 5 is Guys, 6 is Girls, 7 is Heaven, 8 is Mate, 9 is Rhyme, 10 is Categories, Jack is Make a Rule, Queen is Question Master, and King is King's Cup.",
        link: { href: "/games/offline/kings-cup", label: "Play King's Cup on one phone" },
      },
      {
        question: "What are the best Make a Rule ideas for Jack?",
        answer:
          "Simple verbal traps work best: no saying anyone's first name, no saying 'yes' or 'no', no saying 'bhai', or ending every sentence with 'ji'.",
      },
    ],
  },

  oddQuestion: {
    slug: "odd-question-out-questions",
    label: "Odd Question Out pairs",
    title: "Odd Question Out question pairs",
    metaTitle: `Odd Question Out: ${oddQuestionCount} funny question pairs`,
    metaDescription: `${oddQuestionCount} Odd Question Out pairs across ${oddQuestionBank.packs.length} packs: numbers, friends in the room, desi life and hypotheticals. Same answer type, hilarious reveals.`,
    lead: `${oddQuestionCount} matched question pairs across ${oddQuestionBank.packs.length} family-friendly packs — every pair expects the same kind of answer (a number, a friend in the room, a food or a city) so the odd player's answer sounds hilariously out of place once the real question is revealed.`,
    games: ["odd-question-out"],
    layout: "lines",
    noun: "question pair",
    detailLabel: "Odd question",
    sections: oddQuestionBank.packs.map((p) => ({
      id: p.id,
      title: p.label,
      items: p.prompts.map((line) => {
        const [main, odd] = splitPair(line);
        return { text: main, detail: odd };
      }),
    })),
    tips: [
      {
        title: "Match the answer type, never the topic",
        body: "The funniest pairs share a unit (hours, rupees, a person in the room, a Bollywood movie) while pointing in opposite directions.",
      },
      {
        title: "Keep answers short",
        body: "One to three words keeps everyone guessing. A full sentence accidentally gives away which question you saw.",
      },
      {
        title: "Lock answers in before revealing the group question",
        body: "In Baithak's game, everyone types their answer privately before the reveal so the odd player can't change theirs on the spot.",
      },
      {
        title: "Mix packs so nobody predicts the format",
        body: "Jumping from a number question to a “who in this room” question keeps every round fresh.",
      },
    ],
    faqs: [
      {
        question: "What makes a great Odd Question Out pair?",
        answer:
          "Both questions must expect the exact same kind of answer — for example, “How many hours of sleep do you need?” paired with “How many hours straight could you scroll reels?”.",
        link: { href: "/games/offline/odd-question-out", label: "Play Odd Question Out" },
      },
      {
        question: "Are these Odd Question Out pairs safe for family?",
        answer:
          "Yes. Every pair listed on this page comes from the four clean packs. An optional After dark pack stays inside the game and off until switched on.",
      },
    ],
  },

  psychiatrist: {
    slug: "psychiatrist-game-quirks",
    label: "Psychiatrist quirks",
    title: "Psychiatrist game quirks & secret rules",
    metaTitle: `Psychiatrist game quirks: ${psychiatristCount} secret rules`,
    metaDescription: `${psychiatristCount} Psychiatrist party game quirks across ${psychiatristBank.packs.length} packs: classic logic rules, sneaky patterns, body language and desi drama. Random picker included.`,
    lead: `${psychiatristCount} playable shared quirks for the Psychiatrist party game — from classic rules like answering as the person on your left to sneaky patterns, body-language cues and desi drama. Pick one at random or run full timed rounds on one phone.`,
    games: ["psychiatrist"],
    layout: "lines",
    noun: "quirk",
    sections: psychiatristBank.packs.map((p) => ({
      id: p.id,
      title: p.label,
      items: plain(p.prompts),
    })),
    tips: [
      {
        title: "Start with Classic quirks for new players",
        body: "Rules like “answer as the person on your left” or “never say yes or no” are immediately clear to patients and genuinely solvable for the Psychiatrist.",
      },
      {
        title: "Don't forget the “Psychiatrist!” scramble",
        body: "When a patient accidentally breaks the quirk, anyone can shout “Psychiatrist!” and everyone swaps seats — giving the Psychiatrist a huge clue.",
      },
      {
        title: "Ask the same question twice as Psychiatrist",
        body: "Asking two or three different people “What's your favourite food?” or “What colour is your shirt?” exposes patterns fast.",
      },
      {
        title: "Use Hold to peek if anyone forgets",
        body: "In Baithak's play screen, the quirk stays hidden during the session, with a private hold-to-peek button for patients.",
      },
    ],
    faqs: [
      {
        question: "What are the best Psychiatrist game ideas for beginners?",
        answer:
          "Start with clear, verifiable rules: answer as the person to your left, never say 'yes' or 'no', mention a food in every answer, or mirror the Psychiatrist's posture.",
        link: { href: "/games/offline/psychiatrist", label: "Play Psychiatrist on one phone" },
      },
      {
        question: "How hard should a Psychiatrist quirk be?",
        answer:
          "Easy enough for every patient to follow without notes, yet subtle enough to survive at least five or six questions before the Psychiatrist spots it.",
      },
    ],
  },
} satisfies Record<string, WordList>;

export const wordLists: WordList[] = Object.values(list);

export const listPath = (l: Pick<WordList, "slug">) => `/words/${l.slug}`;
export const listsForGame = (game: string) => wordLists.filter((l) => l.games.includes(game));
export const listSize = (l: WordList) => l.sections.reduce((n, s) => n + s.items.length, 0);
