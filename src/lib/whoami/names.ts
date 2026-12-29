import { promptCount, type PromptBank, type PromptPack } from "@/lib/prompts";

/**
 * Who's on your forehead. Everyone in the room has to be able to describe
 * them in ten seconds without saying the name, so only people and characters
 * nearly everybody knows. No gods and no serving politicians: neither ends
 * well at a party.
 */
const packs: PromptPack[] = [
  {
    id: "bollywood",
    label: "Bollywood stars",
    tone: "orange",
    prompts: [
      "Shah Rukh Khan", "Salman Khan", "Aamir Khan", "Amitabh Bachchan", "Rajinikanth",
      "Akshay Kumar", "Hrithik Roshan", "Ranveer Singh", "Ranbir Kapoor", "Deepika Padukone",
      "Alia Bhatt", "Priyanka Chopra", "Aishwarya Rai", "Katrina Kaif", "Kareena Kapoor",
      "Madhuri Dixit", "Sridevi", "Kajol", "Govinda", "Dharmendra",
      "Anil Kapoor", "Johnny Lever", "Rajpal Yadav", "Karan Johar", "Sunny Deol",
      "Prabhas", "Allu Arjun", "Vicky Kaushal", "Kangana Ranaut", "Tiger Shroff",
      "Arijit Singh", "Lata Mangeshkar", "Kapil Sharma", "A. R. Rahman", "Diljit Dosanjh",
      "Farah Khan", "Rekha", "Mithun Chakraborty", "Jackie Shroff", "Orry",
    ],
  },
  {
    id: "sport",
    label: "Cricket & sport",
    tone: "blue",
    prompts: [
      "Sachin Tendulkar", "Virat Kohli", "M. S. Dhoni", "Rohit Sharma", "Kapil Dev",
      "Rahul Dravid", "Sourav Ganguly", "Yuvraj Singh", "Virender Sehwag", "Jasprit Bumrah",
      "Hardik Pandya", "Rishabh Pant", "Smriti Mandhana", "Harmanpreet Kaur", "Sunil Gavaskar",
      "Shoaib Akhtar", "Chris Gayle", "Lasith Malinga", "Shane Warne", "Navjot Singh Sidhu",
      "Neeraj Chopra", "P. V. Sindhu", "Sania Mirza", "Mary Kom", "Milkha Singh",
      "Cristiano Ronaldo", "Lionel Messi", "Neymar", "David Beckham", "Usain Bolt",
      "Roger Federer", "Serena Williams", "Muhammad Ali", "Mike Tyson", "Michael Jordan",
      "The Undertaker", "John Cena", "The Great Khali", "Lewis Hamilton", "Viswanathan Anand",
    ],
  },
  {
    id: "world",
    label: "World famous",
    tone: "purple",
    prompts: [
      "Michael Jackson", "Taylor Swift", "Beyoncé", "Justin Bieber", "Rihanna",
      "Elvis Presley", "Freddie Mercury", "Ed Sheeran", "Lady Gaga", "Shakira",
      "Leonardo DiCaprio", "Tom Cruise", "Brad Pitt", "Angelina Jolie", "Dwayne Johnson",
      "Will Smith", "Charlie Chaplin", "Marilyn Monroe", "Jackie Chan", "Arnold Schwarzenegger",
      "Oprah Winfrey", "Kim Kardashian", "Elon Musk", "Mark Zuckerberg", "Steve Jobs",
      "Bill Gates", "Jeff Bezos", "Mukesh Ambani", "Gordon Ramsay", "MrBeast",
      "Queen Elizabeth", "Princess Diana", "Greta Thunberg", "Malala Yousafzai", "Stephen Hawking",
      "Bear Grylls", "David Attenborough", "J. K. Rowling", "Walt Disney", "Mr. Bean",
    ],
  },
  {
    id: "history",
    label: "History books",
    tone: "yellow",
    prompts: [
      "Mahatma Gandhi", "Bhagat Singh", "Subhas Chandra Bose", "Rani Lakshmibai", "Akbar",
      "Birbal", "Shah Jahan", "Ashoka", "Chhatrapati Shivaji", "Rabindranath Tagore",
      "A. P. J. Abdul Kalam", "Mother Teresa", "C. V. Raman", "Aryabhata", "Kalpana Chawla",
      "Tenali Raman", "B. R. Ambedkar", "Tipu Sultan", "Chanakya", "Kabir",
      "Albert Einstein", "Isaac Newton", "Thomas Edison", "Galileo", "Charles Darwin",
      "Leonardo da Vinci", "Vincent van Gogh", "Pablo Picasso", "William Shakespeare", "Mozart",
      "Cleopatra", "Julius Caesar", "Napoleon", "Alexander the Great", "Genghis Khan",
      "Christopher Columbus", "Abraham Lincoln", "Nelson Mandela", "Martin Luther King Jr.", "Neil Armstrong",
    ],
  },
  {
    id: "screen",
    label: "Film & TV characters",
    tone: "pink",
    prompts: [
      "Gabbar Singh", "Mogambo", "Munna Bhai", "Circuit", "Baburao",
      "Chulbul Pandey", "Geet from Jab We Met", "Phunsukh Wangdu", "Chatur Ramalingam", "Virus from 3 Idiots",
      "Crime Master Gogo", "Bahubali", "Kattappa", "Pushpa Raj", "Chitti the Robot",
      "Jethalal", "Daya Ben", "ACP Pradyuman", "Daya from CID", "Shaktimaan",
      "Harry Potter", "Voldemort", "Dumbledore", "James Bond", "Sherlock Holmes",
      "Dracula", "Joker", "Batman", "Spider-Man", "Iron Man",
      "Thor", "The Hulk", "Superman", "Wonder Woman", "Darth Vader",
      "Yoda", "Jack Sparrow", "Gollum", "Joey from Friends", "Sheldon Cooper",
      "Walter White", "The Professor from Money Heist", "Barbie", "Rocky Balboa", "Rose from Titanic",
    ],
  },
  {
    id: "cartoons",
    label: "Cartoons",
    tone: "green",
    prompts: [
      "Doraemon", "Nobita", "Gian", "Shinchan", "Chhota Bheem",
      "Motu", "Patlu", "Oggy", "Tom", "Jerry",
      "Mickey Mouse", "Donald Duck", "Goofy", "Scooby-Doo", "Shaggy",
      "Pikachu", "Ash Ketchum", "Ben 10", "SpongeBob SquarePants", "Patrick Star",
      "Bugs Bunny", "Popeye", "Garfield", "Snoopy", "Peppa Pig",
      "Dora the Explorer", "Mr. Incredible", "Shrek", "Donkey from Shrek", "Simba",
      "Elsa", "Olaf", "Woody", "Buzz Lightyear", "A Minion",
      "Winnie the Pooh", "Mowgli", "Cinderella", "Pinocchio", "Aladdin's genie",
      "Homer Simpson", "Goku", "Naruto", "Perman", "Suppandi",
    ],
  },
  {
    id: "types",
    label: "People you've met",
    tone: "red",
    prompts: [
      "An auto driver", "A wedding photographer", "A strict maths teacher", "A gossiping aunty", "A gym bro",
      "The class topper", "A backbencher", "A nosy neighbour", "A yoga teacher", "A travel vlogger",
      "A football referee", "A cricket commentator", "A news anchor", "A stand-up comedian", "A DJ at a sangeet",
      "A pandit in a hurry", "A traffic policeman", "A pani puri seller", "A dentist", "A flight attendant",
      "A magician", "A lifeguard", "A food delivery rider", "A tattoo artist", "A security guard",
      "An IT support guy", "A startup founder", "A new mother", "A groom at his wedding", "A child at a toy shop",
      "A tour guide", "A barber who talks", "A lost tourist", "A film villain", "A babysitter",
    ],
  },
];

/** Names stay as typed, apart from stray spaces and a full stop at the end. */
const clean = (line: string) => line.trim().replace(/\s+/g, " ").slice(0, 50);

export const nameBank: PromptBank = { packs, clean };
export const nameCount = promptCount(nameBank);
