import { AFTER_DARK_ID, promptCount, type PromptBank, type PromptPack } from "@/lib/prompts";

/**
 * Two choices with a bar between them. A good one splits the room: neither
 * side may be the obvious answer, and both should be easy to picture. Each
 * finishes "Would you rather…", so no capitals (bar names) and no full stop.
 */
const packs: PromptPack[] = [
  {
    id: "everyday",
    label: "Everyday dilemmas",
    tone: "blue",
    prompts: [
      "always be 20 minutes early | always be 10 minutes late",
      "never wait in a queue again | never sit in traffic again",
      "give up your phone for a week | give up your bed for a week",
      "only ever call people | only ever text people",
      "have to sing everything you say | have to dance everywhere you walk",
      "never use a lift again | never use a fan or AC again",
      "always have a slow phone | always have a dirty toilet",
      "lose every photo you've ever taken | lose every chat you've ever had",
      "wake up at 5 every day | never sleep before 3 again",
      "have no eyebrows for a year | have a bowl cut for a year",
      "wear wet socks all day | wear shoes one size too small",
      "always say what you think | never speak first again",
      "sneeze ten times every hour | hiccup every ten minutes",
      "have free flights for life | have free food for life",
      "live without music | live without films and shows",
      "be able to skip Mondays | get an extra hour every day",
      "have one very loud neighbour | have one very nosy neighbour",
      "never have to clean again | never have to cook again",
      "always have an itchy nose | always have a stone in your shoe",
      "lose your wallet once a month | lose your keys once a week",
      "have a job you love that pays little | have a job you hate that pays a lot",
      "work four long days | work six short days",
      "live alone in a palace | share a small flat with your best friends",
      "have a personal driver | have a personal cook",
      "never get tired | never get hungry",
    ],
  },
  {
    id: "desi",
    label: "Desi dilemmas",
    tone: "orange",
    prompts: [
      "give up chai forever | give up rice forever",
      "eat only pani puri for a week | eat only khichdi for a week",
      "attend a wedding every weekend | never go to a wedding again",
      "dance alone at a sangeet | give a speech at a reception",
      "share a room with five cousins | share a sofa with one strict uncle",
      "drive in Bengaluru at 6 pm | take a Mumbai local at 9 am",
      "haggle for everything you buy | never be able to haggle again",
      "live in the mountains | live by the sea",
      "have your marks read out at a family lunch | have your search history read out by a cousin",
      "eat Maggi made by a stranger at a hill station | eat a hotel buffet at a wedding",
      "never eat a mango again | never eat a samosa again",
      "wear a sherwani or lehenga every day | wear your school uniform every day",
      "have your mother on speaker at work | have your boss at your family dinner",
      "answer “beta, when are you getting married?” daily | answer “beta, what is your salary?” daily",
      "watch only 90s Bollywood | watch only reality shows",
      "go to Goa with your parents | go to a temple town with your friends",
      "have an auto driver who won't stop talking | have a cab driver who never turns on the AC",
      "get filmi background music in real life | get a dramatic zoom each time you're shocked",
      "open the batting for India once | star in one Bollywood song",
      "eat with a fork forever | eat with your hands forever",
      "have a power cut every evening | have no water every morning",
      "be the cousin everyone is compared to | be the cousin everyone is warned about",
      "travel sleeper class for two days | take three flights with long layovers",
      "give up pickle | give up papad",
      "get gold from every relative | get honest advice from every relative",
    ],
  },
  {
    id: "powers",
    label: "Superpowers",
    tone: "purple",
    prompts: [
      "be able to fly | be able to turn invisible",
      "read minds | see the future",
      "talk to animals | speak every human language",
      "pause time | rewind time by ten seconds",
      "teleport, but only to places you've been | fly, but only at walking speed",
      "remember everything you read | forget anything you want",
      "be very lucky | be very clever",
      "never feel cold | never feel pain",
      "always win arguments | always win at games",
      "be invisible only when nobody is looking | be strong only on Tuesdays",
      "know when someone is lying | get away with every lie",
      "breathe underwater | walk through walls",
      "live to 200 | live three different lives of 60 years",
      "control the weather | control traffic lights",
      "be the best in the world at chess | be quite good at every sport",
      "clone yourself for a day | swap bodies for a day",
      "have a tail | have wings that don't work",
      "bring back one dead celebrity | meet your own great-grandchild",
      "relive the best day of your life | skip the worst one",
      "know how you'll die | know when you'll die",
      "shrink to the size of an ant | grow to the size of a building",
      "never need sleep | dream whatever you like",
    ],
  },
  {
    id: "awkward",
    label: "Awkward & embarrassing",
    tone: "pink",
    prompts: [
      "trip on stage in front of 500 people | send a screenshot of your crush's photo to your crush",
      "call your boss “Mummy” | wave back at someone who wasn't waving at you",
      "laugh at a funeral | cry at a birthday party",
      "have food in your teeth all day | have your zip open all day",
      "forget your best friend's name | forget your own wedding date",
      "have your phone ring in a silent exam hall | have your stomach growl in an interview",
      "be stuck in a lift with your ex | be stuck in a lift with your school principal",
      "have everyone hear your thoughts for a day | have everyone see your chats for a day",
      "wear your clothes inside out all day | wear two different shoes all day",
      "accidentally like a photo from 2014 | accidentally start a video call",
      "sing the wrong lyrics on stage | dance to the wrong song on stage",
      "be the only one in fancy dress | be the only one not in fancy dress",
      "hug someone who wanted a handshake | go for a high five and get left hanging",
      "clog a toilet at a new friend's house | break something expensive there",
      "have your voice notes played at your wedding | have your school photos shown there",
      "burp loudly on a first date | call your date by the wrong name",
      "walk in on your parents fighting | have them walk in on your party",
      "be told your fly is open by a stranger | find out at home that it was open all day",
      "have autocorrect always get it wrong | have no backspace key",
      "get caught talking to yourself | get caught dancing alone",
    ],
  },
  {
    id: "friends",
    label: "Friends & loyalty",
    tone: "green",
    prompts: [
      "have one friend for life | have a new group of friends every year",
      "be the funniest one in the group | be the wisest one in the group",
      "know everything your friends say about you | never find out they said anything",
      "plan every trip | never get a say in any trip",
      "always pay first and chase people | always owe somebody",
      "live next door to everyone here | see everyone here once a year",
      "have a friend who's always late | have a friend who always cancels",
      "tell a friend their partner is awful | keep quiet and go to the wedding",
      "be on a reality show with this group | be on a desert island with this group",
      "let the group pick your next haircut | let the group pick your next date",
      "swap phones with the person on your left for a day | swap wardrobes with them for a month",
      "have a friend who tells everyone everything | have a friend who tells you nothing",
      "forget a friend's birthday | have everyone forget yours",
      "win ₹10 lakh and split it with everyone here | win ₹2 lakh and tell nobody",
      "drive all night while everyone sleeps | be stuck in the middle seat all night",
      "take the blame for a friend | let a friend take the blame for you",
      "be the first of your friends to get married | be the last",
      "work with your best friend | live with your best friend",
      "have a friend who sings all the time | have a friend who films all the time",
      "lose an argument to the person on your right | lose a race to them",
    ],
  },
  {
    id: "deep",
    label: "Actually hard",
    tone: "yellow",
    prompts: [
      "be famous while you're alive and then forgotten | be unknown now and remembered forever",
      "know the truth and be unhappy | believe a lie and be happy",
      "start again at age ten knowing all you know | skip to age fifty with ten crore",
      "be loved by many people a little | be loved by one person completely",
      "find your true love | find ₹50 crore",
      "change one thing in your past | see one thing in your future",
      "be respected | be liked",
      "have a great job and no time | have lots of time and no career",
      "live in your home town forever | never go back to it",
      "always follow your head | always follow your heart",
      "never be able to lie | never be able to keep a secret",
      "be the smartest person in a dull room | be the slowest person in a brilliant one",
      "have more money | have more time",
      "save one person you love | save ten people you've never met",
      "be the parent who's strict | be the parent who's a friend",
      "say sorry when you're not wrong | lose the friend",
      "take a sure ₹5 lakh | flip a coin for ₹20 lakh",
      "know who your real friends are | go on not knowing",
      "be very good-looking and boring | be plain and fascinating",
      "read your partner's mind | have them read yours",
    ],
  },
];

const afterDark: PromptPack = {
  id: AFTER_DARK_ID,
  label: "After dark",
  tone: "red",
  prompts: [
    "kiss the person on your left | show them your last ten chats",
    "text your ex “I miss you” | text your boss “I love you”",
    "have great kisses and bad conversation | have great conversation and bad kisses",
    "be walked in on | walk in on your parents",
    "date someone exactly like you | date someone your parents chose",
    "know how many people your partner has been with | never be able to ask",
    "go skinny dipping with this group | play strip poker with this group",
    "never kiss again | never be hugged again",
    "have the lights always on | have to be completely silent",
    "do karaoke completely sober | do karaoke as the drunkest one here",
    "read out your last flirty message | let someone here reply to it",
    "be drunk at your in-laws' house | be sober at your best friend's bachelor party",
    "have a terrible hangover every Sunday | never drink again",
    "sleep with someone who snores | sleep with someone who talks in their sleep",
    "date your best friend's ex | have your best friend date yours",
    "have your partner be too jealous | have your partner not care at all",
    "send a risky photo to the wrong person | receive one from a relative",
    "have a one-night stand with a celebrity | have a long romance with a nobody",
    "give up drinking | give up dating apps",
    "let this group swipe for you for a week | let your mother do it for a day",
    "be a bad kisser and know it | be a bad kisser and never know",
    "marry your first crush | marry the last person you kissed",
    "tell this room your wildest story | hear everyone else's and stay quiet",
    "have a loud neighbour at 2 am | be the loud neighbour at 2 am",
    "meet someone at a wedding | meet someone in a club",
    "kiss someone here in the dark, never knowing who | kiss someone everyone chooses",
    "be cheated on and never know | find out from a friend",
    "make the first move every time | never be allowed to make it",
    "wake up next to an ex | wake up with an ex's name tattooed on you",
    "have your bedroom playlist go public | have your browser history go public",
  ],
};

const DIVIDER = " | ";

/** The two halves of a card. */
export function sidesOf(text: string): [string, string] {
  const [a = "", b = ""] = text.split(DIVIDER);
  return [a, b];
}

/** "Would you rather fly or be invisible?" → "fly | be invisible". "" unless there are two choices. */
function clean(line: string) {
  const text = line
    .trim()
    .replace(/^(would\s+you\s+rather|wyr)\b[\s:,.…-]*/i, "")
    .replace(/[\s?.…]+$/, "");
  // A bar or a slash is clearer than "or", so they win when there's one.
  const parts = [/\s*\|\s*/, /\s+\/\s+/, /,?\s+or\s+/i].map((by) => text.split(by)).find((p) => p.length > 1);
  if (!parts) return "";
  const a = parts[0].trim();
  const b = parts.slice(1).join(" or ").trim();
  return a && b ? `${a.slice(0, 90)}${DIVIDER}${b.slice(0, 90)}` : "";
}

export const ratherBank: PromptBank = { packs, afterDark, clean };
export const ratherCount = promptCount(ratherBank);
