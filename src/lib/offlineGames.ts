import { offlineCatalogGames, type CharacterKind, type Tone } from "./games";

export interface OfflineGame {
  slug: string;
  title: string;
  description: string;
  details: string;
  tone: Tone;
  character: CharacterKind;
  players: string;
  duration: string;
  props: string[];
  steps: string[];
  /** Small print under the rules: tips, variants. */
  note?: string;
  extraComponents: string[];
}

type OfflineGuide = Omit<
  OfflineGame,
  "title" | "description" | "tone" | "character" | "players" | "duration"
>;

const catalogBySlug = new Map(offlineCatalogGames.map((g) => [g.slug, g]));

function offlineGame(guide: OfflineGuide): OfflineGame {
  const meta = catalogBySlug.get(guide.slug);
  if (!meta) {
    throw new Error(`Missing catalog entry for offline game "${guide.slug}"`);
  }
  return {
    ...guide,
    title: meta.title,
    description: meta.tagline,
    tone: meta.tone,
    character: meta.character,
    players: meta.players,
    duration: meta.duration,
  };
}

export const offlineGames: OfflineGame[] = [
  offlineGame({
    slug: "mafia-werewolf",
    details:
      "One phone deals the secret roles, guides the night (pass the phone so everyone plays, or use a narrator), times the debate and keeps score.",
    props: ["None"],
    steps: [
      "Setup: add everyone in seating order, choose how many Mafia, toggle the Doctor and Detective, and pick whether to pass the phone at night or use a narrator.",
      "Deal: pass the phone round the circle. Each player taps to see their secret role — Mafia, Doctor, Detective or Villager — then hides it and passes on.",
      "Night phase: in Pass the phone mode, the phone goes round the circle and Villagers get a decoy screen so every turn looks identical. In Narrator mode, everyone closes their eyes while one narrator reads the prompts.",
      "Night actions: the Mafia pick someone to eliminate, the Doctor chooses one player to protect (including themselves), and the Detective investigates one player to learn if they're Mafia.",
      "Morning: the village wakes up and finds out whether someone was eliminated overnight — or saved by the Doctor.",
      "Debate: surviving players argue, defend themselves and piece together who's lying before the day timer runs out.",
      "Vote: count down from three and point, or take a majority vote. Tap whoever got the most votes to exile them from the village (or skip if tied).",
      "Win: the village wins (+1 each) when every Mafia member is voted out; the Mafia win (+2 each) if they ever equal or outnumber the village.",
    ],
    extraComponents: ["Role dealer", "Night phase", "Scoreboard"],
  }),
  offlineGame({
    slug: "charades",
    details:
      "Rapid-fire: how many words can your team get in a turn? Movies, songs, famous faces and desi scenes, with the clock and scores on the phone.",
    props: ["None"],
    steps: [
      "Setup: split into two to four teams, pick your categories and how hard it should be. Tap Play now, and the phone deals the words, runs the clock and keeps score.",
      "Take the phone: one person from the team acts each turn, taking turns. They hold the phone so only they can see the screen, and their team sits facing them.",
      "Act: tap Start the clock and the first word appears. Act it out with no talking, no mouthing words and no pointing at things in the room.",
      "Guess: your team shouts guesses. When someone gets it, tap Got it! for a point and the next word comes up straight away.",
      "Pass: stuck? Tap Pass to skip to a new word. You get a limited number of passes each turn, so use them wisely.",
      "Fix mistakes: when time's up, the results list every word from the turn. Tap any word to flip it between scored and missed before the next team plays.",
      "Win: after every team has acted the chosen number of turns, the team with the most points wins.",
    ],
    extraComponents: ["Word deck", "Round timer", "Scoreboard"],
  }),
  offlineGame({
    slug: "dumb-charades",
    details:
      "How it's played in every baithak. The phone picks the movie options, keeps the stopwatch and the score, and has the hand signals ready.",
    props: ["None"],
    steps: [
      "Setup: split into two or more teams. Pick what you'll act out (movies are the classic) and tap Play now.",
      "Pick the movie: the other team takes the phone, huddles up and chooses a title for your actor, from three suggestions or by writing their own. Skipped titles aren't used up.",
      "Tell the actor: the phone goes to your actor, who sees the title privately. Everyone else keeps their eyes off the screen.",
      "Act: the actor taps Start acting and mimes the movie with no talking and no mouthing words. Use the signals: crank a camera for movie, fingers for the number of words, tap your forearm for syllables.",
      "Guess: the actor's team shouts guesses. There's no clock to beat; tap They got it! the moment someone gets it.",
      "Give up: if they're properly stuck after a long while, tap Give up. A gentle nudge appears after a few minutes, but nobody makes you stop.",
      "Swap: now the teams switch roles. The scoring team gets a point per guessed movie, and you can turn on a point for stumping the other team.",
      "Win: after every team has acted the chosen number of turns, the team with the most points wins.",
    ],
    extraComponents: ["Title picker", "Stopwatch", "Scoreboard"],
  }),
  offlineGame({
    slug: "pictionary",
    details:
      "Draw on paper, a whiteboard, or right on the screen, which works especially well on a tablet. Rotate artists each round.",
    props: ["Paper or whiteboard, or draw on screen"],
    steps: [
      "Setup: split into 2–4 teams, and choose whether to draw on paper or on the screen. Tap Play now to set up teams; the phone handles words, timing and score.",
      "Pick a word: the other team secretly picks a word for the drawer, from three suggestions or by writing their own. Skipped suggestions aren't used up.",
      "Pass the phone: the pickers hand the phone to the drawer, who sees the word and starts the clock.",
      "Draw: start the clock. No letters, numbers, gestures or talking. Just drawing. On paper, hold the peek button if you forget the word. On the screen, turn it to face your team and pick your colours and pen sizes; the word stays hidden.",
      "Guess: teammates shout guesses. Tap “They got it!” for a point, or let time run out.",
      "Steals: with 3+ teams, if the drawing team misses, a team that didn't pick the word can shout it and take the point.",
      "Win: after every team has drawn the chosen number of turns, the team with the most points wins.",
    ],
    extraComponents: ["Word picker", "Round timer", "Drawing canvas", "Scoreboard"],
  }),
  offlineGame({
    slug: "imposter",
    details:
      "One phone, passed around the circle. Loaded with desi words: biryani, Sharma ji ka beta, DDLJ and plenty more.",
    props: ["None"],
    steps: [
      "Setup: add everyone in seating order, pick categories and how many imposters. Tap Play now to start.",
      "Deal: pass the phone round. Each player taps to see their card, then hides it and passes on. Everyone sees the same secret word, except the imposter, whose card just says Imposter (with a hint, if you turned hints on).",
      "Clues: starting with the player the phone picks, go round the circle. Each person says one word about the secret word. Too obvious and the imposter learns it; too vague and you look suspicious.",
      "Vote: count down from three and everyone points at who they think the imposter is. Tap the player with the most votes.",
      "Caught: if it was the imposter, they get one last chance to guess the word and steal the round. With more than one imposter, keep voting until they're all found.",
      "Got away: vote out an innocent player (or give up) and the imposters win the round.",
      "Scoring: the crew get 1 point each for catching the imposter. An imposter who gets away scores 2, or 1 for stealing with the right guess.",
      "Variants: in Undercover mode the imposter gets a similar word and doesn't know they're the imposter. Troll rounds sometimes make everyone the imposter.",
    ],
    extraComponents: ["Card dealer", "Clue timer", "Scoreboard"],
  }),
  offlineGame({
    slug: "two-truths-one-lie",
    details:
      "No phone, no props, no prep. A classic icebreaker that works for friends, family, new colleagues or a room full of strangers. You learn real things about each other, and find out who's a good liar.",
    props: ["None"],
    steps: [
      "Setup: sit in a circle and pick who goes first. Turns go clockwise. Everyone gets one turn per round, so it's best with 3 to 12 people. In a bigger group, split into smaller circles.",
      "Think: when it's your turn, take a minute to come up with three statements about yourself. Two must be true and one must be a lie. Keep them short and say them out loud, in any order.",
      "Make it tricky: the best truths sound unbelievable (“I once got stuck in a lift with a famous cricketer”), and the best lies sound completely ordinary. Boring truths and wild lies make it too easy.",
      "Question time: the group gets about a minute to ask questions. You can answer truthfully or bluff, but you can't say which one is the lie. Ask for details like where, when and who was there.",
      "Vote: when time is up, count down from three and everyone points at the statement they think is the lie. Do it together so nobody copies someone else.",
      "Reveal: the speaker says which was the lie, and tells the story behind the truths. The stories are the best part of the game.",
      "Score: everyone who spotted the lie gets a point. The speaker gets a point for each person they fooled. Play until everyone has had a turn, or two. Most points wins.",
    ],
    note:
      "Tips: keep statements about things nobody can easily check, and avoid anything private or awkward that you'd rather not discuss. No Googling mid-turn! Variants: pick a theme for the round (travel, school days, food, embarrassing moments), or play “one truth and two lies” for a harder game. Playing with people who already know each other well? Ban the obvious stuff, like jobs and hometowns.",
    extraComponents: [],
  }),
  offlineGame({
    slug: "hot-seat",
    details:
      "Loud, quick and very funny. The phone deals the words, runs the clock and keeps score. The words are movies, songs, famous faces, desi moments, cricket and more, plus any inside jokes you add.",
    props: ["None"],
    steps: [
      "Setup: split into two or more teams of 2+ and choose the time per turn, the number of turns, the difficulty and the categories. Optionally type in each team's players so the hot seat rotates fairly.",
      "The hot seat: one player from the team sits facing away from everyone, or closes their eyes. This is the guesser, and they must not see the screen.",
      "Describe: one teammate holds the phone so only the describers can see it. Start the clock and describe the word on screen. You can say anything except the word itself. No spelling it, no rhyming, no “sounds like” and no gestures.",
      "Guess: the guesser shouts out answers. When they get it, tap “They got it!”. A new word appears straight away, so keep going until time is up.",
      "Stuck? Tap Pass to skip a word, but the number of passes is limited. A skipped word doesn't score and won't come back this turn.",
      "Check: when the clock runs out, the results show every word. Tap any word the phone got wrong to fix it, then the score goes to the team.",
      "Rotate: the next team takes a turn, and when it comes back round a new player takes the hot seat. After everyone's turns, the team with the most words wins.",
    ],
    note:
      "Tips: describe the easy part first, like “the actor who plays Iron Man”. If the guesser says the same wrong thing twice, give them a different clue. The team at the phone should take turns describing, so everyone gets a go. If someone breaks a rule, the group can vote to throw that word out.",
    extraComponents: [],
  }),
  offlineGame({
    slug: "categories-quickfire",
    details:
      "A fast, loud game for any group. The phone picks the category and runs the clock, and the player next to you taps once for every good answer.",
    props: ["None"],
    steps: [
      "Setup: add everyone in seating order, then choose the time per turn, how many turns each player gets, and which category packs to use. Optionally switch on starting letters.",
      "Your turn: the phone shows whose turn it is. That player is the speaker, and the player on their left holds the phone and counts.",
      "Reveal: the counter taps “Reveal the category”, for example “Indian street foods”, and the clock starts straight away. If the category is hopeless, tap Swap once before the first answer.",
      "Shout: the speaker says as many answers as they can, as fast as they can. The counter taps “Good answer” each time. Undo takes one off if you tapped too early.",
      "Judging: no repeats, and the answer has to fit the category. Anyone can call out a bad answer, and the counter taps Undo. With a starting letter on, every answer must also begin with that letter.",
      "Tally: when the buzzer goes, the screen shows the total. If you miscounted, fix it before moving on. Each answer is one point for the speaker.",
      "Rotate: the phone moves to the next player, and the counter becomes the speaker's neighbour. After everyone has had their turns, the player with the most points wins.",
    ],
    note:
      "Tips: the counter should stay quiet and tap fast, so the speaker doesn't have to wait. If it's a close call on an answer, let the group decide quickly and keep going. Playing with kids? Use fewer seconds and the Everyday and World packs. Playing with a big crowd? Start with one turn each, so the game ends in time.",
    extraComponents: [],
  }),
  offlineGame({
    slug: "five-second-challenge",
    details:
      "Quick, loud and ridiculous. Players rack up points for beating the clock, and the bad answers are half the fun.",
    props: ["None"],
    steps: [
      "Setup: split into two teams and sit facing each other. Optionally type in each team's players so the answerer rotates fairly. Choose the seconds (5 is classic), the score to win and which category packs to use.",
      "Your turn: the phone shows which team is up. One of their players answers, and someone from the other team holds the phone and judges.",
      "The challenge: the judge taps “Show the category”, for example “Indian street foods”, and the clock starts at once. The player must name three different things before the clock runs out.",
      "Judging: when the buzzer goes, the judge decides. Repeats, “umm”, and answers that don't fit the category don't count. Swap is available once if the category is hopeless.",
      "Score: three good answers is “Nailed it” and +1 for the team. If they miss, the other team can steal the point with one go at three different answers, and the judge taps “stolen”.",
      "Win: teams alternate, with a new player each time. The first team to reach the target score wins, once both teams have had the same number of turns.",
    ],
    note:
      "Tips: keep categories broad, like “things that are yellow”, and a little silly. Make the rules stricter for people who are too good at it, such as no answers starting with the same letter.",
    extraComponents: [],
  }),
  offlineGame({
    slug: "rank-your-friends",
    details:
      "A spicy debate game for groups who know each other well. No right answers, just opinions and arguments.",
    props: ["None"],
    steps: [
      "Setup: add everyone, choose how many turns each player gets as the ranker, and pick your topic packs. Turn on After dark for cheekier topics.",
      "The topic: the phone shows the ranker's name and a topic, like “Who is the worst driver?”. The ranker can swap it once if it's a dud.",
      "Rank: the ranker puts every other player in order, first to last, out loud. They can't skip anyone or refuse a topic.",
      "Defend: the ranker explains their top and bottom picks. Anyone who was ranked can answer back.",
      "Vote: tap “Done. Time to vote”. On the count of three, everyone gives a thumbs up or thumbs down together. The majority decides.",
      "Score: if the ranking is fair, the ranker gets a point. If it's rejected, tap Rejected and pick the player who argued it down best, who gets the point instead.",
      "Win: the phone moves to the next ranker. When everyone has had their turns, the player with the most points wins.",
    ],
    note:
      "Tips: this game is best with friends who can take a joke. Set a rule at the start that nothing said in the game is held against anyone later. Skip any topic that someone is truly uncomfortable with.",
    extraComponents: [],
  }),
  offlineGame({
    slug: "weakest-link",
    details:
      "Dramatic, with a lot of finger pointing. The phone holds the questions, the clock and the chain, so the quizmaster only has to read and tap.",
    props: ["One non-playing quizmaster"],
    steps: [
      "Setup: add everyone in seating order (drag a name to move it), then tap who the quizmaster is. They sit this game out, hold the phone and read the questions out loud. Pick the question packs.",
      "A round: the quizmaster starts the clock and asks the first player a question. After each answer the phone moves on to the next player. The first round is the longest, and each round after it is 10 seconds shorter.",
      "Right or wrong: the phone shows the answer to the quizmaster, who taps Right or Wrong. Right adds to the chain, and wrong breaks it and loses everything in the chain.",
      "The chain: each right answer in a row is worth more: 1, 2, 3, 5, 8, then 10 each after that. The player whose turn it is can say “bank” to save the chain's points. Banking ends the chain, so the next one starts from 1.",
      "The vote: when time is up, the phone shows each player's right and wrong answers. On the count of three, everyone points at who they think is the weakest link. The player with the most votes is out.",
      "The final: when two players are left, they take turns answering five questions each. The most right answers wins. If it's a tie, they keep going until one gets ahead.",
    ],
    note:
      "Tips: the host should be a bit dramatic. Use questions of all kinds, from films to cricket to maths. On Mix, questions start easy and get harder each round. Taking turns as host? Tap “Change quizmaster or players” after a game and pick the next person; nobody's name needs typing again.",
    extraComponents: [],
  }),
  offlineGame({
    slug: "spectrum",
    details:
      "A guessing game for teams, or for one group taking turns to give the clue. The phone shows a line with two opposite words at each end, like Cold and Hot. One player knows a secret spot on that line and gives one clue. Everyone else tries to guess the spot.",
    props: ["None"],
    steps: [
      "Make teams: split into two or more teams. Type in the team names. If you like, type each team's players too, so everyone gets a turn giving the clue.",
      "Pick a clue-giver: one player from the first team takes the phone. Nobody else should look at it.",
      "See the secret spot: the clue-giver taps “Show me the target”. The phone shows a half circle with a word at each end, for example Cold on the left and Hot on the right. A coloured patch shows the secret spot. The middle of the patch is pink.",
      "Give one clue: think of one thing that belongs at that spot. If the spot is close to Hot, you might say “chai”. If it's right in the middle, you might say “room temperature water”. Tap the button to hide the screen, then say your clue out loud. Just the clue: no numbers, no pointing, no extra hints.",
      "The team guesses: the clue-giver hands the phone to their team. The team talks it over and drags the needle to where they think the secret spot is. When they agree, they tap “Lock it in”.",
      "The other team calls left or right: the next team guesses whether the secret spot is to the left or the right of the needle. If they're right, they get 1 point. (You can switch this off when you set up.)",
      "See the score: the secret spot appears. Needle on the pink middle: 4 points. Close to it: 3 points. A bit further: 2 points. Missed the patch: 0 points.",
      "Take turns: the next team plays, with a new clue-giver each time. When every team has had all its turns, the team with the most points wins.",
    ],
    note:
      "Example: the two ends are “Cold” and “Hot”, and the secret spot is about three quarters of the way to Hot. A good clue is “a cup of tea that's been sitting for five minutes”. Tips: don't like the card? You can swap it once before you hide the screen. Clues that people might argue about make the game more fun. No teams? Choose “No teams” when you set up. Players take turns giving the clue, and everyone else talks it over and moves one needle together. Only the clue-giver scores, so the best clue-giver wins.",
    extraComponents: [],
  }),
  offlineGame({
    slug: "forbidden-words",
    details:
      "A team game where you describe a word so your team can guess it. The catch: each card also lists five words you're not allowed to say, and they're the easiest clues.",
    props: ["None"],
    steps: [
      "Make teams: split into two or more teams. Choose how long each turn is and how many turns each team gets. If you like, type each team's players too, so everyone gets a turn describing.",
      "Get ready: one player, the describer, holds the phone so their own team can't see it. One player from the other team sits next to them and watches the screen. That player is the judge.",
      "Start: tap “Start the clock”. A card appears with a big word at the top, like “Samosa”. Under it are five words in pink, like Triangle, Potato, Fried, Chutney and Snack.",
      "Describe: help your team guess the big word by talking about it. You can't say the big word, and you can't say any of the five pink words. No acting it out, no pointing, and no “it sounds like…”.",
      "Your team guesses: your teammates shout out guesses. When someone says the right word, tap “Got it!”. You get 1 point and the next card appears straight away.",
      "Buzz: if you say one of the pink words, the judge taps “Buzz!”. That card is thrown away and your team loses 1 point. (You can turn off the lost point when you set up.)",
      "Skip: if a card is too hard, tap Pass to skip it. You only get a few passes each turn.",
      "Time's up: the phone shows every card from your turn. If anything was marked wrong, tap the card to fix it. Then the next team plays.",
      "Winning: when every team has had all its turns, the team with the most points wins.",
    ],
    note:
      "Example: the word is “Samosa” and you can't say Triangle, Potato, Fried, Chutney or Snack. You could say: “You eat it with tea when it rains. It's crunchy outside and spicy inside.” Tips: talk about where you'd find it or what it's used for. Saying part of a pink word, or a pink word in another language, still counts as a buzz.",
    extraComponents: [],
  }),
  offlineGame({
    slug: "blind-ranking",
    details:
      "A ranking game where you can't see what's coming. The phone picks a topic and shows you ten things, one at a time. Put each one in a spot from best to worst straight away. You can't move it later, even when something better turns up.",
    props: ["None"],
    steps: [
      "Set up: choose 10 things per list (or 5 for a quick game). Choose “Everyone together” to agree on every spot as a group, or “Take turns” to let each player decide alone, one thing each.",
      "Get a topic: the phone picks a topic, like “Street foods”. Don't like it? Tap “Different topic” before you start.",
      "See one thing: the phone shows the first thing, like “Samosa”. You don't know what the other nine are yet.",
      "Place it: decide where it goes, from 1 (best) to 10 (worst), and tap that spot. Once it's placed, it stays there.",
      "Keep going: the next thing appears. Keep placing them, one at a time, into the empty spots. If “Samosa” went at number 1 and “Pani puri” shows up next, too bad: number 1 is taken.",
      "See the list: when every spot is filled, the phone shows your final list. Argue about what you got wrong, then tap “Next topic”.",
      "Finish: play as many topics as you like. Tap “End game” to see every list from the night.",
    ],
    note:
      "There are no points: the fun is in the arguing and the regret. Tips: tapped the wrong spot by mistake? Use Undo, but only for mistakes, not second thoughts. In “Take turns” mode, the person deciding gets the final say, however loud everyone else is.",
    extraComponents: [],
  }),
  offlineGame({
    slug: "spymaster",
    details:
      "A team word game. The phone shows 25 words. Some belong to your team, some to the other team, some to nobody, and one is a trap. Only your spymaster knows which is which, and they can only help you with one-word clues.",
    props: ["None"],
    steps: [
      "Make two teams: each team picks one player to be its spymaster. Everyone else is a guesser. Put the phone where everyone can see it.",
      "The secret colours: when it's your team's turn, the guessers look away. Your spymaster holds the button to see the colours. Their team's words are coloured, the other team's words are in the other colour, the plain ones belong to nobody, and the black one is the trap.",
      "Give a clue: the spymaster says one word and one number out loud, like “Fruit, 2”. That means: “two of our words have something to do with fruit.” The spymaster also taps that number on the phone. The clue can't be one of the words on the board.",
      "Guess: the team talks it over, taps a word they think is theirs, then taps Reveal. The spymaster must stay quiet and keep a straight face.",
      "What happens next: if it's your word, you can keep guessing (up to the number, plus one extra). If it belongs to nobody or the other team, your turn ends. You can also stop any time with “End our turn”.",
      "The trap: if your team reveals the black word, your team loses straight away.",
      "Winning: the first team to reveal all of its words wins. The team that goes first has 9 words to find; the other team has 8.",
    ],
    note:
      "Example: your words include Mango and Apple. The spymaster says “Fruit, 2”. The team taps Mango (yours!), then Apple (yours!), then can try one more or stop. Tips: spymasters, check the black word before you give a clue, so your clue doesn't point at it. Guessers, say your thinking out loud; it helps your team.",
    extraComponents: [],
  }),
  offlineGame({
    slug: "never-have-i-ever",
    details:
      "The confession game. The phone shows a sentence like “Never have I ever been chased with a chappal”. Everyone who has done it owns up, and one of them tells the story.",
    props: ["None"],
    steps: [
      "Choose how to play: “Fingers” gives everyone 5 or 10 fingers to lose. “Sips” has no limit, and the phone counts who has done what. “Cards only” shows one statement after another with no names, which suits a big group.",
      "Add your names (not needed for “Cards only”) and pick the packs you want. You can also write your own statements.",
      "Put the phone in the middle: read the statement out loud, starting with “Never have I ever…”.",
      "Own up: everyone who has done it puts their hand up. Tap their names, then tap the button to go on. If nobody has done it, that's fine too.",
      "Pay up: in Fingers, each of them loses one finger. In Sips, each of them takes a sip of whatever they're drinking.",
      "Story time: the phone picks one of them to tell the story. It goes to whoever has told the fewest, so it isn't always the same person.",
      "Finish: in Fingers, the game ends when someone runs out, and whoever has the most fingers left wins. In the other two, tap “End game” when you've had enough. You'll see who has done the most, and everything only one person owned up to.",
    ],
    note:
      "Tips: don't like a statement? Skip it, and it won't count. Tapped the wrong name? Go back and fix it before the next card. The After dark pack is for adults and stays off until you switch it on. Sips can be chai or nimbu paani, and anyone can keep a story to themselves.",
    extraComponents: [],
  }),
];
