import { promptCount, type PromptBank, type PromptPack } from "@/lib/prompts";

/**
 * What the first person draws. Two or three things that don't belong
 * together, each easy to draw alone: that's what goes wrong best on the way
 * round. Nothing you'd need to write words for.
 */
const packs: PromptPack[] = [
  {
    id: "silly",
    label: "Silly scenes",
    tone: "yellow",
    prompts: [
      "a giraffe in a tiny car", "a snowman at the beach", "a ghost afraid of a mouse",
      "a cactus getting a hug", "a dinosaur brushing its teeth", "a robot crying in the rain",
      "a penguin with an umbrella", "a banana running a marathon", "a pirate on a bicycle",
      "a cat on the moon", "a fish driving a boat", "a tree wearing shoes",
      "a sleeping volcano", "a snake with a scarf", "an astronaut eating noodles",
      "a bear stuck in a lift", "two eggs on a date", "a crocodile at the dentist",
      "a scarecrow scared of birds", "a chair with real legs", "a spider playing the guitar",
      "a king on a toilet", "a wizard making toast", "a mermaid on a skateboard",
      "an octopus washing dishes", "a baby lifting weights", "a cloud with a headache",
      "a shark in a swimming pool", "a vampire at sunrise", "a turtle winning a race",
    ],
  },
  {
    id: "desi",
    label: "Desi chaos",
    tone: "orange",
    prompts: [
      "a cow stopping traffic", "a goat eating homework", "a monkey stealing sunglasses",
      "five people on one scooter", "a groom falling off a horse", "an aunty chasing a thief with a slipper",
      "an elephant in an auto rickshaw", "a cricket ball breaking a window", "a peacock dancing in the rain",
      "a pressure cooker exploding", "a kite stuck on a ceiling fan", "a dog at a wedding buffet",
      "a grandmother playing video games", "a pani puri as big as a house", "a sleeping security guard",
      "a camel in an office", "a coconut falling on a tourist", "a barber cutting too much hair",
      "a train full of buffaloes", "a man carrying ten boxes on his head", "a chai spilling on a laptop",
      "a crow stealing a samosa", "a lizard on a birthday cake", "a snake charmer and a hosepipe",
      "a cricketer hiding from a dog", "a bride riding a motorbike", "a pigeon living in an AC",
      "a mango falling on a head", "a goat on a roof", "a school bus full of clowns",
    ],
  },
  {
    id: "doing",
    label: "People doing things",
    tone: "blue",
    prompts: [
      "a man proposing with a pizza", "a woman walking ten dogs", "someone stuck in quicksand",
      "a chef on fire", "a thief wearing slippers", "a doctor scared of a needle",
      "a boy feeding a dragon", "a couple fighting over a blanket", "a teacher sleeping in class",
      "a clown at a funeral", "someone falling up the stairs", "a fisherman catching a boot",
      "a waiter dropping a cake", "a painter painting himself", "a man arguing with a parrot",
      "a girl riding an ostrich", "a referee being chased", "a magician losing his rabbit",
      "someone sneezing on a candle", "a farmer on a surfboard", "a singer with a broken microphone",
      "a postman and an angry dog", "a dancer with two left feet", "a runner tied to a tree",
      "a swimmer in a bathtub", "a policeman eating evidence", "a photographer upside down",
      "a tall man in a short bed", "a lifeguard who can't swim", "a hairdresser with no hair",
    ],
  },
  {
    id: "sayings",
    label: "Movies & sayings",
    tone: "purple",
    prompts: [
      "Titanic", "Spider-Man", "The Lion King", "Finding Nemo", "Harry Potter",
      "Jurassic Park", "King Kong", "Home Alone", "Snow White", "Aladdin",
      "Krrish", "Chennai Express", "Sholay", "Bhaag Milkha Bhaag", "Taare Zameen Par",
      "raining cats and dogs", "butterflies in your stomach", "the early bird catches the worm", "a wolf in sheep's clothing", "an elephant in the room",
      "crying over spilt milk", "walking on eggshells", "when pigs fly", "a bull in a china shop", "money doesn't grow on trees",
      "a needle in a haystack", "killing two birds with one stone", "skeletons in the cupboard", "the cat is out of the bag", "a storm in a teacup",
    ],
  },
];

const clean = (line: string) =>
  line
    .trim()
    .replace(/\s+/g, " ")
    .replace(/\.+$/, "")
    .slice(0, 80);

export const phraseBank: PromptBank = { packs, clean };
export const phraseCount = promptCount(phraseBank);
