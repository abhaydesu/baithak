import type { Faq } from "./faq";

/**
 * Guides for a kind of evening, at /games/for/[slug]: which games fit, how to
 * change them for that room, and an order to play them in.
 *
 * Only add one if the advice would really be different. A page per keyword
 * ("house party", "party at home", "games at a party") is what Google's
 * scaled content policy is about, and it doesn't help anyone.
 */
export interface Pick {
  /** Game slug. */
  game: string;
  /** Why it fits, and what to change for this room. */
  why: string;
}

export interface Occasion {
  slug: string;
  label: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  lead: string;
  picks: Pick[];
  /** An evening, in order. */
  plan: { title: string; steps: { time: string; what: string }[] };
  tips: { title: string; body: string }[];
  faqs: Faq[];
}

export const occasions: Occasion[] = [
  {
    slug: "kitty-parties",
    label: "Kitty parties",
    title: "Kitty party games that need no material",
    metaTitle: "Kitty party games: 6 indoor ideas with no material",
    metaDescription:
      "Six indoor kitty party games for ladies' groups of 8 to 15, with nothing to buy or prepare. How to adapt each one, a 60-minute plan, and prize ideas.",
    lead: "For 8 to 15 people in one living room, start with Imposter, then split into teams for Top 9 or Dumb Charades. None of these needs chits, bangles, straws or shopping the day before. The host's phone does the work, so the host gets to play too.",
    picks: [
      {
        game: "imposter",
        why: "The best opener, because everyone plays sitting down with a cup of chai. Use the Desi khana, Shaadi season and Desi ghar packs. With 10 or more, set two imposters.",
      },
      {
        game: "top-9",
        why: "Two teams, sofa against sofa. Pick the Desi life and Family boards. “Name a question aunties always ask” usually needs no explaining.",
      },
      {
        game: "dumb-charades",
        why: "Choose the Bollywood pack and let the older members pick the films. There's no clock, so nobody feels rushed.",
      },
      {
        game: "categories-quickfire",
        why: "This is your one-minute game. Set the clock to 60 seconds, give everyone one turn, and the highest count wins the prize.",
      },
      {
        game: "pass-the-bomb",
        why: "Works like passing the parcel, with answers instead of music. Use the long fuse and one life each to finish in ten minutes. It takes 10 names, so pair people up if there are more of you.",
      },
      {
        game: "rank-your-friends",
        why: "Only for groups that have known each other for years. Keep to the Everyday life pack and leave After dark off.",
      },
    ],
    plan: {
      title: "A 60-minute kitty, start to finish",
      steps: [
        { time: "0–15 min", what: "Imposter while people arrive. Late guests can join from the next round." },
        { time: "15–25 min", what: "Categories, one 60-second turn each, for the first prize." },
        { time: "25–50 min", what: "Top 9 in two teams, five rounds, with the last one worth double." },
        { time: "50–60 min", what: "Pass the Bomb with one life each. The last one standing hosts next month, or gets out of it." },
      ],
    },
    tips: [
      {
        title: "Give small prizes, often",
        body: "Three small prizes across the afternoon keep more people interested than one big one at the end. A plant, a box of mithai or a tea towel is plenty.",
      },
      {
        title: "Let people sit out standing games",
        body: "Everything here except Dumb Charades is played sitting down. If knees are a problem, make that person the judge or the one who picks the films.",
      },
      {
        title: "Use one loud reader",
        body: "In a full room, the phone's screen is small. Ask someone with a carrying voice to read every prompt out.",
      },
    ],
    faqs: [
      {
        question: "Which games work for senior members?",
        answer:
          "Top 9 and Dumb Charades with old Bollywood titles. Both reward people who remember things, and neither needs quick tapping on a phone.",
      },
      {
        question: "What if only 5 or 6 people turn up?",
        answer: "Play Imposter with one imposter, then Spectrum, in two small teams or without teams. Both are better with a small group than a big one.",
        link: { href: "/games/for/small-groups", label: "Games for small groups" },
      },
    ],
  },
  {
    slug: "family-functions",
    label: "Family functions",
    title: "Games for family functions, Diwali and sangeet",
    metaTitle: "Games for family functions, Diwali and sangeet",
    metaDescription:
      "Indoor games for Indian family get-togethers, Diwali parties and sangeet nights, chosen for ages 8 to 80. No props, one phone, and teams that mix generations.",
    lead: "Pick games where a grandparent and a ten-year-old can be on the same team: Dumb Charades, Top 9 and Pictionary. Mix the generations on purpose. Cousins against uncles sounds fun, but it's over in five minutes.",
    picks: [
      {
        game: "dumb-charades",
        why: "The one game that needs no explaining to anyone. Put one older and one younger person in charge of choosing films, so the titles aren't all from one decade.",
      },
      {
        game: "top-9",
        why: "Best for a big hall. Connect a laptop to the TV, make the loudest cousin the host, and let whole sides of the family huddle on steals.",
      },
      {
        game: "pictionary",
        why: "Good for kids and quiet relatives. Use the Desi life pack and a big sheet of paper, the back of old wrapping paper, or a tablet if you have one.",
      },
      {
        game: "imposter",
        why: "For the cousins after dinner. Pick Tyohaar at Diwali and Shaadi season at a wedding, so the words match the night.",
      },
      {
        game: "charades",
        why: "At a sangeet, choose only the Songs category, and let teams dance the clue instead of miming it. It fills the gap between performances.",
      },
      {
        game: "blind-ranking",
        why: "Good at the dinner table. Everyone ranks Indian sweets or parts of a desi wedding, and the whole table argues.",
      },
    ],
    plan: {
      title: "A Diwali evening after the puja",
      steps: [
        { time: "First 20 min", what: "Dumb Charades in two mixed teams, two turns each. Loud, familiar, and it gets people off their phones." },
        { time: "Next 25 min", what: "Top 9 on the TV with the Desi life boards, while snacks go round." },
        { time: "During dinner", what: "Blind Ranking with the phone in the middle of the table." },
        { time: "After elders retire", what: "Imposter, then Mafia if there are at least seven of you." },
      ],
    },
    tips: [
      {
        title: "Name the teams after the family",
        body: "Bride's side and groom's side, or one team per floor of the building. People cheer louder for a side they already belong to.",
      },
      {
        title: "Check the words for the room",
        body: "All the default packs are family friendly. In Top 9 and Rank Your Friends, the adult categories stay off unless you turn them on.",
      },
      {
        title: "Stop while it's still fun",
        body: "Three rounds that end with people asking for more beat an hour that ends with people checking the time.",
      },
    ],
    faqs: [
      {
        question: "What games can 20 or more relatives play together?",
        answer:
          "Team games, where extra people simply make the team bigger: Top 9, Dumb Charades and Pictionary. Avoid games with individual turns, because the wait gets too long.",
        link: { href: "/games/for/large-groups", label: "Games for large groups" },
      },
      {
        question: "What can we play at a sangeet between performances?",
        answer:
          "Charades with only the Songs category, one minute per team. It needs no setup, so you can start and stop it around the programme.",
      },
    ],
  },
  {
    slug: "office-parties",
    label: "Office parties",
    title: "Office party games for a fun Friday",
    metaTitle: "Office party games without props, for a fun Friday",
    metaDescription:
      "Office games that need no props and suit colleagues who don't know each other well. What to play in 15, 30 and 60 minutes, and which games to avoid at work.",
    lead: "At work, choose games where people laugh at the game and not at each other: Two Truths and a Lie, Top 9, Pictionary and Forbidden Words. They need a meeting room and one phone or laptop, and nobody has to install or sign up for anything.",
    picks: [
      {
        game: "two-truths-one-lie",
        why: "Use it when there are new joiners. Ask for the three statements a day before, so nobody freezes, and split any team over 10 into groups.",
      },
      {
        game: "top-9",
        why: "Put the board on the meeting-room screen and make a manager the host, which also stops them from competing. The Work category fits well.",
      },
      {
        game: "forbidden-words",
        why: "Great practice for people who explain things for a living. Use the Everyday stuff and Phones & internet packs.",
      },
      {
        game: "pictionary",
        why: "You already have the whiteboard. Let the other team write their own words: projects, clients, the coffee machine.",
      },
      {
        game: "spymaster",
        why: "The quiet option for a team that likes thinking. Six to eight people, one phone on the table, no shouting.",
      },
      {
        game: "five-second-challenge",
        why: "The fastest one to explain. First to five points takes under ten minutes, so it fits at the end of a meeting.",
      },
    ],
    plan: {
      title: "What fits the time you have",
      steps: [
        { time: "15 min", what: "Five Second Challenge, first team to 5 points." },
        { time: "30 min", what: "Two Truths and a Lie in groups of six, then a quick round of Five Second Challenge between the groups." },
        { time: "45 min", what: "Top 9 on the big screen, seven rounds, two teams that mix departments." },
        { time: "60 min or more", what: "Pictionary on the whiteboard, a break for food, then Top 9 as the final." },
      ],
    },
    tips: [
      {
        title: "Mix departments, not just people",
        body: "Teams that already sit together will play together. Count off one-two, one-two around the room instead.",
      },
      {
        title: "Leave some games at home",
        body: "Skip Rank Your Friends and The Weakest Link at work. Ranking colleagues or voting one out in front of a manager is only funny to some of the room.",
      },
      {
        title: "Make joining optional",
        body: "Scorekeeper, judge and timekeeper are real jobs. Offer them first to anyone who looks unsure.",
      },
    ],
    faqs: [
      {
        question: "Which of these work on a video call?",
        answer:
          "Two Truths and a Lie works as it is. For Top 9, one person hosts and shares their screen. The pass-the-phone games, like Imposter, need everyone in one room.",
      },
      {
        question: "Will an office network block it?",
        answer:
          "It's an ordinary website with nothing to install, so it usually opens. If yours is strict, run it on a phone with mobile data.",
      },
    ],
  },
  {
    slug: "large-groups",
    label: "Large groups",
    title: "Party games for large groups",
    metaTitle: "Party games for large groups: 10, 15 or 20+ people",
    metaDescription:
      "Indoor party games for large groups of adults with no equipment. Which games work for 10, 15 and 20 or more people, how to split teams, and what goes wrong.",
    lead: "For 10 to 15 people, play Mafia or Imposter in one circle. Above 15, switch to team games like Top 9 and Dumb Charades, because in a single circle each person waits too long for a turn.",
    picks: [
      {
        game: "mafia-werewolf",
        why: "The best game there is for 10 to 15 people. Use three Mafia from 11 players, keep the Doctor and Detective, and set the debate clock to stop speeches.",
      },
      {
        game: "imposter",
        why: "Up to 15 in one circle. Set two or three imposters and only one round of clues, or dealing and talking will take longer than the vote.",
      },
      {
        game: "top-9",
        why: "Made for 12, works for 30. Two teams, with a new pair at the front for each face-off, so everyone gets a moment.",
      },
      {
        game: "dumb-charades",
        why: "Up to 4 teams. Only one person acts at a time, but everyone on the team is guessing, so nobody is waiting.",
      },
      {
        game: "charades",
        why: "The quick version for impatient crowds. Set 45-second turns, and four teams finish a round in about five minutes.",
      },
      {
        game: "psychiatrist",
        why: "Works with up to 12 in one living room and keeps everyone involved at once — any patient can be questioned next, and everyone scrambles when someone slips up.",
      },
    ],
    plan: {
      title: "By the size of your group",
      steps: [
        { time: "10–12 people", what: "Imposter to warm up, then Mafia with 2 or 3 Mafia." },
        { time: "13–15 people", what: "Mafia with 3 Mafia and a narrator, so the night phase goes faster." },
        { time: "16–24 people", what: "Top 9 or Dumb Charades in teams. Or run two Imposter circles on two phones, and swap the winners." },
        { time: "25 or more", what: "Top 9 on a TV, two sides of the room, one host with a loud voice." },
      ],
    },
    tips: [
      {
        title: "Explain by playing",
        body: "Don't read rules to 15 people. Play one practice round that doesn't count, and answer questions as they come up.",
      },
      {
        title: "Give people who are out a job",
        body: "In Mafia, anyone eliminated can watch the night with their eyes open. That's often better than playing.",
      },
      {
        title: "Four teams at most",
        body: "With more teams the wait between turns gets too long. Make the teams bigger instead.",
      },
    ],
    faqs: [
      {
        question: "What can 20 people play with no equipment?",
        answer:
          "Top 9 in two teams of ten, or Dumb Charades in four teams of five. Both need only one phone.",
        link: { href: "/games/top-9", label: "How to play Top 9" },
      },
      {
        question: "How many Mafia should there be with 15 players?",
        answer: "Three, with one Doctor, one Detective and ten Villagers.",
        link: { href: "/games/offline/mafia-werewolf", label: "Mafia rules" },
      },
    ],
  },
  {
    slug: "small-groups",
    label: "2 to 4 people",
    title: "Games for 2, 3 or 4 people at home",
    metaTitle: "Games for 2, 3 or 4 people at home, no equipment",
    metaDescription:
      "Games for 2, 3 or 4 players at home with no equipment, just one phone. Which party games really work with a small group, and which ones to skip.",
    lead: "With 2 people, play Blind Ranking. With 3, play Imposter, Pass the Bomb or Spectrum without teams. With 4, you can make two teams, which opens up Forbidden Words, Charades and Spymaster.",
    picks: [
      {
        game: "blind-ranking",
        why: "The only one here made for 2. Agree on every spot together, or take turns placing and suffer each other's choices.",
      },
      {
        game: "imposter",
        why: "Works from 3. Go round twice before you vote, because one clue each isn't enough to catch anyone.",
      },
      {
        game: "pass-the-bomb",
        why: "With 3 or 4 the phone comes back fast, so nobody relaxes. Give everyone three lives and use the medium fuse.",
      },
      {
        game: "forbidden-words",
        why: "Best team game for 4. In a pair you have to understand each other quickly, and you'll soon find out if you do.",
      },
      {
        game: "spymaster",
        why: "With 4, each side has one spymaster and one guesser. It becomes a slow, clever game for two couples.",
      },
      {
        game: "two-truths-one-lie",
        why: "From 3 people, and good when you've only just met. Play two or three turns each.",
      },
    ],
    plan: {
      title: "By how many you are",
      steps: [
        { time: "2 people", what: "Blind Ranking, three topics. Do the last one separately and compare your lists." },
        { time: "3 people", what: "Imposter for five rounds, then Pass the Bomb with three lives." },
        { time: "4 people", what: "Forbidden Words in pairs, swap partners, then Spymaster." },
      ],
    },
    tips: [
      {
        title: "Skip these with a small group",
        body: "Mafia needs at least 5, and The Weakest Link needs 5 players and a quizmaster. With fewer, both end almost as soon as they start.",
      },
      {
        title: "Swap partners",
        body: "With 4 people, play the same game three times with different pairs. Add up each person's points and you get one winner.",
      },
    ],
    faqs: [
      {
        question: "What can two people play on one phone?",
        answer:
          "Blind Ranking. The phone shows ten things one at a time, and you decide together where each one goes before you see the next.",
        link: { href: "/games/offline/blind-ranking", label: "Play Blind Ranking" },
      },
      {
        question: "Can 3 people play charades?",
        answer:
          "Not in teams, but you can take turns: one person acts and the other two race to guess. Whoever gets it scores and acts next.",
      },
    ],
  },
  {
    slug: "train-and-road-trips",
    label: "Train & road trips",
    title: "Games to play on a train, bus or road trip",
    metaTitle: "Games for a train, bus or road trip with friends",
    metaDescription:
      "Travel games for friends and family on a train, bus or car journey: which work in seats, which are quiet enough at night, and what to do when the network drops.",
    lead: "Pick games you can play sitting still and without shouting: Two Truths and a Lie, Imposter, Blind Ranking and Spectrum. Open the game before you leave the station, because the network won't last.",
    picks: [
      {
        game: "imposter",
        why: "Made for facing berths. The phone goes round six seats easily, and clues are one word each, so it isn't loud.",
      },
      {
        game: "blind-ranking",
        why: "The easiest in a car. Someone in the back reads each thing out, and everyone, including the driver, argues about where it goes.",
      },
      {
        game: "two-truths-one-lie",
        why: "No phone at all, so it works with no network, no battery and no light. The best one for a night train.",
      },
      {
        game: "categories-quickfire",
        why: "Answers are all out loud. Try “Things sold at a railway station” while you're standing at one.",
      },
      {
        game: "spectrum",
        why: "A slow game for a long stretch. Pass the phone across the aisle and take your time over the clue.",
      },
      {
        game: "odd-question-out",
        why: "Ideal for facing train berths or a long car ride: pass the phone to lock in one-word answers quietly, then laugh when the real question comes out.",
      },
    ],
    plan: {
      title: "What to play, and where",
      steps: [
        { time: "Train, daytime", what: "Imposter with your whole bay, then Categories." },
        { time: "Train, after lights out", what: "Two Truths and a Lie, quietly, or Blind Ranking with the brightness down." },
        { time: "Car", what: "Blind Ranking and Categories. The driver should only ever listen and answer, and never hold the phone." },
        { time: "Bus with a big group", what: "Two teams, left side against right side, playing Categories." },
      ],
    },
    tips: [
      {
        title: "Before the network goes",
        body: "Open the game's play screen while you still have signal. Imposter, Blind Ranking, Categories and Spectrum keep dealing after that without internet, as long as you don't refresh or close the page. Top 9 falls back to a smaller set of Indian boards when it can't connect.",
      },
      {
        title: "Save the battery",
        body: "The screen stays on during a game. Turn the brightness down, and keep a power bank for anything over an hour.",
      },
      {
        title: "Games to leave for the hotel",
        body: "Charades and Pictionary need space and a steady hand, and Pass the Bomb is no fun for the person trying to sleep in the next berth.",
      },
    ],
    faqs: [
      {
        question: "Which games work without internet?",
        answer:
          "Two Truths and a Lie needs nothing. For the rest, load the play screen while you have signal and don't refresh. The words are already on your phone by then.",
      },
      {
        question: "What can we play without a phone?",
        answer:
          "Two Truths and a Lie, or read a few topics from our lists before you leave and play Categories from memory.",
        link: { href: "/words", label: "All the word lists" },
      },
    ],
  },
];

export const occasionPath = (o: { slug: string }) => `/games/for/${o.slug}`;
export const occasionsForGame = (game: string) =>
  occasions.filter((o) => o.picks.some((p) => p.game === game));
