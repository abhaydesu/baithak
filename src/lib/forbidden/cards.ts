import type { Tone } from "@/lib/games";

/**
 * Forbidden Words cards: a word to describe, and the five words you can't
 * say while describing it. The banned words are the obvious clues, so the
 * describer has to get creative. Kept mainstream and close to home, so most
 * of a room knows every card.
 */

export interface ForbiddenCategory {
  id: string;
  label: string;
  tone: Tone;
  /** [word, ...five banned words] */
  cards: Array<[string, ...string[]]>;
}

export interface ForbiddenCard {
  word: string;
  banned: string[];
  categoryId: string;
}

export const forbiddenCategories: ForbiddenCategory[] = [
  {
    id: "everyday",
    label: "Everyday stuff",
    tone: "blue",
    cards: [
      ["Umbrella", "Rain", "Wet", "Open", "Monsoon", "Cover"],
      ["Toothbrush", "Teeth", "Paste", "Morning", "Brush", "Clean"],
      ["Alarm clock", "Wake", "Morning", "Ring", "Snooze", "Time"],
      ["Pressure cooker", "Whistle", "Dal", "Kitchen", "Steam", "Cook"],
      ["Ceiling fan", "Air", "Hot", "Spin", "Summer", "AC"],
      ["Remote control", "TV", "Channel", "Button", "Change", "Sofa"],
      ["Mirror", "Reflection", "Glass", "Look", "Face", "Bathroom"],
      ["Pillow", "Sleep", "Bed", "Head", "Soft", "Cover"],
      ["Mosquito", "Bite", "Net", "Dengue", "Buzz", "Insect"],
      ["Traffic jam", "Car", "Road", "Stuck", "Horn", "Late"],
      ["Power cut", "Electricity", "Light", "Inverter", "Dark", "Fan"],
      ["Homework", "School", "Teacher", "Study", "Notebook", "Submit"],
      ["Exam", "Test", "Marks", "Study", "Paper", "Pass"],
      ["Doorbell", "Ring", "Door", "Guest", "Button", "Ding dong"],
      ["Washing machine", "Clothes", "Wash", "Spin", "Detergent", "Laundry"],
      ["Fridge", "Cold", "Ice", "Food", "Kitchen", "Freezer"],
      ["Ladder", "Climb", "Steps", "Up", "High", "Roof"],
      ["Wallet", "Money", "Pocket", "Cash", "Cards", "Purse"],
      ["Sunglasses", "Eyes", "Sun", "Shades", "Dark", "Goggles"],
      ["Birthday cake", "Candles", "Cut", "Wish", "Sweet", "Party"],
      ["Neighbour", "Next door", "House", "Aunty", "Gossip", "Building"],
      ["Auto rickshaw", "Three", "Wheels", "Meter", "Driver", "Ride"],
      ["Diet", "Food", "Weight", "Eat", "Gym", "Healthy"],
      ["Gym", "Exercise", "Weights", "Workout", "Muscles", "Fit"],
      ["Snoring", "Sleep", "Noise", "Night", "Nose", "Loud"],
      ["Hiccups", "Water", "Throat", "Stop", "Scare", "Sound"],
      ["Rain", "Water", "Monsoon", "Clouds", "Umbrella", "Wet"],
    ],
  },
  {
    id: "food",
    label: "Desi food",
    tone: "orange",
    cards: [
      ["Samosa", "Triangle", "Potato", "Fried", "Chutney", "Snack"],
      ["Biryani", "Rice", "Chicken", "Hyderabad", "Spicy", "Dum"],
      ["Pani puri", "Golgappa", "Water", "Crispy", "Street", "Round"],
      ["Chai", "Tea", "Milk", "Cup", "Morning", "Sugar"],
      ["Dosa", "South", "Crispy", "Sambar", "Chutney", "Idli"],
      ["Butter chicken", "Punjabi", "Gravy", "Naan", "Makhani", "Curry"],
      ["Paneer", "Cheese", "Tikka", "Cottage", "White", "Vegetarian"],
      ["Maggi", "Noodles", "Two minutes", "Instant", "Hostel", "Masala"],
      ["Gulab jamun", "Sweet", "Syrup", "Round", "Brown", "Dessert"],
      ["Jalebi", "Orange", "Spiral", "Sweet", "Syrup", "Fried"],
      ["Vada pav", "Mumbai", "Bun", "Potato", "Burger", "Street"],
      ["Lassi", "Curd", "Punjab", "Sweet", "Glass", "Drink"],
      ["Rajma chawal", "Beans", "Rice", "Red", "Punjabi", "Sunday"],
      ["Pakora", "Fried", "Rain", "Besan", "Onion", "Bhajiya"],
      ["Idli", "South", "Steamed", "White", "Sambar", "Rice"],
      ["Chole bhature", "Chickpeas", "Puffed", "Fried", "Delhi", "Punjabi"],
      ["Mango", "Fruit", "Yellow", "Summer", "King", "Alphonso"],
      ["Kulfi", "Ice cream", "Stick", "Cold", "Milk", "Matka"],
      ["Pav bhaji", "Mumbai", "Bun", "Butter", "Vegetables", "Mashed"],
      ["Khichdi", "Rice", "Dal", "Sick", "Simple", "Comfort"],
      ["Pickle", "Achaar", "Mango", "Oil", "Jar", "Spicy"],
      ["Roti", "Chapati", "Wheat", "Flat", "Bread", "Tawa"],
      ["Momos", "Dumplings", "Steamed", "Nepal", "Chutney", "Street"],
      ["Rasgulla", "Bengal", "Sweet", "Spongy", "White", "Syrup"],
      ["Poha", "Breakfast", "Flattened", "Rice", "Indore", "Yellow"],
      ["Ghee", "Butter", "Clarified", "Fat", "Pure", "Roti"],
      ["Popcorn", "Movie", "Corn", "Butter", "Theatre", "Pop"],
    ],
  },
  {
    id: "filmy",
    label: "Bollywood & TV",
    tone: "red",
    cards: [
      ["Shah Rukh Khan", "SRK", "King", "Romance", "Badshah", "Mannat"],
      ["Amitabh Bachchan", "Big B", "KBC", "Shahenshah", "Abhishek", "Tall"],
      ["Sholay", "Gabbar", "Jai", "Veeru", "Basanti", "Thakur"],
      ["Salman Khan", "Bhai", "Bigg Boss", "Tiger", "Being Human", "Dabangg"],
      ["Bigg Boss", "House", "Salman", "Reality", "Eviction", "Contestants"],
      ["Kaun Banega Crorepati", "Quiz", "Amitabh", "Crore", "Lifeline", "Hot seat"],
      ["Interval", "Break", "Movie", "Popcorn", "Half", "Theatre"],
      ["Villain", "Bad guy", "Hero", "Evil", "Gabbar", "Fight"],
      ["Mogambo", "Khush", "Villain", "Mr India", "Amrish Puri", "Hua"],
      ["3 Idiots", "Aamir", "Rancho", "Chatur", "Engineering", "All is well"],
      ["DDLJ", "Raj", "Simran", "Train", "Shah Rukh", "Mustard"],
      ["Saas-bahu serial", "TV", "Mother-in-law", "Drama", "Ekta Kapoor", "Daily soap"],
      ["Rajinikanth", "Thalaiva", "Sunglasses", "South", "Superstar", "Style"],
      ["Baahubali", "Prabhas", "Kattappa", "Why", "Kill", "Rajamouli"],
      ["Netflix", "Streaming", "Show", "Subscription", "Binge", "Watch"],
      ["Kapil Sharma", "Comedy", "Show", "Kapil", "Bua", "Laugh"],
      ["Remake", "Original", "Copy", "Again", "Movie", "South"],
      ["Arijit Singh", "Singer", "Sad", "Songs", "Tum Hi Ho", "Playlist"],
      ["Filmfare", "Award", "Trophy", "Black lady", "Best actor", "Ceremony"],
      ["Shaktimaan", "Superhero", "Mukesh Khanna", "Sorry", "Doordarshan", "Gangadhar"],
      ["Doordarshan", "DD", "TV", "Channel", "Old", "Government"],
      ["Deepika Padukone", "Ranveer", "Actress", "Padmaavat", "Om Shanti Om", "Tall"],
      ["Pushpa", "Allu Arjun", "Jhukega", "Flower", "Sandalwood", "South"],
      ["Item song", "Dance", "Actress", "Number", "Movie", "Song"],
      ["Overacting", "Acting", "Too much", "Drama", "Expressions", "Ham"],
      ["Antakshari", "Songs", "Letter", "Sing", "Last", "Game"],
    ],
  },
  {
    id: "sport",
    label: "Cricket & sport",
    tone: "green",
    cards: [
      ["Sachin Tendulkar", "God", "Master Blaster", "Hundred", "Mumbai", "Cricket"],
      ["MS Dhoni", "Thala", "Captain", "Helicopter", "Chennai", "Ranchi"],
      ["Virat Kohli", "King", "Anushka", "Captain", "Aggressive", "RCB"],
      ["IPL", "Cricket", "Teams", "T20", "Auction", "League"],
      ["Sixer", "Six", "Boundary", "Rope", "Hit", "Ball"],
      ["Umpire", "Finger", "Out", "Decision", "Cricket", "Referee"],
      ["Gully cricket", "Street", "Tennis ball", "One tip", "Wicket", "Bat"],
      ["Wicket", "Stumps", "Bails", "Out", "Bowled", "Three"],
      ["Duck", "Zero", "Out", "First ball", "Quack", "Score"],
      ["World Cup", "Trophy", "Final", "Countries", "2011", "Win"],
      ["Kabaddi", "Touch", "Breath", "Raid", "Mat", "Team"],
      ["Chess", "King", "Queen", "Checkmate", "Board", "Anand"],
      ["Olympics", "Gold", "Medal", "Rings", "Four years", "Games"],
      ["Neeraj Chopra", "Javelin", "Gold", "Tokyo", "Throw", "Olympics"],
      ["Badminton", "Shuttle", "Racket", "Net", "Sindhu", "Saina"],
      ["Football", "Messi", "Ronaldo", "Goal", "Kick", "FIFA"],
      ["Carrom", "Board", "Striker", "Queen", "Pocket", "Powder"],
      ["Ludo", "Dice", "Six", "Board", "Home", "Colours"],
      ["Marathon", "Run", "Long", "Kilometres", "Race", "Finish"],
      ["Penalty", "Football", "Kick", "Goal", "Foul", "Keeper"],
      ["Yorker", "Bowler", "Toes", "Bumrah", "Fast", "Full"],
      ["Hat-trick", "Three", "Wickets", "In a row", "Bowler", "Goals"],
      ["Commentator", "Commentary", "Mic", "Voice", "Match", "Shastri"],
      ["Cheerleader", "IPL", "Dance", "Pom-poms", "Cheer", "Team"],
      ["Selfie with a cricketer", "Photo", "Phone", "Fan", "Player", "Selfie"],
    ],
  },
  {
    id: "places",
    label: "Places & travel",
    tone: "purple",
    cards: [
      ["Goa", "Beach", "Party", "Baga", "Holiday", "Feni"],
      ["Taj Mahal", "Agra", "Shah Jahan", "Wonder", "Marble", "Love"],
      ["Mumbai", "Bombay", "City", "Local train", "Bollywood", "Marine Drive"],
      ["Delhi", "Capital", "Dilli", "India Gate", "North", "Chandni Chowk"],
      ["Himalayas", "Mountain", "Everest", "Snow", "Range", "North"],
      ["Kerala", "God's own country", "Backwaters", "Coconut", "South", "Houseboat"],
      ["Airport", "Plane", "Flight", "Terminal", "Check-in", "Security"],
      ["Railway station", "Train", "Platform", "Ticket", "Coolie", "Chai"],
      ["Hill station", "Mountains", "Cold", "Shimla", "Manali", "Holiday"],
      ["Paris", "Eiffel", "France", "Love", "City", "Tower"],
      ["Dubai", "Burj Khalifa", "Desert", "Gold", "UAE", "Shopping"],
      ["Desert", "Sand", "Camel", "Hot", "Rajasthan", "Dry"],
      ["Mall", "Shopping", "Escalator", "Food court", "Brands", "Cinema"],
      ["Temple", "God", "Prayer", "Mandir", "Bell", "Prasad"],
      ["Hospital", "Doctor", "Nurse", "Sick", "Patient", "Ward"],
      ["Passport", "Travel", "Visa", "Abroad", "Photo", "Stamp"],
      ["Zoo", "Animals", "Cages", "Lion", "Visit", "Tiger"],
      ["Beach", "Sand", "Sea", "Waves", "Sun", "Goa"],
      ["Jaipur", "Pink City", "Rajasthan", "Palace", "Hawa Mahal", "Fort"],
      ["Varanasi", "Banaras", "Ganga", "Ghats", "Kashi", "Holy"],
      ["Kashmir", "Snow", "Paradise", "Srinagar", "Dal Lake", "Valley"],
      ["Ladakh", "Bike", "Leh", "Mountains", "Pangong", "Road trip"],
      ["Hotel", "Room", "Stay", "Check in", "Holiday", "Reception"],
      ["Sleeper class", "Train", "Berth", "Ticket", "Cheap", "AC"],
      ["Road trip", "Car", "Drive", "Friends", "Highway", "Dhaba"],
    ],
  },
  {
    id: "festivals",
    label: "Shaadi & tyohaar",
    tone: "pink",
    cards: [
      ["Diwali", "Lights", "Diyas", "Crackers", "Lakshmi", "Festival"],
      ["Holi", "Colours", "Gulaal", "Water", "Bhang", "Spring"],
      ["Mehendi", "Henna", "Hands", "Bride", "Design", "Dark"],
      ["Sangeet", "Dance", "Wedding", "Songs", "Night", "Family"],
      ["Baraat", "Groom", "Horse", "Dance", "Procession", "Band"],
      ["Rakhi", "Brother", "Sister", "Thread", "Wrist", "Gift"],
      ["Navratri", "Garba", "Nine", "Nights", "Dandiya", "Durga"],
      ["Eid", "Ramzan", "Moon", "Sewaiyan", "Mubarak", "Festival"],
      ["Christmas", "Santa", "Tree", "December", "Gifts", "Jesus"],
      ["Ganesh Chaturthi", "Ganpati", "Bappa", "Mumbai", "Idol", "Modak"],
      ["Pheras", "Seven", "Fire", "Wedding", "Rounds", "Vows"],
      ["Rishta aunty", "Marriage", "Proposal", "Match", "Aunty", "Biodata"],
      ["Shagun", "Envelope", "Money", "Gift", "101", "Wedding"],
      ["Lehenga", "Bride", "Skirt", "Wedding", "Outfit", "Heavy"],
      ["Karva Chauth", "Fast", "Moon", "Husband", "Sieve", "Wives"],
      ["Crackers", "Diwali", "Burst", "Noise", "Pataka", "Fireworks"],
      ["Rangoli", "Colours", "Floor", "Design", "Diwali", "Door"],
      ["Lohri", "Bonfire", "Punjab", "January", "Peanuts", "Dance"],
      ["Pongal", "Tamil", "Harvest", "Rice", "January", "South"],
      ["Onam", "Kerala", "Pookalam", "Sadya", "Harvest", "Mahabali"],
      ["Durga Puja", "Bengal", "Pandal", "Goddess", "Kolkata", "Navratri"],
      ["New Year", "December", "Midnight", "January", "Resolution", "Party"],
      ["Wedding buffet", "Food", "Plate", "Queue", "Shaadi", "Paneer"],
      ["Gift wrapping", "Paper", "Present", "Box", "Ribbon", "Tape"],
      ["Dulha", "Groom", "Wedding", "Sehra", "Horse", "Bride"],
    ],
  },
  {
    id: "internet",
    label: "Phones & internet",
    tone: "yellow",
    cards: [
      ["WhatsApp", "Message", "Chat", "Group", "Green", "Blue ticks"],
      ["Instagram", "Photos", "Reels", "Stories", "Followers", "Insta"],
      ["YouTube", "Video", "Subscribe", "Channel", "Watch", "Like"],
      ["Google", "Search", "Internet", "Engine", "Browse", "Ask"],
      ["Wi-Fi", "Internet", "Password", "Router", "Signal", "Network"],
      ["Charger", "Phone", "Battery", "Cable", "Plug", "Charge"],
      ["Password", "Secret", "Login", "Account", "Type", "Lock"],
      ["Meme", "Funny", "Picture", "Internet", "Joke", "Share"],
      ["Emoji", "Smiley", "Face", "Text", "Yellow", "Heart"],
      ["Influencer", "Instagram", "Followers", "Brand", "Famous", "Reels"],
      ["Online shopping", "Amazon", "Flipkart", "Order", "Delivery", "Cart"],
      ["UPI", "Payment", "PhonePe", "GPay", "Scan", "QR"],
      ["Video call", "Video", "Meeting", "Mute", "Online", "Zoom"],
      ["Screenshot", "Screen", "Capture", "Photo", "Phone", "Save"],
      ["Family group chat", "WhatsApp", "Family", "Messages", "Good morning", "Group"],
      ["Hashtag", "Twitter", "Tag", "Symbol", "Trending", "Hash"],
      ["Podcast", "Listen", "Episode", "Audio", "Talk", "Spotify"],
      ["Low battery", "Charge", "Percent", "Phone", "Dying", "Power"],
      ["Food delivery", "Swiggy", "Zomato", "Order", "App", "Rider"],
      ["Video game", "Games", "PlayStation", "Play", "Controller", "Level"],
      ["Smartwatch", "Watch", "Wrist", "Steps", "Apple", "Time"],
      ["Blue tick", "WhatsApp", "Read", "Seen", "Message", "Ignored"],
      ["AI chatbot", "ChatGPT", "Robot", "Artificial", "Ask", "Answers"],
      ["Selfie", "Photo", "Phone", "Camera", "Pose", "Front"],
      ["Live stream", "Live", "Online", "Watch", "Video", "Chat"],
    ],
  },
];

export const normalize = (word: string) => word.trim().toLowerCase();

export function shuffle<T>(items: T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Every card in the chosen categories, de-duplicated by word. */
export function buildPool(categories: string[]): ForbiddenCard[] {
  const seen = new Set<string>();
  const pool: ForbiddenCard[] = [];
  for (const category of forbiddenCategories) {
    if (!categories.includes(category.id)) continue;
    for (const [word, ...banned] of category.cards) {
      const key = normalize(word);
      if (seen.has(key)) continue;
      seen.add(key);
      pool.push({ word, banned, categoryId: category.id });
    }
  }
  return pool;
}

export function categoryMeta(id: string) {
  return forbiddenCategories.find((c) => c.id === id) ?? null;
}
