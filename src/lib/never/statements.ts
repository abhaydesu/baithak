import type { Tone } from "@/lib/games";

export interface NeverPack {
  id: string;
  label: string;
  tone: Tone;
  /** Finishes the sentence "Never have I ever…". */
  statements: string[];
}

export interface NeverCard {
  text: string;
  packId: string;
}

/**
 * What makes a good one: some of the room has done it and some hasn't, and
 * owning up leads to a story. Skip anything everybody has done ("eaten
 * pizza") or nobody would admit to.
 */
export const neverPacks: NeverPack[] = [
  {
    id: "everyday",
    label: "Everyday sins",
    tone: "blue",
    statements: [
      "said “I'm five minutes away” while still in bed",
      "pretended to be on a call to avoid talking to someone",
      "walked into a room and pretended I meant to be there",
      "worn the same clothes three days in a row",
      "blamed a fart on someone else",
      "laughed so hard that something came out of my nose",
      "forgotten someone's name while introducing them",
      "clogged a toilet at someone else's house",
      "pretended to know a song and mumbled all the words",
      "regifted a present",
      "regifted something to the person who gave it to me",
      "talked to myself in the mirror like I was being interviewed",
      "waved back at someone who wasn't waving at me",
      "hidden from a guest in my own house",
      "locked myself out of the house",
      "got into the wrong car",
      "cried in a public toilet",
      "fallen asleep in a cinema",
      "skipped a shower and just used deodorant",
      "peed in a swimming pool",
      "fallen down in public and acted like nothing happened",
      "cut my own hair and regretted it",
      "eaten something off the floor after checking nobody saw",
      "lied about my age",
      "faked being sick to get out of a plan",
      "cancelled a plan and then been spotted somewhere else",
      "broken something and quietly put it back",
      "googled my own name",
      "laughed at a joke I didn't understand",
      "clapped when the plane landed",
      "worn a T-shirt inside out all day",
      "called a teacher or a boss “Mummy”",
      "sung in a lift and been caught by the doors opening",
      "snooped inside someone's bathroom cabinet",
      "tripped on a treadmill",
      "returned something to a shop after using it",
      "been scared by my own reflection",
      "said “you too” when the waiter said “enjoy your meal”",
    ],
  },
  {
    id: "desi",
    label: "Desi life",
    tone: "orange",
    statements: [
      "been chased with a chappal",
      "danced at the wedding of someone I don't know",
      "gone to a wedding only for the food",
      "hidden my marks from my parents",
      "signed my own report card",
      "been compared to Sharma ji ka beta",
      "stolen the groom's shoes at a wedding",
      "eaten golgappe until I felt sick",
      "travelled without a ticket",
      "lied to my parents about where I was going",
      "done the naagin dance on the floor",
      "pretended to study when my mum walked in",
      "had a rishta aunty ask about me",
      "eaten the prasad before the puja was over",
      "been told “beta, you've put on weight” by a relative I barely know",
      "touched a stranger's feet by mistake",
      "asked for extra sukhi puri without shame",
      "bargained for ten minutes over ten rupees",
      "broken a neighbour's window with a cricket ball",
      "refused shagun money while already holding my hand out",
      "watched a full episode of a saas-bahu serial and enjoyed it",
      "pretended not to be home when relatives came",
      "worn a sibling's clothes and denied it",
      "called two mugs of water a bath in winter",
      "cried at a bidaai that wasn't even my family's",
      "had a nickname at home that nobody here knows",
      "spoken fluent English only when I was angry",
      "got my cheeks pulled after turning eighteen",
      "squeezed into an auto with five or more people",
      "eaten Maggi at 3am and hidden the evidence",
      "told a relative I'm vegetarian when I'm not",
      "ruined someone's clothes on Holi and run away",
      "failed at rolling a round roti",
      "cried because of an Indian cricket match",
      "stolen mangoes off someone's tree",
    ],
  },
  {
    id: "phone",
    label: "Phone & internet",
    tone: "purple",
    statements: [
      "liked a very old photo by accident while stalking someone",
      "sent a screenshot to the person it was about",
      "left a family WhatsApp group",
      "muted someone who is in this room",
      "read a message and pretended I hadn't seen it",
      "typed “hahaha” with a completely straight face",
      "made a fake account to look at someone's profile",
      "checked my phone while someone was telling me something serious",
      "sent a voice note longer than three minutes",
      "dropped my phone in the toilet",
      "dropped my phone on my own face in bed",
      "deleted a post because it didn't get enough likes",
      "gone through someone's phone without asking",
      "got caught taking a selfie by a stranger",
      "sent a message to the wrong group",
      "used someone else's Netflix for more than a year",
      "believed a WhatsApp forward and passed it on",
      "forgotten I wasn't on mute",
      "joined a video call with no trousers on",
      "googled my symptoms and decided I was dying",
      "asked ChatGPT to write a message to someone I know",
      "blocked someone who is in this room",
      "spent over an hour choosing a profile picture",
      "watched reels until sunrise",
      "taken more than fifty photos to get one good one",
      "replied to someone's story hoping it would become a conversation",
      "had an online argument with a total stranger",
      "searched for something on a friend's laptop and forgotten to clear it",
    ],
  },
  {
    id: "school",
    label: "School, college & work",
    tone: "green",
    statements: [
      "cheated in an exam",
      "been thrown out of class",
      "bunked a class to watch a film",
      "copied homework five minutes before it was due",
      "had a crush on a teacher",
      "given proxy attendance for someone",
      "got someone else in trouble and stayed quiet",
      "fallen asleep in a lecture and been caught",
      "written an essay the night before and got a great mark",
      "failed an exam and told nobody",
      "sent my boss a message meant for someone else",
      "taken a sick day when I was perfectly fine",
      "cried at work",
      "exaggerated on my CV",
      "eaten someone else's lunch from the office fridge",
      "pretended to take notes while doodling",
      "replied-all when I really shouldn't have",
      "applied for a new job while sitting at my current one",
      "nodded through a meeting without understanding a word",
      "stolen stationery from the office",
      "locked someone in a classroom or a bathroom",
      "worn slippers to work or college by mistake",
      "said “let's take this offline” and hoped it would be forgotten",
      "lied in an interview and still got the job",
      "quit something without telling anyone",
      "blamed the internet to get out of a call",
      "had food delivered to the back gate of a hostel or school",
    ],
  },
  {
    id: "travel",
    label: "Food & travel",
    tone: "yellow",
    statements: [
      "missed a flight or a train",
      "eaten a whole pizza by myself",
      "sneaked food into a cinema",
      "stolen a towel from a hotel",
      "stuffed hotel breakfast into my bag for later",
      "got completely lost in another city",
      "sent food back at a restaurant",
      "said the food was amazing and hidden it in a tissue",
      "eaten street food and paid for it the next day",
      "ordered in because I burnt what I cooked",
      "set fire to something while cooking",
      "been stopped at airport security",
      "slept at an airport or a railway station",
      "peed on the side of a highway",
      "thrown up in a moving vehicle",
      "swum in the sea at night",
      "taken a trip without telling my parents",
      "boarded the wrong train or bus",
      "eaten an insect on purpose",
      "drunk milk or curd that had clearly gone bad",
      "eaten someone's leftovers and denied it",
      "left a restaurant without paying",
      "fallen asleep on a stranger's shoulder",
      "packed for a trip an hour before leaving",
      "cried because the food was too spicy and kept eating",
      "eaten dessert first and skipped dinner",
    ],
  },
  {
    id: "love",
    label: "Crushes & dating",
    tone: "pink",
    statements: [
      "had a crush on someone in this room",
      "had a crush on a friend's sibling",
      "been on a blind date",
      "been friend-zoned",
      "friend-zoned someone and acted like I didn't notice",
      "written a love letter or a poem for someone",
      "said “I love you” first",
      "stalked an ex's new partner online",
      "ghosted someone",
      "been ghosted and still checked if they were online",
      "gone on a date only for the free food",
      "had two dates in one day",
      "pretended to like something to impress someone",
      "been dumped over text",
      "broken up with someone over text",
      "cried over someone I never even dated",
      "called someone by my ex's name",
      "got back together with an ex",
      "used a dating app while in the bathroom",
      "climbed out of a date early with a fake emergency",
      "introduced someone to my parents as “just a friend”",
      "planned an entire wedding with someone I'd never spoken to",
      "kept a gift from an ex and still used it",
      "fallen for someone I met on a trip",
      "sent a risky text and thrown my phone across the room",
      "been jealous of a friend's partner taking all their time",
    ],
  },
];

export const AFTER_DARK_ID = "after-dark";
/** Adults only, off until someone switches it on, and never in the lists above. */
export const afterDarkPack: NeverPack = {
  id: AFTER_DARK_ID,
  label: "After dark",
  tone: "red",
  statements: [
    "texted an ex while drunk",
    "kissed someone whose name I didn't know",
    "kissed someone in this room",
    "kissed two people in one night",
    "woken up with no memory of getting home",
    "been thrown out of a bar or a club",
    "gone skinny dipping",
    "sent a spicy photo",
    "received a spicy photo I hadn't asked for",
    "had a one-night stand",
    "had a friend with benefits",
    "sneaked someone into, or out of, my parents' house",
    "been walked in on",
    "walked in on someone else",
    "done the walk of shame in last night's clothes",
    "gone to work or college with a hangover",
    "gone to work or college still drunk",
    "thrown up in a cab",
    "lied about how many people I've been with",
    "had a hickey and blamed a mosquito",
    "hooked up with a friend's ex",
    "hooked up with someone from work",
    "faked it",
    "had a dream about someone in this room",
    "drunk straight from a bottle worth more than my outfit",
    "danced on a table",
    "played strip poker, or strip anything",
    "done it somewhere I could have been caught",
    "had to hide in a cupboard or under a bed",
    "sexted the wrong person",
    "been to a strip club",
    "drunk-dialled my boss or a parent",
    "cried in a club toilet with strangers who became my best friends",
    "bought something ridiculous online while drunk",
    "used a cheesy pick-up line and had it work",
    "dated two people at the same time",
    "had a crush on a friend's parent",
    "pretended to be single",
    "given someone a fake number",
    "finished someone else's drink and never told them",
  ],
};

export const CUSTOM_ID = "custom";
export const DEFAULT_PACK_IDS = neverPacks.map((p) => p.id);
export const neverCount = neverPacks.reduce((n, p) => n + p.statements.length, 0);

/** People type the whole sentence; the card already says the first part. */
export const cleanStatement = (line: string) =>
  line
    .trim()
    .replace(/^(i\s*'?ve\s+never|i\s+have\s+never|never\s+have\s+i\s+ever)\b[\s.…,:]*/i, "")
    .slice(0, 140);

export function neverPool(packIds: string[], custom: string[]): NeverCard[] {
  const seen = new Set<string>();
  const out: NeverCard[] = [];
  const own: NeverPack = { id: CUSTOM_ID, label: "Your own", tone: "white", statements: custom };
  for (const pack of [...neverPacks, afterDarkPack, own]) {
    if (!packIds.includes(pack.id)) continue;
    for (const text of pack.statements) {
      const key = text.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ text, packId: pack.id });
    }
  }
  return out;
}
