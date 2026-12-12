import type { Tone } from "@/lib/games";

/**
 * Spymaster words: short, everyday nouns, many with more than one meaning
 * (Bat, Bank, Ring), which is what makes linking them with one clue work.
 * Kept short so five fit across a phone.
 */

export interface SpyPack {
  id: string;
  label: string;
  tone: Tone;
  words: string[];
}

export const spyPacks: SpyPack[] = [
  {
    id: "everyday",
    label: "Everyday",
    tone: "blue",
    words: [
      "Apple", "Bank", "Bat", "Bear", "Bed", "Bell", "Belt", "Bike", "Bird", "Board",
      "Boat", "Bomb", "Book", "Boot", "Bottle", "Bow", "Box", "Bridge", "Brush", "Bug",
      "Button", "Cake", "Candle", "Cap", "Car", "Card", "Cat", "Chair", "Cheese", "Chest",
      "Circle", "Clock", "Cloud", "Coat", "Code", "Coin", "Comb", "Cook", "Cow", "Crane",
      "Crown", "Cup", "Dance", "Date", "Deck", "Diamond", "Dice", "Doctor", "Dog", "Door",
      "Dragon", "Dream", "Drum", "Duck", "Egg", "Engine", "Eye", "Face", "Fair", "Fan",
      "Fire", "Fish", "Flag", "Flute", "Fly", "Foot", "Fork", "Fox", "Frog", "Ghost",
      "Gift", "Glass", "Glove", "Gold", "Grass", "Hammer", "Hand", "Hat", "Head", "Heart",
      "Honey", "Hook", "Horn", "Horse", "Ice", "Iron", "Jam", "Jet", "Joker", "Key",
      "Kick", "King", "Kite", "Knife", "Knight", "Ladder", "Lamp", "Leaf", "Lemon", "Letter",
      "Light", "Line", "Lion", "Lock", "Map", "Mask", "Match", "Milk", "Mint", "Mirror",
      "Moon", "Mouse", "Mouth", "Nail", "Net", "Night", "Note", "Nurse", "Nut", "Oil",
      "Orange", "Owl", "Paint", "Palm", "Pan", "Paper", "Park", "Party", "Pen", "Piano",
      "Pilot", "Pin", "Pipe", "Pirate", "Plane", "Plate", "Pocket", "Police", "Pool", "Post",
      "Queen", "Rain", "Ring", "River", "Robot", "Rock", "Rocket", "Roll", "Rose", "Ruler",
      "Salt", "Sand", "School", "Seal", "Shark", "Sheep", "Ship", "Shoe", "Shop", "Silk",
      "Sink", "Snake", "Snow", "Soap", "Sock", "Space", "Spider", "Spoon", "Spring", "Square",
      "Stamp", "Star", "Stick", "Stone", "Storm", "Straw", "Sugar", "Sun", "Swing", "Table",
      "Tail", "Teacher", "Tent", "Thread", "Tie", "Tiger", "Tooth", "Torch", "Tower", "Train",
      "Tree", "Truck", "Tube", "Wall", "Watch", "Water", "Wave", "Web", "Whale", "Wheel",
      "Whistle", "Window", "Wing", "Witch", "Wolf", "Worm",
    ],
  },
  {
    id: "desi",
    label: "Desi",
    tone: "orange",
    words: [
      "Chai", "Samosa", "Mango", "Cricket", "Bollywood", "Diwali", "Holi", "Rickshaw", "Saree", "Dosa",
      "Biryani", "Ladoo", "Masala", "Monsoon", "Kabaddi", "Chutney", "Golgappa", "Rangoli", "Mehendi", "Lassi",
      "Paneer", "Jugaad", "Dhaba", "Mandir", "Mela", "Kurta", "Bindi", "Diya", "Tabla", "Sitar",
      "Dhol", "Ganga", "Peacock", "Elephant", "Coconut", "Jalebi", "Achaar", "Ghee", "Roti", "Thali",
      "Tiffin", "Dabba", "Chappal", "Hostel", "Nani", "Uncle", "Aunty", "Shaadi", "Baraat", "Dulha",
      "Manja", "Carrom", "Ludo", "Raja", "Rani", "Chor", "Sipahi", "Kulfi", "Lungi", "Taj",
      "Goa", "Mumbai", "Delhi", "Kerala", "Himalaya", "Camel", "Rupee", "Cooker", "Scooter", "Metro",
      "Tandoor", "Naan", "Idli", "Vada", "Halwa", "Kheer", "Pandal", "Auto", "Gully", "Paan",
    ],
  },
];

export const BOARD_SIZE = 25;

export function wordPool(packs: string[]) {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const pack of spyPacks) {
    if (!packs.includes(pack.id)) continue;
    for (const word of pack.words) {
      const key = word.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      out.push(word);
    }
  }
  return out;
}
