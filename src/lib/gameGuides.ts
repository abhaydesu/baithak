import surveyMeta from "@/data/top9/survey-meta.json";
import { blindTopics } from "./blind/topics";
import { promptPacks } from "./bomb/prompts";
import { topicPacks } from "./categories/topics";
import { charadesCategories } from "./charades/words";
import type { Faq } from "./faq";
import { forbiddenCategories } from "./forbidden/cards";
import { imposterCategories } from "./imposter/words";
import { rankPacks } from "./rank/topics";
import { spectrumPacks } from "./spectrum/prompts";
import { spyPacks } from "./spymaster/words";
import { movieCount } from "./emoji/movies";
import { likelyCount } from "./likely/prompts";
import { neverCount } from "./never/statements";
import { oddQuestionCount } from "./oddQuestion/pairs";
import { paranoiaCount } from "./paranoia/questions";
import { psychiatristCount } from "./psychiatrist/quirks";
import { ratherCount } from "./rather/prompts";
import { phraseCount } from "./telephone/phrases";
import { originalQuestions } from "./top9/originals";
import { quizPacks } from "./weakest/questions";
import { nameCount } from "./whoami/names";
import { pictionaryCategories } from "./words/pictionary";

/**
 * What each game's page says to people arriving from a search: its title and
 * description, the better-known game it's like, and answers to what people
 * ask about it.
 *
 * Questions come from Google autocomplete (India, Dec 2026); the research and
 * the query each page is for are in docs/search.md. Answers must match how
 * the game really works, so numbers come from the data where they can.
 */
export interface GameGuide {
  /** <title>, without the "| Baithak" the layout adds. */
  metaTitle: string;
  metaDescription: string;
  /** Other everyday names for the same game. Never another company's brand. */
  otherNames?: string[];
  /** A well-known branded game this one plays like. */
  like?: { name: string; line: string };
  faqs: Faq[];
}

const count = (lists: { length: number }[]) => lists.reduce((n, l) => n + l.length, 0);
const levels = (cats: { words: Record<string, string[]> }[]) =>
  count(cats.flatMap((c) => Object.values(c.words)));
const down = (n: number, to = 10) => (Math.floor(n / to) * to).toLocaleString("en-IN");

export const COUNTS = {
  imposter: count(imposterCategories.map((c) => c.words)),
  charades: levels(charadesCategories),
  pictionary: levels(pictionaryCategories),
  forbidden: count(forbiddenCategories.map((c) => c.cards)),
  topics: count(topicPacks.map((p) => p.topics)),
  bomb: count(promptPacks.map((p) => p.prompts)),
  rank: count(rankPacks.map((p) => p.topics)),
  spectrum: count(spectrumPacks.map((p) => p.scales)),
  spymaster: count(spyPacks.map((p) => p.words)),
  quiz: count(quizPacks.map((p) => p.questions)),
  never: neverCount,
  likely: likelyCount,
  paranoia: paranoiaCount,
  rather: ratherCount,
  movies: movieCount,
  names: nameCount,
  phrases: phraseCount,
  oddQuestion: oddQuestionCount,
  psychiatrist: psychiatristCount,
  blind: blindTopics.length,
  top9: surveyMeta.total + originalQuestions.length,
  top9Desi: originalQuestions.filter((q) => q.categories.includes("desi")).length,
};

export const gameGuides: Record<string, GameGuide> = {
  imposter: {
    metaTitle: "Imposter game: play free on one phone, no app",
    metaDescription: `Play the Imposter word game in person on one phone. ${down(COUNTS.imposter, 50)}+ words, from Bollywood and cricket to food, with hints. 3 to 15 players, no sign-up.`,
    otherNames: ["Impostor", "Imposter word game", "Undercover"],
    faqs: [
      {
        question: "Can you play the Imposter game on one phone?",
        answer:
          "Yes, that's how this one works. The phone goes round the circle, each player taps to see their card, then hides it and passes it on. There are no room codes, and nobody else needs to open anything.",
      },
      {
        question: "How many imposters should there be?",
        answer:
          "One is right for 3 to 6 players. For 7 to 10 players try two, and for bigger groups try three. The game lets you add a second imposter from 5 players and a third from 7, and the crew always outnumber the imposters.",
      },
      {
        question: "Is there a Hindi, Bollywood or cricket version?",
        answer: `The default packs are Indian: desi khana, street food, Bollywood movies, filmy stars, cricket, tyohaar, shaadi season and more. That's ${imposterCategories.filter((c) => c.desi).length} of the ${imposterCategories.length} packs. Words are written in English letters, so everyone at the table can read them.`,
        link: { href: "/words/imposter-game-words", label: "See the word list" },
      },
      {
        question: "Does the imposter get a hint?",
        answer:
          "You choose. The imposter can see nothing, the category (like “Desi khana”), or a one-word hint. The hint word is the easiest setting and is good with kids or first-timers.",
      },
      {
        question: "Can the imposter get a different word instead?",
        answer:
          "Yes. Switch on Undercover mode and the imposter gets a similar word from the same category, without being told they're the odd one out. So everyone, including the imposter, has to work out who doesn't fit.",
      },
      {
        question: "Can you play Imposter with 2 people?",
        answer:
          "No, you need at least 3, because with two players the vote gives it away. For two people, Blind Ranking works well.",
        link: { href: "/games/offline/blind-ranking", label: "Play Blind Ranking" },
      },
    ],
  },

  "mafia-werewolf": {
    metaTitle: "Mafia game: roles, rules & play on one phone",
    metaDescription:
      "Play Mafia (Werewolf) without cards or chits. One phone deals the roles, runs the night and times the debate. Rules for 5 to 15 players, narrator optional.",
    otherNames: ["Mafia", "Werewolf", "Mafia party game"],
    faqs: [
      {
        question: "How many Mafia should there be?",
        answer:
          "Use 1 Mafia for 5 or 6 players, 2 for 7 to 10, and 3 for 11 to 15. Keep one Doctor and one Detective in every game. In a group of 5, leave out the Doctor if the village keeps winning.",
      },
      {
        question: "What are the roles in Mafia?",
        answer:
          "The Mafia know each other and remove one player each night. The Doctor protects one player a night. The Detective checks one player a night to learn if they're Mafia. Villagers have no power at night, so they win by arguing and voting well in the day.",
      },
      {
        question: "Can you play Mafia without cards, chits or a narrator?",
        answer:
          "Yes. The phone deals the roles, so there's nothing to write or shuffle. In pass-the-phone mode there's no narrator either: the phone goes round at night and Villagers get a decoy screen, so every turn looks the same.",
      },
      {
        question: "What's the difference between Mafia and Werewolf?",
        answer:
          "Only the story. Mafia hides gangsters in a town, and Werewolf hides wolves in a village. The night, the debate and the vote work the same way.",
      },
      {
        question: "Can you play Mafia with 3 or 4 players?",
        answer:
          "It doesn't work well below 5, because one night and one vote end the game. With 3 or 4 people play Imposter instead: it has the same bluffing in much shorter rounds.",
        link: { href: "/games/offline/imposter", label: "Play Imposter" },
      },
    ],
  },

  "dumb-charades": {
    metaTitle: "Dumb charades: Bollywood picker, rules & signs",
    metaDescription:
      "Play dumb charades with a movie picker for Bollywood, Hollywood and South Indian films. Easy to hard titles, hand signals, a stopwatch and scores on one phone.",
    otherNames: ["Dumb C", "Movie charades"],
    faqs: [
      {
        question: "What are the signs in dumb charades?",
        answer:
          "Crank an old film camera beside your eye for a movie. Hold up fingers for the number of words, then again for which word you're acting. Tap fingers on your forearm for syllables, and tug your ear for “sounds like”. The game has the full list one tap away while you act.",
      },
      {
        question: "Which movies are hard to guess in dumb charades?",
        answer:
          "Long titles and titles with nothing to point at, like Kabhi Khushi Kabhie Gham, Jaane Bhi Do Yaaro or Zindagi Na Milegi Dobara. Short, physical titles like Dhoom or Sholay are easy.",
        link: { href: "/words/dumb-charades-movies", label: "Movies by difficulty" },
      },
      {
        question: "What are the rules of dumb charades?",
        answer:
          "The other team picks a title and shows it only to your actor. The actor can't talk, mouth words or point at objects in the room. If the team guesses it, they score. If they give up, the teams swap.",
      },
      {
        question: "Can we use our own movies, or Telugu and Tamil films?",
        answer:
          "Yes. There's a South Indian hits pack, and whoever is choosing can type in any title they like, in any language.",
      },
      {
        question: "Is there a time limit?",
        answer:
          "Not in the classic game. The phone runs a stopwatch, and after a few minutes it gently suggests giving up. If you want a clock to beat, play Charades instead.",
        link: { href: "/games/offline/charades", label: "Play Charades against the clock" },
      },
    ],
  },

  charades: {
    metaTitle: "Charades generator: timer, teams & Bollywood",
    metaDescription: `A charades word generator that runs the whole game: ${down(COUNTS.charades, 50)}+ movies, songs, people and actions, a timer and scores for 2 to 4 teams. Free, on one phone.`,
    otherNames: ["Speed charades", "Charades generator"],
    faqs: [
      {
        question: "How do you play charades on a phone?",
        answer:
          "The actor holds the phone so only they can see it, starts the clock and acts out the word. When the team gets it, tap “Got it!” and the next word appears. The phone counts the points.",
      },
      {
        question: "What are good charades topics?",
        answer: `Movies, songs, famous people, animals and everyday actions all work. This game has ${charadesCategories.length} categories, including Bollywood, cricket and desi moments, and three levels of difficulty.`,
        link: { href: "/words/charades-words", label: "See the charades words" },
      },
      {
        question: "Is it good for kids?",
        answer:
          "Yes. Pick the Animals and Everyday actions categories, set the difficulty to easy and use a 90-second clock. You can also add your own words, like the names of cousins or teachers.",
      },
      {
        question: "What's the difference between charades and dumb charades?",
        answer:
          "In India, dumb charades usually means acting out one movie title that the other team chose, with no clock. Charades here is the fast version: as many words as you can before time runs out.",
        link: { href: "/games/offline/dumb-charades", label: "Play Dumb Charades" },
      },
      {
        question: "How many people do you need?",
        answer: "At least 4, in two teams of two. Up to 4 teams can play, and bigger teams just mean louder guessing.",
      },
    ],
  },

  pictionary: {
    metaTitle: "Pictionary word generator with a timer and teams",
    metaDescription: `A Pictionary word generator for game night: ${down(COUNTS.pictionary, 50)}+ easy, medium and hard words, including Indian ones, plus a timer and scores. Draw on paper or on screen.`,
    otherNames: ["Draw and guess"],
    faqs: [
      {
        question: "Can you play Pictionary without paper?",
        answer:
          "Yes. Choose to draw on the screen when you set up the teams, then turn the phone to face your team while you draw. The word stays hidden. A tablet is easier to see from across the room.",
      },
      {
        question: "What are the rules of Pictionary without the board?",
        answer:
          "Split into teams. One player draws a secret word while their team guesses. No letters, numbers, gestures or talking. Guess it before the timer ends to score a point, then the next team draws.",
      },
      {
        question: "What are some hard Pictionary words?",
        answer:
          "Scenes and ideas are harder than objects, because there's no single thing to draw. Set the difficulty to hard to get only those, or browse the list first.",
        link: { href: "/words/pictionary-words", label: "Easy, medium and hard words" },
      },
      {
        question: "Can I make words for a theme?",
        answer:
          "Yes. Type a theme like “beach” or “space” during setup and the game builds a deck for it. You can also write your own word each turn, which works well for office jokes.",
      },
      {
        question: "Can you play Pictionary with 3 teams?",
        answer:
          "Yes, up to 4 teams. With 3 or more, a team that didn't pick the word can steal the point if the drawing team misses it.",
      },
      {
        question: "Can you play it on a video call?",
        answer:
          "It's built for one room, but it works if the drawer holds the phone and draws on a shared whiteboard that everyone can see.",
      },
    ],
  },

  "top-9": {
    metaTitle: "Top 9: free Family Feud-style game, Indian packs",
    metaDescription: `Host a Family Feud-style game at home, free. ${down(COUNTS.top9, 500)}+ survey boards, including Indian questions, with strikes, steals and scores. Two teams, one phone.`,
    like: {
      name: "Family Feud",
      line: "Two teams, hidden answers, three strikes and a steal.",
    },
    faqs: [
      {
        question: "Are there Indian Family Feud questions?",
        answer: `Yes. Pick the Desi life category for ${COUNTS.top9Desi} boards about aunties, chai, train journeys, weddings and gully cricket. We wrote these ourselves, and the points are our guess at what an Indian crowd would say.`,
        link: { href: "/words/indian-family-feud-questions", label: "See Indian questions with answers" },
      },
      {
        question: "Where do the other survey answers come from?",
        answer:
          "From ProtoQA, a public research dataset of Family Feud-style questions that were put to groups of 100 people, mostly American. Answers are ranked by how many people gave them.",
      },
      {
        question: "Do you need a host?",
        answer:
          "No. A host makes it feel like the TV show, and they hold the phone and reveal answers. If everyone wants to play, choose host-free and type the guesses in.",
      },
      {
        question: "How do you play it on a TV?",
        answer:
          "Open the site on a laptop connected to the TV, or mirror your phone's screen. In host mode, remember the host's screen shows more than the players should see.",
      },
      {
        question: "How many people can play?",
        answer: "4 to 12 is best, in two teams. With more people, let the extra players huddle and help their team on steals.",
      },
    ],
  },

  "pass-the-bomb": {
    metaTitle: "Pass the Bomb: ticking word game on one phone",
    metaDescription: `Play Pass the Bomb free on one phone. Name something that fits, pass it on, and don't be holding it when the hidden fuse ends. ${COUNTS.bomb} prompts, 3 to 10 players.`,
    otherNames: ["Hot potato word game", "Tick tock boom"],
    faqs: [
      {
        question: "What are the rules of Pass the Bomb?",
        answer:
          "Everyone sits in a circle. The phone shows a prompt like “Name an Indian sweet”. Say an answer nobody has used, then pass the phone on. Whoever is holding it when it goes off loses a life, and the last player left wins.",
      },
      {
        question: "How long is the bomb timer?",
        answer:
          "It's random, so nobody can count it down. A short fuse is 10 to 25 seconds, medium is 20 to 40, and long is 35 to 60. The ticking gets faster near the end.",
      },
      {
        question: "Do you need the board game?",
        answer: "No. The phone is the bomb, the timer and the prompt cards, so there's nothing to buy or shuffle.",
      },
      {
        question: "How many lives should each player get?",
        answer:
          "Two is a good start. Use one life for a quick game or a group of 8 or more, and three if there are only 3 or 4 of you.",
      },
      {
        question: "Is it good for kids?",
        answer:
          "Yes, from about the age they can name things quickly. Use the long fuse and the Food and Everyday packs, and let younger kids play in pairs with an adult.",
      },
    ],
  },

  "hot-seat": {
    metaTitle: "Hot Seat game: word generator, timer and rules",
    metaDescription:
      "Play the Hot Seat guessing game on one phone. Your team describes the word, you guess with your back to it. Movies, songs, cricket and more, with a timer.",
    otherNames: ["Hot chair", "Hot Seat word game"],
    like: {
      name: "Heads Up!",
      line: "One person guesses while everyone else gives clues, except nobody holds a phone to their forehead.",
    },
    faqs: [
      {
        question: "What are the rules of the Hot Seat game?",
        answer:
          "One player sits facing away from the phone. Their team describes the word on screen without saying it, spelling it, rhyming it or acting it out. Each correct guess is a point and brings up a new word, until the clock runs out.",
      },
      {
        question: "What words are in the game?",
        answer: `${COUNTS.charades} words in ${charadesCategories.length} categories, including Bollywood, Hollywood, songs, famous faces, cricket and desi moments, in three levels. You can add your own, too.`,
        link: { href: "/words/charades-words", label: "See the words" },
      },
      {
        question: "Can you play it in a classroom?",
        answer:
          "Yes. Split the class into two teams and add your own vocabulary words during setup. One student sits with their back to the screen while their team explains each word.",
      },
      {
        question: "Is this the same as Hot Seat questions?",
        answer:
          "No, two games share the name. In the other, one person answers personal questions from the group. This one is a team word game against the clock.",
      },
    ],
  },

  "forbidden-words": {
    metaTitle: "Forbidden Words: free Taboo-style desi cards",
    metaDescription: `Play a free Taboo-style word game on one phone. ${COUNTS.forbidden} cards with five words you can't say, from samosa to IPL. Timer, buzzer and scores built in.`,
    like: {
      name: "Taboo",
      line: "Describe the word without saying the obvious ones, while the other team waits to buzz you.",
    },
    faqs: [
      {
        question: "How do you play a Taboo-style game without cards?",
        answer:
          "The phone is the deck. It shows a word and five words you can't say, runs the clock and keeps score. One player describes, their team guesses, and someone from the other team watches the screen and taps Buzz.",
      },
      {
        question: "Are there Indian words?",
        answer:
          "Yes, most of the deck. There are packs for desi food, Bollywood and TV, cricket, places, and shaadi and tyohaar, plus everyday things and phones and internet.",
        link: { href: "/words/taboo-words", label: "See the cards" },
      },
      {
        question: "What happens if you say a forbidden word?",
        answer:
          "The judge taps Buzz, the card is thrown away and your team loses a point. You can turn the lost point off for a gentler game. Part of a forbidden word, or the same word in another language, counts too.",
      },
      {
        question: "How many players do you need?",
        answer: "At least 4, in two teams of two. Up to 4 teams can play.",
      },
    ],
  },

  spectrum: {
    metaTitle: "Spectrum: free Wavelength-style one-phone game",
    metaDescription: `Play a Wavelength-style guessing game free on one phone. See the secret spot between two words, give one clue, and let the others turn the dial. ${COUNTS.spectrum} cards.`,
    like: {
      name: "Wavelength",
      line: "A hidden target on a dial, one clue, and a team arguing about where it goes.",
    },
    faqs: [
      {
        question: "Can you play without teams, or with 3 people?",
        answer:
          "Yes. Choose “No teams” when you set up, from 3 players. One person gives the clue, and everyone else talks it over and places one needle together. Only the clue-giver scores, so whoever gives the best clues wins.",
      },
      {
        question: "Can you play a Wavelength-style game without the board?",
        answer:
          "Yes. The phone shows the dial, hides the target and works out the points. One person sees the target, gives a clue out loud and passes the phone on.",
      },
      {
        question: "What makes a good clue?",
        answer:
          "Name one thing that sits at that exact spot, not at the end of the line. Between Cold and Hot, “chai that's been sitting for five minutes” says much more than “warm”. Don't use numbers.",
      },
      {
        question: "How does scoring work?",
        answer:
          "Landing on the middle of the target is 4 points, close is 3 and a bit further is 2. The other team can earn 1 point by guessing whether the target is to the left or right of the needle.",
      },
      {
        question: "Where can I get more prompts?",
        answer: `The game has ${COUNTS.spectrum} pairs in three packs: classic, desi and hot takes.`,
        link: { href: "/words/wavelength-prompts", label: "See all the pairs" },
      },
    ],
  },

  spymaster: {
    metaTitle: "Spymaster: free Codenames-style one-phone game",
    metaDescription: `Play a Codenames-style word game in person on one phone. 25 words, two teams, one-word clues and one trap. ${down(COUNTS.spymaster)}+ words with a desi pack, no app needed.`,
    like: {
      name: "Codenames",
      line: "Two spymasters, a grid of 25 words, and one word that ends the game.",
    },
    faqs: [
      {
        question: "Can you play a Codenames-style game on one phone?",
        answer:
          "Yes. Put the phone where everyone can see the 25 words. On your turn the guessers look away, and your spymaster holds a button to see which words are yours. Let go, and the colours hide again.",
      },
      {
        question: "What counts as a legal clue?",
        answer:
          "One word and one number, like “Fruit, 2”. It can't be a word on the board or part of one. Agree before you start on names and hyphenated words, because that's what groups argue about.",
      },
      {
        question: "How many guesses do you get?",
        answer:
          "Up to the number your spymaster gave, plus one extra. Your turn ends early if you hit a word that isn't yours, and you lose on the spot if you reveal the black word.",
      },
      {
        question: "Can you play with 2 or 3 players?",
        answer:
          "You need at least 4: a spymaster and a guesser on each side. For smaller groups, try Imposter with 3 or Blind Ranking with 2.",
        link: { href: "/games/for/small-groups", label: "Games for 2 to 4 people" },
      },
    ],
  },

  "five-second-challenge": {
    metaTitle: "Five Second Challenge: 5 Second Rule-style game",
    metaDescription: `Name three things in five seconds. A free 5 Second Rule-style game for two teams on one phone, with ${COUNTS.topics} questions, a buzzer, steals and scores.`,
    like: {
      name: "5 Second Rule",
      line: "Name three things before the buzzer. It's never as easy as it sounds.",
    },
    faqs: [
      {
        question: "How do you play a 5 Second Rule-style game?",
        answer:
          "Two teams take turns. A judge from the other team reveals a category, like “Indian street foods”, and the clock starts. Name three things that fit in five seconds to score. If you miss, the other team can steal.",
      },
      {
        question: "Where can I find questions?",
        answer: `They're built in: ${COUNTS.topics} categories, from IPL teams to excuses for being late. You can also read the whole list.`,
        link: { href: "/words/five-second-rule-questions", label: "See the questions" },
      },
      {
        question: "Can you change the time?",
        answer: "Yes. Choose 3, 5, 7 or 10 seconds. Use 7 or 10 for kids and grandparents, and 3 for people who are too good at it.",
      },
      {
        question: "Do you need a timer or cards?",
        answer: "No. The phone shows the category, runs the clock, plays the buzzer and keeps score up to 5, 10 or 15 points.",
      },
    ],
  },

  "categories-quickfire": {
    metaTitle: "Categories game: topics, timer on one phone",
    metaDescription: `Shout as many answers as you can before the clock runs out. A free Categories game with ${COUNTS.topics} topics, starting letters and scores. 3 to 12 players, no pens.`,
    otherNames: ["Categories", "Quickfire categories"],
    faqs: [
      {
        question: "What are good categories for the Categories game?",
        answer:
          "Broad ones with plenty of answers that people can argue about: Indian street foods, things sold at a railway station, famous Kapoors, or things you can dip in chai. Narrow ones run out too fast.",
        link: { href: "/words/five-second-rule-questions", label: `All ${COUNTS.topics} topics` },
      },
      {
        question: "Can you play with letters, like Scattergories?",
        answer:
          "Yes. Turn on starting letters and every answer has to begin with the letter shown. The difference is that you say answers out loud, so there's nothing to write or compare.",
      },
      {
        question: "How is it scored?",
        answer:
          "One point for every good answer. The player next to you holds the phone and taps once each time, and anyone can challenge a repeat or an answer that doesn't fit.",
      },
      {
        question: "How long does a game take?",
        answer:
          "About 10 to 20 minutes. Turns are 30, 45, 60 or 90 seconds. With a big group, give everyone one turn each.",
      },
    ],
  },

  "rank-your-friends": {
    metaTitle: "Rank Your Friends: party game with questions",
    metaDescription: `Rank everyone in the room, defend your list and let the group vote. ${COUNTS.rank} Rank Your Friends questions on one phone, for 3 to 10 players who can take a joke.`,
    otherNames: ["Rate your friends", "Friend ranking game"],
    faqs: [
      {
        question: "How do you play Rank Your Friends?",
        answer:
          "One player gets a topic, like “Who would be late to their own wedding?”, and ranks everyone else out loud from most to least. The group then votes on whether the ranking is fair.",
      },
      {
        question: "Is it the same as “Who is most likely to”?",
        answer:
          "It's close. In “most likely to” everyone points at one person. Here one player ranks the whole room and has to defend it, so everyone gets a place and there's more to argue about.",
      },
      {
        question: "What are good questions to rank friends on?",
        answer:
          "Funny and specific ones: who would survive a zombie film, who leaves people on read the longest, who would cry first at a movie. Skip looks and money, which stop being funny quickly.",
        link: { href: "/words/rank-your-friends-questions", label: "See all the questions" },
      },
      {
        question: "Is it okay for family or office groups?",
        answer:
          "Yes, with the default packs. The cheekier After dark pack is off unless you turn it on. Agree that anyone can skip a topic.",
      },
    ],
  },

  "never-have-i-ever": {
    metaTitle: "Never Have I Ever: play free on one phone",
    metaDescription: `Play Never Have I Ever in person on one phone. ${down(COUNTS.never)}+ statements in packs like Desi life, crushes and travel, plus your own. It counts fingers for you.`,
    otherNames: ["10 Fingers", "Ten Fingers", "I've Never"],
    faqs: [
      {
        question: "How do you play Never Have I Ever?",
        answer:
          "Everyone starts with 5 or 10 fingers up. Someone reads a statement, like “Never have I ever missed a flight”. If you have done it, you lose a finger. When someone runs out, the game ends, and whoever has the most fingers left wins.",
      },
      {
        question: "Can you play without drinking?",
        answer:
          "Yes. Fingers needs no drinks at all, and in Sips you can use chai, water or anything else.",
      },
      {
        question: "What are good Never Have I Ever statements for Indians?",
        answer:
          "Ones that split the room and come with a story: “been chased with a chappal”, “gone to a wedding only for the food”, “signed my own report card”. The Desi life pack is full of them.",
      },
      {
        question: "Is there an 18+ version?",
        answer:
          "There's an After dark pack for adults. It's off until someone switches it on, so the rest is fine for a mixed group.",
      },
      {
        question: "How many people can play?",
        answer:
          "2 to 12 with names and scores. For a bigger group choose “Cards only”, where people keep count on their own hands.",
      },
    ],
  },

  "most-likely-to": {
    metaTitle: "Most Likely To: play free on one phone",
    metaDescription: `Play Most Likely To with friends on one phone. ${down(COUNTS.likely)}+ questions, a countdown to point, secret votes, and a yearbook at the end. No app, no sign-up.`,
    otherNames: ["Who's Most Likely To", "Who Is Most Likely To"],
    faqs: [
      {
        question: "How do you play Most Likely To?",
        answer:
          "Someone reads a card, like “Who's most likely to miss their own flight?”. On the count of three everyone points at the person they think it is. Whoever gets the most fingers takes a sip, or defends themselves.",
      },
      {
        question: "Can we vote without everyone seeing?",
        answer:
          "Yes. Choose “In secret” and the phone goes round for private votes. You see how many votes each person got, never who voted for whom.",
      },
      {
        question: "What happens if it's a tie?",
        answer: "Everyone who's level gets the card. If it's too close to call, you can say so and move on.",
      },
      {
        question: "How many people do you need?",
        answer:
          "At least 3, and 5 or more is better. It takes up to 12 names. For a bigger group choose “Cards only”, which needs no names.",
      },
      {
        question: "Are the questions fine for family?",
        answer:
          "The usual packs are about habits, food, travel and everyday chaos. The After dark pack is for adults, and it's off until someone switches it on.",
      },
    ],
  },

  paranoia: {
    metaTitle: "Paranoia game: play free on one phone",
    metaDescription: `Play the Paranoia party game on one phone. ${down(COUNTS.paranoia)}+ secret questions and a built-in coin toss, for 3 to 12 friends. With or without drinks, no sign-up.`,
    otherNames: ["The Paranoia game", "Whisper game"],
    faqs: [
      {
        question: "How do you play Paranoia?",
        answer:
          "One person reads a secret question and answers it out loud with the name of someone in the room. That person calls a coin toss. If they get it right, everyone hears the question. If not, it stays a secret.",
      },
      {
        question: "What are good Paranoia questions?",
        answer:
          "Ones where the answer is always a person in the room, and where not knowing hurts: “Who here gives the worst gifts?” or “Who has the best secret?”. Mixing in a few compliments makes it much harder to guess.",
      },
      {
        question: "Can you play Paranoia without drinking?",
        answer:
          "Yes. The coin decides everything. If you leave “Pay to know” on, the price can be a dare instead of a sip.",
      },
      {
        question: "Do we need to whisper the questions?",
        answer:
          "No. In the usual version you whisper a question to the person next to you. Here the phone shows it to you privately, so nobody has to think one up or overhear it.",
      },
      {
        question: "How many players is best?",
        answer: "5 to 8. It works with 3, but with so few names people guess quickly. The most is 12.",
      },
    ],
  },

  "higher-or-lower": {
    metaTitle: "Higher or Lower card game: play free on one phone",
    metaDescription:
      "Play the Higher or Lower card game with friends on one phone, no deck needed. Guess the next card, grow the pot, and pass it on in time. 2 to 12 players.",
    otherNames: ["Hi-Lo", "High Low", "High or Low"],
    faqs: [
      {
        question: "How do you play Higher or Lower?",
        answer:
          "Look at the card and say if the next one will be higher or lower. Each right guess adds one to the pot. A wrong guess means you take the whole pot, and the next person starts again from one.",
      },
      {
        question: "What if the next card is the same?",
        answer: "It counts as wrong, and you take double.",
      },
      {
        question: "Is the ace high or low?",
        answer: "High. The order is 2 to 10, then jack, queen, king and ace.",
      },
      {
        question: "When should you pass?",
        answer:
          "When the card is a 7, 8 or 9, because the next one could go either way. On a 2, a 3, a king or an ace the odds are with you, so keep going and hand on a bigger pot.",
      },
      {
        question: "Can you play it without drinks?",
        answer: "Yes. Switch the pot to penalty points. Whoever has the fewest when the cards run out wins.",
      },
    ],
  },

  "would-you-rather": {
    metaTitle: "Would You Rather: play free on one phone",
    metaDescription: `Play Would You Rather with friends on one phone. ${down(COUNTS.rather)}+ questions, from funny to actually hard, with Indian ones. Add a 30-second debate, or just read them out.`,
    otherNames: ["WYR", "This or That"],
    faqs: [
      {
        question: "How do you play Would You Rather?",
        answer:
          "Someone reads out two choices and everyone has to pick one at the same moment. Then you compare. Here the smaller side takes a sip, or a speaker from each side gets 30 seconds to change people's minds.",
      },
      {
        question: "What makes a good Would You Rather question?",
        answer:
          "It splits the room. If everyone picks the same side, one of the choices was too easy. “Eat only pani puri for a week, or only khichdi?” works because both are fine for a day.",
      },
      {
        question: "Can you say neither?",
        answer: "No, that's the whole game. If a card really doesn't suit your group, skip it and it won't count.",
      },
      {
        question: "Can you play it on a road trip or with two people?",
        answer:
          "Yes. Choose “Cards only”. It needs no names and no tapping apart from “Next card”. The other two ways to play need at least 3 people.",
      },
      {
        question: "Are the questions clean?",
        answer:
          "The usual packs are fine for a mixed group. There's a separate After dark pack for adults, and it's off until someone switches it on.",
      },
    ],
  },

  "guess-the-movie-by-emoji": {
    metaTitle: "Guess the Movie by Emoji: Bollywood & Hollywood",
    metaDescription: `Guess the movie by emoji with friends on one phone. ${down(COUNTS.movies)}+ films: Bollywood, South Indian, Hollywood and animated, with hints, answers and scores. Free.`,
    otherNames: ["Emoji movie quiz", "Emoji movie game"],
    faqs: [
      {
        question: "How do you play Guess the Movie by Emoji?",
        answer:
          "The phone shows a few emoji that stand for a movie. The first person to shout the title gets 3 points. Hints show the actors, then the first letters, and each one takes a point off.",
      },
      {
        question: "Are there Bollywood movies?",
        answer:
          "Yes, two packs of them: classics like Sholay and Lagaan, and newer ones like 3 Idiots and Stree. There's also a pack of South Indian films, with RRR, Kantara and Premam.",
      },
      {
        question: "Can we play in teams?",
        answer: "Yes. Type team names where it asks for players, and give the points to the team that said it first.",
      },
      {
        question: "Do we get the answers?",
        answer: "Yes. Tap “Show answer” any time. At the end there's a list of every movie you played.",
      },
      {
        question: "Is it fine for kids?",
        answer: "Choose only the Animated pack. It's all Disney, Pixar and similar films. You can turn the clock off too.",
      },
    ],
  },

  "who-am-i": {
    metaTitle: "Who Am I game: phone on forehead, free, no app",
    metaDescription: `Play Who Am I with a phone on your forehead. ${down(COUNTS.names)}+ names: Bollywood stars, cricketers, cartoons and more. Nod for right, look up to pass. No app, no sign-up.`,
    otherNames: ["Forehead game", "Guess the name", "Celebrity heads"],
    faqs: [
      {
        question: "How do you play Who Am I on a phone?",
        answer:
          "Hold the phone to your forehead with the screen facing your friends. They describe the name on it without saying it. Nod down when you get it right, or look up at the ceiling to pass. You have 60 seconds.",
      },
      {
        question: "Do I have to download an app?",
        answer: "No. It runs in your phone's browser, and there's nothing to install or sign up for.",
      },
      {
        question: "Can you play Who Am I on a laptop or TV?",
        answer:
          "Yes. The guesser sits with their back to the screen while everyone else reads the name and gives clues. A friend presses the right arrow for got it and the left arrow for pass. On a computer the game is set up this way already.",
      },
      {
        question: "Why isn't tilting working?",
        answer:
          "On an iPhone, the browser asks for permission to use motion when you start your first turn. If you said no, close the page, open it again and say yes. You can always use the two buttons instead.",
      },
      {
        question: "Can we add our own names?",
        answer:
          "Yes. Open “Write your own” and type one name per line. Friends, cousins and teachers are usually funnier than film stars.",
      },
      {
        question: "Which pack is best for kids?",
        answer: "Cartoons, from Doraemon and Chhota Bheem to Elsa. Turn the other packs off.",
      },
    ],
  },

  "drawing-telephone": {
    metaTitle: "Drawing Telephone: play on one phone or tablet",
    metaDescription: `Play Drawing Telephone in person on one phone or iPad. Draw, pass, guess, pass, then see how it went wrong. ${down(COUNTS.phrases)}+ ideas, 3 to 12 players, free, no sign-up.`,
    otherNames: ["Broken Picture Telephone", "Telephone Pictionary", "Draw and guess chain"],
    faqs: [
      {
        question: "How do you play Drawing Telephone?",
        answer:
          "One person draws an idea. The next sees only the drawing and writes a guess. The next sees only the guess and draws it. It goes round everyone, and then you compare the start with the end.",
      },
      {
        question: "Can you play it on one device?",
        answer:
          "Yes, this version is made for that. The phone or tablet goes round the circle, and it hides everything between turns.",
      },
      {
        question: "How many players do you need?",
        answer: "At least 3. It's best with 4 to 8, and works with up to 12, though people wait longer for their turn.",
      },
      {
        question: "Do you have to be good at drawing?",
        answer: "No, it's better if you aren't. The bad drawings are what make the chain go wrong.",
      },
      {
        question: "Are the drawings saved online?",
        answer: "No. They stay in your browser and are replaced when you start a new game.",
      },
    ],
  },

  "kings-cup": {
    metaTitle: "King's Cup card game: play free on one phone",
    metaDescription:
      "Play King's Cup (Ring of Fire) on one phone, no deck needed. All 13 card rules, pinned house rules, Question Master tracker and 4th King meter.",
    otherNames: ["Kings", "Ring of Fire", "Circle of Death"],
    faqs: [
      {
        question: "How do you play King's Cup?",
        answer:
          "Players take turns drawing cards from a 52-card deck, and every rank triggers a rule — Waterfall (Ace), Floor (4), Heaven (7), Mate (8), Rhyme (9), Categories (10), Make a Rule (Jack) and Question Master (Queen). The first three Kings pour into the centre cup, and whoever draws the 4th King drinks it.",
        link: { href: "/words/kings-cup-rules", label: "All 13 card rules & Make-a-Rule ideas" },
      },
      {
        question: "Do we need a real deck of cards?",
        answer:
          "No. The phone shuffles a virtual 52-card deck, tracks all four Kings, keeps active house rules pinned on screen, and remembers who the Question Master and Mates are.",
      },
      {
        question: "Can you play King's Cup without alcohol?",
        answer:
          "Yes. Choose “No drinks / dares” in setup. Every card keeps the same energy using mini-dares and penalty points, and the 4th King takes the combined dare pot.",
      },
      {
        question: "What happens when the 4th King is drawn?",
        answer:
          "In classic mode, whoever draws the 4th King finishes the King's Cup and the game ends. You can also switch to “All 52 cards” in setup to keep playing through the rest of the deck.",
      },
      {
        question: "How many people can play?",
        answer:
          "2 to 12 players with turn tracking, or switch to “Cards only” for a bigger house party.",
      },
    ],
  },

  "odd-question-out": {
    metaTitle: "Odd Question Out: play free on one phone",
    metaDescription: `Play Odd Question Out with friends on one phone. ${down(COUNTS.oddQuestion)}+ matched question pairs — everyone gets the same question except one person. Spot the odd answer.`,
    otherNames: ["Fake Question", "Odd One Out Questions", "Secret Question Game"],
    faqs: [
      {
        question: "How do you play Odd Question Out?",
        answer:
          "Pass the phone round so everyone privately reads their question and locks in a short answer. Everyone has the same question except one person, who got a slightly different question expecting the same kind of answer. Then the real question and all answers appear together, and the group votes on who had the odd one.",
      },
      {
        question: "Does the odd player know they have the different question?",
        answer:
          "No. Every player's screen looks completely identical. The odd player only realises what happened when the group's real question is revealed alongside everyone's answers.",
      },
      {
        question: "Do we have to type our answers?",
        answer:
          "No — typing is optional, though it's the default because it locks answers in before the big reveal. If you'd rather not type, switch to “Say it out loud” in setup and speak your answers before revealing the real question.",
      },
      {
        question: "What are good Odd Question Out questions?",
        answer:
          `Pairs that expect the exact same kind of answer (a number, a friend in the room, or a food) while pointing in opposite directions. Baithak comes with ${COUNTS.oddQuestion} built-in pairs across four packs.`,
        link: { href: "/words/odd-question-out-questions", label: `All ${COUNTS.oddQuestion} question pairs` },
      },
      {
        question: "Are the questions family-friendly?",
        answer:
          "Yes. The four default packs cover numbers, friends in the room, desi everyday life and fun hypotheticals. There's a separate After dark pack for adults that stays off until you turn it on.",
      },
    ],
  },

  psychiatrist: {
    metaTitle: `Psychiatrist game: ${COUNTS.psychiatrist} quirks, play free`,
    metaDescription: `Play the Psychiatrist party game on one phone with ${COUNTS.psychiatrist} secret quirks, from classic logic rules to desi drama. Step out, ask questions, diagnose the room.`,
    otherNames: ["The Psychiatrist Game", "Therapist Game"],
    faqs: [
      {
        question: "How do you play the Psychiatrist game?",
        answer:
          "One player is the Psychiatrist and steps out of earshot while the rest of the group reads a secret shared quirk — like answering as the person on their left or mentioning food in every answer. The Psychiatrist returns, asks questions, and tries to figure out the rule everyone is following.",
      },
      {
        question: "What are good Psychiatrist game quirks?",
        answer:
          `Rules that are simple for patients to follow without notes and genuinely solvable — like never saying yes or no, mirroring posture, or answering like an Indian auntie at a wedding. Baithak includes ${COUNTS.psychiatrist} quirks across four packs.`,
        link: { href: "/words/psychiatrist-game-quirks", label: `Browse all ${COUNTS.psychiatrist} quirks` },
      },
      {
        question: "What does yelling “Psychiatrist!” mean?",
        answer:
          "In the classic rules, if a patient accidentally breaks the secret quirk while answering, anyone in the group shouts “Psychiatrist!” and all the patients scramble to swap seats. It's funny chaos — and it tips off the Psychiatrist that something in that answer broke the rule.",
      },
      {
        question: "How many people do you need for Psychiatrist?",
        answer:
          "At least 4 players (one Psychiatrist and three patients), and up to 12. With 5 to 8 players it's at its best.",
      },
      {
        question: "What if a patient forgets the secret quirk mid-round?",
        answer:
          "During the session the quirk stays hidden so the Psychiatrist can't see it, but any patient can hold “Hold to peek at the quirk” for a quick private reminder.",
      },
    ],
  },

  "blind-ranking": {
    metaTitle: "Blind Ranking game: free generator & topics",
    metaDescription: `Play Blind Ranking on one phone. Ten things appear one at a time and you can't move them once placed. ${COUNTS.blind} topics, from street food to cricketers. 2+ players.`,
    otherNames: ["Blind rank", "Blind ranking challenge"],
    faqs: [
      {
        question: "What does blind ranking mean?",
        answer:
          "You rank ten things from best to worst, but you see them one at a time. Each one has to go into a spot before you see the next, and it can't move. So if you give samosa first place, pani puri can't have it.",
      },
      {
        question: "What are good blind ranking topics?",
        answer:
          "Things everyone in the room knows and disagrees on: street foods, Indian sweets, Shah Rukh Khan films, cricketers, footballers, pizza toppings, school subjects.",
        link: { href: "/words/blind-ranking-topics", label: "Topics with all ten items" },
      },
      {
        question: "Can two people play?",
        answer:
          "Yes, it's one of the best games here for two. Agree on every spot together, or take turns so each of you places one and lives with the other's choices.",
      },
      {
        question: "Is there a cricket or football version?",
        answer: "There's a topic for Indian cricketers and one for footballers. If you don't get it first, tap “Different topic”.",
      },
      {
        question: "How long does it take?",
        answer: "A few minutes per topic. Use five things instead of ten for a quicker round.",
      },
    ],
  },

  "weakest-link": {
    metaTitle: "The Weakest Link: play the quiz game at home",
    metaDescription: `Play a Weakest Link-style quiz at home on one phone. ${COUNTS.quiz} questions with answers, a bank, a clock and a vote after every round. 5 to 10 players and a host.`,
    like: {
      name: "The Weakest Link TV show",
      line: "Answer in turn, bank before the chain breaks, then vote someone out.",
    },
    faqs: [
      {
        question: "How do you play The Weakest Link at home?",
        answer:
          "Pick a quizmaster to hold the phone and read the questions. Players answer in turn to build a chain of points and say “bank” to save it. After each round everyone votes one player out, and the last two play a final.",
      },
      {
        question: "Does it come with questions and answers?",
        answer: `Yes, ${COUNTS.quiz} of them: general knowledge, India, films and music, sport, and science and tech, in three levels. Only the quizmaster sees the answers.`,
        link: { href: "/words/weakest-link-questions", label: "Sample questions with answers" },
      },
      {
        question: "How does banking work?",
        answer:
          "Right answers in a row are worth 1, 2, 3, 5, 8 and then 10 points each. A wrong answer loses everything in the chain, unless someone said “bank” first. Banking starts the next chain from 1.",
      },
      {
        question: "Can we take turns being the quizmaster?",
        answer:
          "Yes. Add everyone once, tap who's reading the questions, and that person sits the game out. Before the next game, tap someone else.",
      },
      {
        question: "How many people do you need?",
        answer: "5 to 10 players plus a quizmaster is best. One player leaves each round, so fewer than 5 is over quickly.",
      },
    ],
  },

  "two-truths-one-lie": {
    metaTitle: "Two Truths and a Lie: rules, examples & tips",
    metaDescription:
      "How to play Two Truths and a Lie, with examples you can use, scoring, and tips for a lie nobody spots. An icebreaker for friends, students and office teams.",
    otherNames: ["Two Truths and a Lie", "2 Truths and a Lie", "Two Truths and One Lie"],
    faqs: [
      {
        question: "What is a good example of two truths and a lie?",
        answer:
          "“I've never watched Sholay. I once got locked inside a library. I'm scared of pigeons.” All three are short, possible and hard to check, and none sounds more like a lie than the others.",
        link: { href: "/words/two-truths-and-a-lie-examples", label: "More examples" },
      },
      {
        question: "How do you come up with a good lie?",
        answer:
          "Change one detail of something true. If you broke your left arm at school, say it was your leg. You'll remember the story, so you can answer questions about it without inventing anything.",
      },
      {
        question: "How do you spot the lie?",
        answer:
          "Ask for small details: who was there, what month it was, what happened next. True stories come with odd details straight away. Lies often sound neat, or need a pause.",
      },
      {
        question: "Is it a good game for work?",
        answer:
          "Yes. It needs nothing, works on a video call and takes about two minutes per person. Tell people the day before, so nobody has to think of three things on the spot. In a team of more than 10, split into groups.",
        link: { href: "/games/for/office-parties", label: "More games for the office" },
      },
    ],
  },
};

export const guideFor = (slug: string): GameGuide => {
  const guide = gameGuides[slug];
  if (!guide) throw new Error(`Missing search guide for game "${slug}"`);
  return guide;
};
