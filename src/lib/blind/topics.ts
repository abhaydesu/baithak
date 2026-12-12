import type { Tone } from "@/lib/games";

/**
 * Blind Ranking topics: ten things to rank, shown one at a time. Each is
 * placed straight into a slot without knowing what's coming next, and it
 * can't be moved after. Everything here should be something most of a room
 * has an opinion about.
 */

export interface BlindPack {
  id: string;
  label: string;
  tone: Tone;
}

export interface BlindTopic {
  id: string;
  pack: string;
  title: string;
  /** What slot 1 means. Slot 10 is the opposite. */
  best: string;
  worst: string;
  items: string[];
}

export const blindPacks: BlindPack[] = [
  { id: "desi", label: "Desi", tone: "orange" },
  { id: "everyday", label: "Everyday", tone: "blue" },
  { id: "pop", label: "Pop culture", tone: "pink" },
];

const BEST = "Best";
const WORST = "Worst";

export const blindTopics: BlindTopic[] = [
  // ---------------------------------------------------------------- desi
  {
    id: "street-food", pack: "desi", title: "Street foods", best: BEST, worst: WORST,
    items: ["Pani puri", "Vada pav", "Momos", "Pav bhaji", "Chole bhature", "Dosa", "Samosa", "Kathi roll", "Aloo tikki", "Bhel puri"],
  },
  {
    id: "sweets", pack: "desi", title: "Indian sweets", best: BEST, worst: WORST,
    items: ["Gulab jamun", "Jalebi", "Rasgulla", "Kaju katli", "Rasmalai", "Motichoor ladoo", "Gajar halwa", "Barfi", "Kulfi", "Mysore pak"],
  },
  {
    id: "festivals", pack: "desi", title: "Festivals", best: BEST, worst: WORST,
    items: ["Diwali", "Holi", "Eid", "Christmas", "Navratri", "Ganesh Chaturthi", "Raksha Bandhan", "Durga Puja", "Lohri", "Onam"],
  },
  {
    id: "biscuits", pack: "desi", title: "Biscuits with chai", best: BEST, worst: WORST,
    items: ["Parle-G", "Marie", "Good Day", "Bourbon", "Monaco", "Hide & Seek", "Oreo", "Krackjack", "Jim Jam", "Rusk"],
  },
  {
    id: "wedding", pack: "desi", title: "Parts of a desi wedding", best: BEST, worst: WORST,
    items: ["The food", "The DJ", "The baraat", "Mehendi", "Sangeet", "The pheras", "Relatives gossiping", "Giving gifts", "The photo session", "Uncles dancing"],
  },
  {
    id: "kids-tv", pack: "desi", title: "Childhood cartoons", best: BEST, worst: WORST,
    items: ["Shaktimaan", "Doraemon", "Shinchan", "Tom and Jerry", "Pokémon", "Chhota Bheem", "Oggy and the Cockroaches", "Power Rangers", "Mr. Bean", "Courage the Cowardly Dog"],
  },
  {
    id: "bollywood", pack: "desi", title: "Bollywood movies", best: BEST, worst: WORST,
    items: ["Sholay", "DDLJ", "3 Idiots", "Lagaan", "Dangal", "Zindagi Na Milegi Dobara", "Hera Pheri", "Kabhi Khushi Kabhie Gham", "Jab We Met", "Andaz Apna Apna"],
  },
  {
    id: "cricketers", pack: "desi", title: "Indian cricketers", best: BEST, worst: WORST,
    items: ["Sachin Tendulkar", "MS Dhoni", "Virat Kohli", "Rohit Sharma", "Kapil Dev", "Sourav Ganguly", "Rahul Dravid", "Jasprit Bumrah", "Yuvraj Singh", "Anil Kumble"],
  },
  {
    id: "holidays", pack: "desi", title: "Holiday spots in India", best: BEST, worst: WORST,
    items: ["Goa", "Kerala", "Ladakh", "Manali", "Jaipur", "Andaman", "Rishikesh", "Udaipur", "Darjeeling", "Coorg"],
  },
  {
    id: "namkeen", pack: "desi", title: "Packet snacks", best: BEST, worst: WORST,
    items: ["Kurkure", "Magic Masala chips", "Bhujia", "Uncle Chipps", "Mad Angles", "Moong dal", "Banana chips", "Chakli", "Khakhra", "Peanuts"],
  },
  {
    id: "breakfast", pack: "desi", title: "Breakfasts", best: BEST, worst: WORST,
    items: ["Poha", "Aloo paratha", "Idli", "Upma", "Dosa", "Bread omelette", "Puri bhaji", "Cornflakes", "Maggi", "Sandwich"],
  },
  {
    id: "srk", pack: "desi", title: "Shah Rukh Khan films", best: BEST, worst: WORST,
    items: ["Kuch Kuch Hota Hai", "Chak De India", "Om Shanti Om", "Swades", "Pathaan", "Jawan", "Main Hoon Na", "Devdas", "Kal Ho Naa Ho", "My Name Is Khan"],
  },
  {
    id: "monsoon", pack: "desi", title: "Things about the monsoon", best: BEST, worst: WORST,
    items: ["Pakoras", "Chai", "Puddles", "Traffic jams", "Power cuts", "Rainbows", "Paper boats", "Wet socks", "Bhutta", "Rain songs"],
  },
  {
    id: "relatives", pack: "desi", title: "Questions relatives ask", best: "Least annoying", worst: "Most annoying",
    items: ["“Shaadi kab karoge?”", "“Kitne marks aaye?”", "“Salary kitni hai?”", "“Kitne mote ho gaye!”", "“Sharma ji ka beta…”", "“Good news kab?”", "“Abroad kab ja rahe ho?”", "“Hamesha phone pe!”", "“Khana khaya?”", "“Pehchana mujhe?”"],
  },
  {
    id: "singers", pack: "desi", title: "Singers", best: BEST, worst: WORST,
    items: ["Arijit Singh", "Shreya Ghoshal", "Lata Mangeshkar", "Kishore Kumar", "A. R. Rahman", "Sonu Nigam", "Badshah", "Diljit Dosanjh", "Neha Kakkar", "Atif Aslam"],
  },

  // ------------------------------------------------------------ everyday
  {
    id: "superpowers", pack: "everyday", title: "Superpowers", best: BEST, worst: WORST,
    items: ["Flying", "Invisibility", "Teleporting", "Reading minds", "Time travel", "Super strength", "Talking to animals", "Never needing sleep", "Healing", "Speaking every language"],
  },
  {
    id: "pizza", pack: "everyday", title: "Pizza toppings", best: BEST, worst: WORST,
    items: ["Pepperoni", "Paneer tikka", "Mushroom", "Pineapple", "Extra cheese", "Olives", "Jalapeños", "Corn", "Onion", "Chicken tikka"],
  },
  {
    id: "fruits", pack: "everyday", title: "Fruits", best: BEST, worst: WORST,
    items: ["Mango", "Banana", "Apple", "Watermelon", "Grapes", "Strawberry", "Litchi", "Papaya", "Guava", "Pineapple"],
  },
  {
    id: "pets", pack: "everyday", title: "Pets", best: BEST, worst: WORST,
    items: ["Dog", "Cat", "Parrot", "Goldfish", "Rabbit", "Hamster", "Tortoise", "Snake", "Horse", "Cow"],
  },
  {
    id: "subjects", pack: "everyday", title: "School subjects", best: BEST, worst: WORST,
    items: ["Maths", "Science", "History", "Geography", "English", "Hindi", "PE", "Art", "Computers", "Sanskrit"],
  },
  {
    id: "chores", pack: "everyday", title: "Household chores", best: "Least bad", worst: "Worst",
    items: ["Washing dishes", "Laundry", "Sweeping", "Cooking", "Ironing", "Taking out the bins", "Grocery shopping", "Cleaning the bathroom", "Making the bed", "Dusting the fans"],
  },
  {
    id: "ice-cream", pack: "everyday", title: "Ice cream flavours", best: BEST, worst: WORST,
    items: ["Chocolate", "Vanilla", "Butterscotch", "Mango", "Strawberry", "Kesar pista", "Cookies and cream", "Mint choc chip", "Black currant", "Tutti frutti"],
  },
  {
    id: "travel", pack: "everyday", title: "Ways to travel", best: BEST, worst: WORST,
    items: ["Train", "Plane", "Car", "Bus", "Motorbike", "Auto rickshaw", "Metro", "Boat", "Bicycle", "Walking"],
  },
  {
    id: "drinks", pack: "everyday", title: "Drinks", best: BEST, worst: WORST,
    items: ["Chai", "Coffee", "Cola", "Lassi", "Nimbu pani", "Coconut water", "Mango shake", "Hot chocolate", "Jaljeera", "Iced tea"],
  },
  {
    id: "jobs", pack: "everyday", title: "Jobs", best: BEST, worst: WORST,
    items: ["Doctor", "Teacher", "Pilot", "Chef", "YouTuber", "Engineer", "Cricketer", "Actor", "Astronaut", "Lawyer"],
  },
  {
    id: "fast-food", pack: "everyday", title: "Fast food", best: BEST, worst: WORST,
    items: ["Burger", "Pizza", "Fries", "Fried chicken", "Tacos", "Sandwich", "Noodles", "Shawarma", "Hot dog", "Momos"],
  },
  {
    id: "animals", pack: "everyday", title: "Animals to have on your side in a fight", best: BEST, worst: WORST,
    items: ["Lion", "Elephant", "Gorilla", "Crocodile", "Bear", "Shark", "Eagle", "Cobra", "Hippo", "Honey badger"],
  },

  // ----------------------------------------------------------------- pop
  {
    id: "apps", pack: "pop", title: "Apps", best: BEST, worst: WORST,
    items: ["WhatsApp", "Instagram", "YouTube", "Snapchat", "X (Twitter)", "Facebook", "LinkedIn", "Reddit", "Pinterest", "Spotify"],
  },
  {
    id: "superheroes", pack: "pop", title: "Superheroes", best: BEST, worst: WORST,
    items: ["Spider-Man", "Iron Man", "Batman", "Superman", "Wonder Woman", "Hulk", "Thor", "Black Panther", "Captain America", "Krrish"],
  },
  {
    id: "footballers", pack: "pop", title: "Footballers", best: BEST, worst: WORST,
    items: ["Messi", "Ronaldo", "Neymar", "Mbappé", "Haaland", "Beckham", "Zidane", "Ronaldinho", "Sunil Chhetri", "Pelé"],
  },
  {
    id: "animated", pack: "pop", title: "Animated movies", best: BEST, worst: WORST,
    items: ["The Lion King", "Toy Story", "Frozen", "Shrek", "Finding Nemo", "Coco", "Up", "Kung Fu Panda", "Inside Out", "Spider-Verse"],
  },
  {
    id: "game-night", pack: "pop", title: "Games to play at home", best: BEST, worst: WORST,
    items: ["Ludo", "Carrom", "Chess", "Snakes and Ladders", "Monopoly", "Scrabble", "Uno", "Jenga", "Antakshari", "Dumb Charades"],
  },
];

export function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export const topicsIn = (packs: string[]) => blindTopics.filter((t) => packs.includes(t.pack));
