import type { Tone } from "@/lib/games";

/**
 * Charades prompts: things you can act out. Movies, songs and people lead,
 * because that's what a charades night is made of; desi scenes and cricket
 * keep it close to home. Every prompt needs something to do with your body:
 * a move, a pose or a scene. If all you could mime is the letters, leave it
 * out. The test: could a friend get it from you in a minute, without you
 * spelling it or counting words? Kept mainstream, so most of a room has heard of each one.
 * Easy = one clear idea, medium = needs a little acting, hard = long titles
 * and tricky scenes.
 */

export type Level = "easy" | "medium" | "hard";
export type LevelSetting = Level | "mix";

export interface CharadesCategory {
  id: string;
  label: string;
  tone: Tone;
  words: Record<Level, string[]>;
}

export interface CharadesCard {
  word: string;
  categoryId: string;
  level: Level | "custom";
}

export const CUSTOM_ID = "custom";

export const charadesCategories: CharadesCategory[] = [
  {
    id: "bollywood",
    label: "Bollywood movies",
    tone: "red",
    words: {
      easy: [
        "Dangal", "Dhoom", "Ghajini", "Krrish", "Singham", "Jawan", "Stree",
        "Tiger Zinda Hai", "War", "Race", "Kick", "Fighter", "PK", "Animal",
        "Rockstar", "Coolie", "Bodyguard", "Border", "Chak De India",
        "Bhaag Milkha Bhaag", "Judwaa", "Bhediya", "Mr. India",
        "Haathi Mere Saathi", "No Entry", "Any Body Can Dance", "Sultan",
        "Pad Man", "Raaz",
      ],
      medium: [
        "3 Idiots", "Sholay", "Don", "Lagaan", "Chennai Express",
        "Bajrangi Bhaijaan", "Munna Bhai MBBS", "Dilwale Dulhania Le Jayenge",
        "Hera Pheri", "Jab We Met", "Queen", "Bhool Bhulaiyaa", "Welcome",
        "Gully Boy", "Devdas", "Dil To Pagal Hai", "Dabangg", "Karan Arjun",
        "Vicky Donor", "Dream Girl", "Andhadhun", "Badhaai Ho", "Gadar", "Piku",
        "Taare Zameen Par", "Dum Laga Ke Haisha", "Toilet: Ek Prem Katha",
        "Aashiqui 2", "Sui Dhaaga", "Go Goa Gone", "12th Fail",
        "Laapataa Ladies", "Barfi", "Dil Dhadakne Do", "Housefull", "Deewaar",
        "The Lunchbox", "Bheja Fry", "Crew", "Airlift", "Student of the Year",
        "Tanu Weds Manu",
      ],
      hard: [
        "Kabhi Khushi Kabhie Gham", "Zindagi Na Milegi Dobara",
        "Kuch Kuch Hota Hai", "Kal Ho Naa Ho", "Rang De Basanti",
        "Yeh Jawaani Hai Deewani", "Om Shanti Om", "Hum Aapke Hain Koun",
        "Dil Chahta Hai", "Ae Dil Hai Mushkil",
        "Haseena Maan Jaayegi", "Jaane Bhi Do Yaaro", "Udta Punjab",
        "Kabhi Alvida Naa Kehna", "Mere Brother Ki Dulhan", "Tees Maar Khan",
        "No One Killed Jessica", "Band Baaja Baaraat", "Hum Dil De Chuke Sanam",
        "Chupke Chupke", "Jodhaa Akbar", "Mughal-e-Azam", "Rab Ne Bana Di Jodi",
        "Kahaani", "English Vinglish", "Chandni Chowk to China",
      ],
    },
  },
  {
    id: "hollywood",
    label: "Hollywood movies",
    tone: "blue",
    words: {
      easy: [
        "Titanic", "Frozen", "Shrek", "Avatar", "Jaws", "Batman", "Spider-Man",
        "Finding Nemo", "Toy Story", "The Lion King", "Jurassic Park",
        "Harry Potter", "King Kong", "Rocky", "Godzilla", "Kung Fu Panda",
        "The Karate Kid", "Pinocchio", "The Mask", "Cinderella", "Minions",
      ],
      medium: [
        "Home Alone", "Iron Man", "Pirates of the Caribbean", "Forrest Gump",
        "The Matrix", "Mission Impossible", "Fast and Furious", "Aladdin",
        "Ratatouille", "Up", "Cars", "The Jungle Book", "Men in Black",
        "Ghostbusters", "Gladiator", "The Little Mermaid",
        "Edward Scissorhands", "Night at the Museum", "Dirty Dancing",
        "The Exorcist", "Top Gun", "Cast Away", "Ice Age", "Snakes on a Plane",
        "Twilight", "It",
      ],
      hard: [
        "Inception", "Back to the Future", "The Godfather", "Oppenheimer",
        "Barbie", "Life of Pi", "A Quiet Place", "Gravity", "The Hangover",
        "Psycho", "Annabelle", "Beauty and the Beast",
        "Honey, I Shrunk the Kids", "The Conjuring", "Sleeping Beauty",
        "Planet of the Apes",
      ],
    },
  },
  {
    id: "south",
    label: "South Indian hits",
    tone: "orange",
    words: {
      easy: [
        "Baahubali", "RRR", "Pushpa", "Jailer", "Eega", "Hanu-Man", "Kantara",
      ],
      medium: [
        "Enthiran", "Leo", "Chandramukhi", "Master", "Ghilli", "Thuppakki",
        "777 Charlie",
      ],
      hard: [
        "Anniyan", "Lucifer", "Manjummel Boys", "Minnal Murali",
      ],
    },
  },
  {
    id: "filmy",
    label: "Filmy characters & dialogues",
    tone: "pink",
    words: {
      easy: [
        "Gabbar Singh", "Mogambo", "Chulbul Pandey", "Poo", "Manjulika",
        "Baburao", "Basanti", "Munna Bhai", "Simran running for the train",
        "Bahubali lifting the shivling", "Pushpa's chin swipe",
        "Raj with open arms", "Anarkali", "Chitti the robot",
        "Devdas with a bottle", "Geet missing her train", "PK with a radio",
        "Naagin", "Daya breaking down a door", "Tarzan swinging on a vine",
        "James Bond", "Hulk", "Captain Jack Sparrow", "Darth Vader",
      ],
      medium: [
        "Kitne aadmi the", "Mogambo khush hua", "Picture abhi baaki hai",
        "Tension lene ka nahi", "All is well", "Pushpa, I hate tears",
        "How's the josh", "Utha le re baba", "Thappad se darr nahi lagta",
        "Jhukega nahi", "Main apni favourite hoon", "Jaadu ki jhappi",
        "Hero climbing out of a well", "Villain stroking a cat",
        "Lovers running around trees", "Heroine's saree caught in a watch",
        "Hero beating up twenty goons", "Long-lost brothers reuniting",
        "Slow-motion walk from an explosion", "Rain dance in a white saree",
        "Gopi Bahu washing the laptop", "Chatur giving his speech",
        "Heroine tied to a railway track", "Hero crashing a wedding on a horse",
        "Sunny Deol pulling out the hand pump", "Villain falling off a cliff",
      ],
      hard: [
        "Mere paas maa hai", "Jaa Simran jaa", "Aao kabhi haveli pe",
        "Mere Karan Arjun aayenge",
        "Don ko pakadna mushkil hi nahi, namumkin hai", "Tareekh pe tareekh",
        "Ek chutki sindoor", "Dhai kilo ka haath",
        "Mother refusing to forgive the hero", "Judge banging the hammer",
        "Doctor saying \"ab dua karo\"", "Hero donating his kidney",
        "Getting memory back after a head bump",
        "Mother fainting with a puja thali",
        "Hero defusing a bomb, red wire or blue",
        "Dying slowly in a friend's arms",
        "Father throwing the hero out of the house",
        "Hero hiding from the heroine's father",
      ],
    },
  },
  {
    id: "songs",
    label: "Songs",
    tone: "purple",
    words: {
      easy: [
        "Kala Chashma", "Naatu Naatu", "Desi Girl", "Lungi Dance", "Baby Shark",
        "Happy Birthday", "Jingle Bells", "Chaiyya Chaiyya", "Oo Antava",
        "Twinkle Twinkle Little Star", "Aankh Marey", "Dola Re Dola",
        "Lakdi Ki Kaathi", "Macarena", "Thriller", "Gangnam Style", "Y.M.C.A.",
        "Johnny Johnny Yes Papa", "Ringa Ringa Roses",
        "Head, Shoulders, Knees and Toes", "The Wheels on the Bus",
        "Old MacDonald", "Row, Row, Row Your Boat",
      ],
      medium: [
        "Kajra Re", "Badtameez Dil", "Munni Badnaam Hui", "Sheila Ki Jawani",
        "Balam Pichkari", "London Thumakda", "Ghungroo", "Nagada Sang Dhol",
        "Mehndi Laga Ke Rakhna", "Chikni Chameli", "Dilbar", "Bole Chudiyan",
        "Let It Go", "We Will Rock You", "Single Ladies", "Jai Ho",
        "Tum Hi Ho", "Ankhiyon Se Goli Maare", "Ghoomar",
        "Chura Ke Dil Mera", "Dard-E-Disco", "Gulabi Aankhen", "Wrecking Ball",
        "Poker Face", "Roar", "Beat It", "If You're Happy and You Know It",
        "Shape of You", "Waka Waka", "Hips Don't Lie", "Jumma Chumma De De",
        "Firework",
      ],
      hard: [
        "Tujhe Dekha To", "Pehla Nasha", "Lambi Judaai", "Ek Ladki Ko Dekha",
        "Papa Kehte Hain", "Ye Dosti Hum Nahi Todenge", "Sandese Aate Hain",
        "Tip Tip Barsa Paani", "Roop Tera Mastana", "Pyaar Kiya To Darna Kya",
        "Every Breath You Take", "Eye of the Tiger",
        "Another One Bites the Dust", "Koi Mil Gaya", "Humpty Dumpty",
        "Itsy Bitsy Spider", "Shake It Off", "Knockin' on Heaven's Door",
        "Mere Sapno Ki Rani", "Singin' in the Rain",
      ],
    },
  },
  {
    id: "tv",
    label: "TV & web series",
    tone: "yellow",
    words: {
      easy: [
        "Bigg Boss", "Shaktimaan", "Doraemon", "Chhota Bheem", "Tom and Jerry",
        "Mr. Bean", "Motu Patlu", "Friends", "Pokémon",
        "Oggy and the Cockroaches", "Shin-chan", "Popeye", "Ben 10",
        "Scooby-Doo", "Peppa Pig", "WWE", "Ninja Hattori", "Takeshi's Castle",
        "Power Rangers", "Teletubbies",
      ],
      medium: [
        "Taarak Mehta Ka Ooltah Chashmah", "Kaun Banega Crorepati",
        "Money Heist", "Squid Game", "Shark Tank", "Stranger Things",
        "Game of Thrones", "Breaking Bad", "CID", "MasterChef", "Indian Idol",
        "Khatron Ke Khiladi", "Wednesday", "Dance India Dance",
        "The Walking Dead", "Man vs. Wild", "Mahabharat", "Baywatch",
        "The Vampire Diaries", "Cobra Kai", "The Flash",
        "SpongeBob SquarePants", "Nach Baliye", "Pink Panther",
      ],
      hard: [
        "Koffee with Karan", "Kyunki Saas Bhi Kabhi Bahu Thi",
        "The Big Bang Theory", "House of the Dragon", "Sherlock",
        "Peaky Blinders", "Black Mirror", "Prison Break", "The Queen's Gambit",
        "Indian Matchmaking", "Love Is Blind", "The Office", "The Crown",
        "Suits", "Grey's Anatomy", "Hannibal", "The Voice",
      ],
    },
  },
  {
    id: "people",
    label: "Famous faces",
    tone: "orange",
    words: {
      easy: [
        "Shah Rukh Khan", "Salman Khan", "Amitabh Bachchan", "Virat Kohli",
        "MS Dhoni", "Sachin Tendulkar", "Rajinikanth", "Akshay Kumar",
        "Charlie Chaplin", "Michael Jackson", "Mahatma Gandhi", "Baba Ramdev",
        "Sunny Deol", "Superman", "Santa Claus", "Cristiano Ronaldo",
        "Bruce Lee", "Usain Bolt", "The Statue of Liberty", "Mary Kom",
        "Mona Lisa", "Mike Tyson",
      ],
      medium: [
        "Hrithik Roshan", "Ranveer Singh", "Jasprit Bumrah", "Neeraj Chopra",
        "PV Sindhu", "Mithun Chakraborty", "Lionel Messi", "Govinda",
        "Prabhu Deva", "Jackie Chan", "Elvis Presley", "Marilyn Monroe",
        "Albert Einstein", "Donald Trump", "Navjot Singh Sidhu",
        "Arnold Schwarzenegger", "Ravindra Jadeja", "Serena Williams",
        "Freddie Mercury", "Dracula", "Cupid", "Robin Hood", "Neil Armstrong",
        "Isaac Newton", "Salt Bae",
      ],
      hard: [
        "Shakti Kapoor", "Jackie Shroff", "Dev Anand", "Bappi Lahiri",
        "Archana Puran Singh", "Gordon Ramsay", "Viswanathan Anand",
        "Shakespeare", "Cleopatra", "Lasith Malinga", "Vincent van Gogh",
        "Medusa", "Julius Caesar", "Houdini", "Romeo and Juliet",
      ],
    },
  },
  {
    id: "actions",
    label: "Everyday actions",
    tone: "green",
    words: {
      easy: [
        "Brushing teeth", "Riding a bike", "Making roti", "Swimming",
        "Driving a car", "Sleeping", "Taking a selfie", "Sneezing",
        "Skipping rope", "Washing hair", "Playing the guitar", "Boxing",
        "Fishing", "Ten-pin bowling", "Rowing a boat", "Peeling a banana",
        "Blowing up a balloon", "Tying shoelaces", "Climbing a ladder",
        "Lifting weights", "Mopping the floor", "Playing the tabla",
      ],
      medium: [
        "Flying a kite", "Milking a cow", "Texting while walking",
        "Ironing a shirt", "Doing yoga", "Making chai", "Threading a needle",
        "Parallel parking", "Riding a horse", "Changing a light bulb",
        "Putting on a saree", "Walking a big dog", "Surfing",
        "Eating noodles with chopsticks", "Opening a tight jar",
        "Applying nail polish", "Packing an overfull suitcase",
        "Walking on ice", "Pushing a broken-down car", "Changing a nappy",
        "Brushing a tangled knot out", "Putting in contact lenses", "Juggling",
        "Ice skating", "Crying while cutting onions", "Shaving a beard",
        "Hanging out the washing", "Killing a mosquito",
      ],
      hard: [
        "Stuck in traffic", "Pretending to be asleep",
        "Searching for the TV remote", "Peeling a mango", "Trying not to laugh",
        "Folding a fitted sheet", "Learning to drive", "Assembling furniture",
        "Walking through a spider web", "Getting a haircut you hate",
        "Trying on tight jeans", "Looking for your glasses while wearing them",
        "Carrying all the groceries in one trip", "Eating a very hot samosa",
        "Going down stairs in the dark", "Waiting for a lift",
        "Getting the last bit of toothpaste out", "Sneaking home late at night",
        "Trying to swat a fly with a newspaper",
        "Moving a sofa through a narrow door",
      ],
    },
  },
  {
    id: "desi",
    label: "Desi moments",
    tone: "red",
    words: {
      easy: [
        "Eating golgappe", "Dancing at a baraat", "Rickshaw ride",
        "Playing carrom", "Pressure cooker whistle", "Lighting a Diwali rocket",
        "Touching elders' feet", "Garba", "Playing Holi", "Tying a rakhi",
        "Chaiwala pouring chai", "Kabaddi", "Breaking a coconut",
        "Eating a paan", "Selling vegetables on a cart", "Gully cricket",
        "Gilli danda", "Doing namaste", "Head massage", "Bhangra",
        "Naagin dance",
      ],
      medium: [
        "Mom with a chappal", "Bargaining with an autowala",
        "Putting on mehendi", "Boarding a Mumbai local",
        "Stealing the groom's shoes", "Riding pillion with five people",
        "Aunty gossiping at the window", "Making rangoli",
        "Beating a mattress on the terrace", "Fighting for the window seat",
        "Getting a pandit's blessing", "Dahi handi", "Bus conductor",
        "Dabbawala", "Bidaai crying", "Matka on the head",
        "Uncle at a wedding buffet",
        "Drinking from a bottle without touching it", "Taking off the evil eye",
        "Eating off a banana leaf", "Bride and groom exchanging garlands",
        "Shooing a cow off the road", "Making jalebis",
        "Bathing with a bucket in winter", "Haircut under a tree",
      ],
      hard: [
        "Fighting for the last samosa", "Group photo with 30 relatives",
        "Hiding when the doorbell rings",
        "Refusing shagun but taking it anyway",
        "Finding a sewing kit in the biscuit tin",
        "Adding water to the shampoo bottle", "Drying papad on the terrace",
        "Uncle giving wrong directions", "Monkey stealing your prasad",
        "Adjusting the TV antenna", "Bride serving chai to the in-laws",
        "Buying dhaniya for free", "Kicking the rice pot as a new bride",
        "Uncle dancing with a glass on his head",
        "Lifting the groom onto the horse", "Aunty pulling your cheeks",
        "Squeezing six people into an auto", "Crossing a busy Indian road",
      ],
    },
  },
  {
    id: "animals",
    label: "Animals",
    tone: "green",
    words: {
      easy: [
        "Lion", "Elephant", "Monkey", "Snake", "Peacock", "Cow", "Crocodile",
        "Penguin", "Kangaroo", "Frog", "Dog", "Cat", "Rabbit", "Duck", "Horse",
        "Butterfly", "Chicken", "Fish", "Gorilla", "Crab",
      ],
      medium: [
        "Giraffe", "Camel", "Bat", "Tiger", "Octopus", "Flamingo", "Rooster",
        "Snail", "Spider", "Owl", "Turtle", "Pig", "Goat", "Shark",
        "Woodpecker", "Mosquito", "Parrot", "Squirrel", "Bull", "Ostrich",
        "Eagle", "Bee", "Seal", "Scorpion", "Caterpillar", "Sloth", "Dinosaur",
      ],
      hard: [
        "Hermit crab", "Porcupine", "Praying mantis", "Jellyfish", "Hyena",
        "Cat chasing a laser", "Dog shaking off water",
        "Street dog chasing a bike", "Snake and a snake charmer",
        "Bear scratching its back", "Pigeon on a balcony", "Skunk", "Vulture",
        "Buffalo in a pond", "Chameleon catching a fly", "Hen laying an egg",
        "Cat coughing up a hairball", "Bull chasing a red cloth",
      ],
    },
  },
  {
    id: "cricket",
    label: "Cricket",
    tone: "blue",
    words: {
      easy: [
        "Six", "Out", "Bowling", "Batting", "Wicketkeeper", "Umpire", "Catch",
        "Cricket toss", "Clean bowled", "Wide ball", "Four",
        "Putting on a helmet", "Fast bowler", "Lifting the World Cup",
        "Team huddle",
      ],
      medium: [
        "Helicopter shot", "Hat-trick", "Run out", "LBW", "Third umpire",
        "No ball", "Diving catch", "Reverse sweep", "Stumping",
        "Ducking under a bouncer", "Drinks break", "Dropped catch",
        "Cheerleader", "Mexican wave", "Commentator", "Appealing for a wicket",
        "Polishing the ball", "Spin bowler", "Free hit", "Broken bat",
        "Captain setting the field", "Shadow batting in the office",
      ],
      hard: [
        "Sledging", "Rain delay", "Scoop shot", "Ganguly waving his shirt",
        "Malinga's bowling action", "Losing the ball in the neighbour's house",
        "Batsman arguing with the umpire", "Groundsman pulling the covers",
        "Fan running onto the pitch", "IPL auction", "Kohli's celebration",
        "Out for a duck", "Fielder losing the ball in the sun",
        "Breaking a window with a six", "Kid taking his bat and going home",
        "Batsman hit where it hurts", "Juggling a catch on the boundary",
      ],
    },
  },
  {
    id: "jobs",
    label: "Jobs & people you meet",
    tone: "purple",
    words: {
      easy: [
        "Doctor", "Dentist", "Barber", "Chef", "Traffic police", "Teacher",
        "Photographer", "Magician", "Painter", "Soldier", "Pilot", "DJ",
        "Farmer", "Thief", "Tailor", "Boxer", "Ballet dancer", "Mechanic",
        "Waiter", "Astronaut", "Window cleaner", "Sumo wrestler",
      ],
      medium: [
        "Gym trainer", "Delivery boy", "News reporter",
        "Security guard asleep on duty", "Politician giving a speech",
        "Snake charmer", "Bus driver", "Tour guide", "Orchestra conductor",
        "Fashion model", "Lifeguard", "Tightrope walker", "Yoga teacher",
        "Carpenter", "Surgeon", "Street dancer", "Air hostess", "Puppeteer",
        "Weather presenter", "Plumber", "Ventriloquist", "Potter", "Cobbler",
        "Pickpocket", "Football referee", "Firefighter",
      ],
      hard: [
        "Stand-up comedian", "Auctioneer", "Detective", "Palm reader",
        "Food vlogger", "Call centre agent", "Movie director",
        "Influencer filming a reel", "Sculptor", "Bomb disposal expert", "Spy",
        "Mime artist", "Driving instructor", "Beekeeper", "Sword swallower",
        "Knife thrower", "Hypnotist", "Nightclub bouncer",
        "Ground crew guiding a plane",
      ],
    },
  },
  {
    id: "situations",
    label: "Funny situations",
    tone: "pink",
    words: {
      easy: [
        "Seeing a cockroach", "Slipping on a banana peel", "Stepping on Lego",
        "Brain freeze", "Stubbing your toe", "Eating something too spicy",
        "Getting an electric shock", "Seeing a ghost",
        "Phone falling in the toilet", "Bird poops on you",
        "Winning the lottery", "Desperately needing the toilet",
        "Walking into a glass door", "Burning your tongue", "Missing the bus",
        "Caught in the rain",
      ],
      medium: [
        "Falling asleep in class", "Forgetting someone's name",
        "Karaoke gone wrong", "Zoom call on mute", "First day at the gym",
        "Waking up late for work", "Pushing a pull door",
        "Texting the wrong person", "Waving back at a stranger",
        "Trapped in a lift", "Finding a hair in your food", "Wedgie in public",
        "Spilling chai on your boss", "Sunburn at the beach",
        "Getting caught dancing alone", "Hiccups in a meeting",
        "Chased by a street dog", "Fly in the car", "Stuck in a jumper",
        "Shoes two sizes too small", "Seeing your ex at a party",
        "Zip open in public", "Sitting on wet paint", "Dropping your ice cream",
        "Locked out in a towel", "Gum stuck on your shoe",
      ],
      hard: [
        "Giggling at a funeral", "Phone at one per cent",
        "Pretending to know the lyrics", "Liking an old photo by accident",
        "Trying to look busy at work", "Leaving a party without saying bye",
        "Trying to unlock the wrong car", "Pretending to like a gift",
        "Everyone singing you happy birthday",
        "Sitting next to a loud chewer", "Realising you're on camera",
        "Finding no wallet when the bill comes",
        "Someone reading over your shoulder", "No toilet paper left",
        "Holding in a fart on a date", "Stranger asleep on your shoulder",
        "Trying to eat quietly in a cinema", "Chasing your hat in the wind",
        "Pretending you didn't trip",
      ],
    },
  },
  {
    id: "things",
    label: "Things & places",
    tone: "yellow",
    words: {
      easy: [
        "Umbrella", "Scissors", "Washing machine", "Aeroplane", "Helicopter",
        "Clock", "Candle", "Hammer", "Toilet", "Drum", "Swing", "Telescope",
        "Rocket", "Guitar", "Ceiling fan", "Balloon", "Bow and arrow", "Robot",
        "Toothbrush", "Teapot",
      ],
      medium: [
        "Popcorn machine", "Roller coaster", "Escalator", "Vending machine",
        "Trampoline", "Merry-go-round", "Vacuum cleaner", "Typewriter",
        "Hammock", "Chainsaw", "Parachute", "Lighthouse", "Haunted house",
        "Swimming pool", "Car wash", "Mixer grinder",
        "Alarm clock", "Treadmill", "Taj Mahal", "Jack-in-the-box",
        "Revolving door", "See-saw", "Hula hoop", "Traffic light",
      ],
      hard: [
        "Volcano", "Windmill", "Quicksand", "Time machine",
        "Remote control car", "Bouncy castle", "Metal detector",
        "Invisible wall", "Leaning Tower of Pisa", "Automatic door",
        "Photo booth", "Earthquake", "Tug of war", "Domino effect",
        "Snow globe", "Scarecrow", "Punching bag", "Claw machine",
        "Bubble wrap",
      ],
    },
  },
];

/** Added after people already had saved settings. */
const NEW_CATEGORIES = ["jobs", "situations", "things"];

/**
 * Turns the newer categories on in settings saved before they existed, but
 * only for someone who had everything on. A hand-picked set stays as it was.
 */
export function withNewCategories(saved: string[]) {
  const older = charadesCategories.map((c) => c.id).filter((id) => !NEW_CATEGORIES.includes(id));
  if (!older.every((id) => saved.includes(id))) return saved;
  return [...new Set([...saved, ...NEW_CATEGORIES])];
}

export const normalize = (word: string) => word.trim().toLowerCase();

export function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export interface PoolOptions {
  categories: string[];
  difficulty: LevelSetting;
  customWords: string[];
}

/** Every card matching the settings, de-duplicated across categories. */
export function buildPool({ categories, difficulty, customWords }: PoolOptions) {
  const seen = new Set<string>();
  const pool: CharadesCard[] = [];
  const add = (card: CharadesCard) => {
    const key = normalize(card.word);
    if (seen.has(key)) return;
    seen.add(key);
    pool.push(card);
  };

  const levels: Level[] = difficulty === "mix" ? ["easy", "medium", "hard"] : [difficulty];
  for (const category of charadesCategories) {
    if (!categories.includes(category.id)) continue;
    for (const level of levels) {
      for (const word of category.words[level]) {
        add({ word, categoryId: category.id, level });
      }
    }
  }
  if (categories.includes(CUSTOM_ID)) {
    for (const word of customWords) {
      add({ word, categoryId: CUSTOM_ID, level: "custom" });
    }
  }
  return pool;
}

export function categoryMeta(id: string) {
  if (id === CUSTOM_ID) return { label: "Your words", tone: "white" as Tone };
  if (id === "written") return { label: "Written in", tone: "white" as Tone };
  const category = charadesCategories.find((c) => c.id === id);
  return { label: category?.label ?? id, tone: (category?.tone ?? "white") as Tone };
}
