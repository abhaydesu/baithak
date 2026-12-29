import type { Tone } from "@/lib/games";
import type { PromptBank } from "@/lib/prompts";

/**
 * Movies told in emoji. The order of the emoji should tell the title or the
 * story, and a clue must never need the exact year or a plot detail nobody
 * remembers. Only use emoji from before 2021: older phones show an empty box
 * for anything newer. Hints are plain facts: who's in it, and when.
 */
export interface Movie {
  title: string;
  emoji: string;
  hint: string;
}

export interface MoviePack {
  id: string;
  label: string;
  tone: Tone;
  movies: Movie[];
}

const list = (...rows: [title: string, emoji: string, hint: string][]): Movie[] =>
  rows.map(([title, emoji, hint]) => ({ title, emoji, hint }));

export const moviePacks: MoviePack[] = [
  {
    id: "classics",
    label: "Bollywood classics",
    tone: "orange",
    movies: list(
      ["Sholay", "🔥👬🏍️🪙🤠", "Amitabh Bachchan and Dharmendra, 1975"],
      ["Dilwale Dulhania Le Jayenge", "❤️👰🚂🤝🌾", "Shah Rukh Khan and Kajol, 1995"],
      ["Mother India", "👩‍👦🇮🇳🌾", "Nargis, 1957"],
      ["Lagaan", "🌾💰🏏🇬🇧", "Aamir Khan, 2001"],
      ["Hera Pheri", "👨‍👨‍👦📞💰🤓", "Akshay Kumar, Suniel Shetty and Paresh Rawal, 2000"],
      ["Mr. India", "⌚👨💨🇮🇳", "Anil Kapoor and Sridevi, 1987"],
      ["Dil Chahta Hai", "❤️👬👨🚗🏖️", "Aamir Khan, Saif Ali Khan and Akshaye Khanna, 2001"],
      ["Kabhi Khushi Kabhie Gham", "😊😢👨‍👩‍👦‍👦🚁", "Shah Rukh Khan and Kajol, 2001"],
      ["Kuch Kuch Hota Hai", "🏀👫💌👧⛺", "Shah Rukh Khan, Kajol and Rani Mukerji, 1998"],
      ["Mughal-e-Azam", "👑🤴💃🧱", "Dilip Kumar and Madhubala, 1960"],
      ["Karan Arjun", "👬⚔️👵🙏🔁", "Shah Rukh Khan and Salman Khan, 1995"],
      ["Hum Aapke Hain Koun..!", "👰🤵👟💰🐶", "Salman Khan and Madhuri Dixit, 1994"],
      ["Hum Saath-Saath Hain", "👨‍👩‍👧‍👦👨‍👩‍👧‍👦🏠❤️", "Salman Khan, Karisma Kapoor and a very big cast, 1999"],
      ["Devdas", "🍾😭💔🚪", "Shah Rukh Khan, Aishwarya Rai and Madhuri Dixit, 2002"],
      ["Munna Bhai M.B.B.S.", "😎🏥👨‍⚕️🤗", "Sanjay Dutt, 2003"],
      ["Kal Ho Naa Ho", "🌅❌🗽💔🫀", "Shah Rukh Khan, Preity Zinta and Saif Ali Khan, 2003"],
      ["Koi... Mil Gaya", "👨👽☀️🛸", "Hrithik Roshan and Preity Zinta, 2003"],
      ["Swades", "👨‍🚀🚀🏘️💡🇮🇳", "Shah Rukh Khan, 2004"],
      ["Main Hoon Na", "🪖🎒🏫👩‍🏫❤️", "Shah Rukh Khan and Sushmita Sen, 2004"],
      ["Veer-Zaara", "🇮🇳👨‍✈️❤️👩🇵🇰", "Shah Rukh Khan and Preity Zinta, 2004"],
      ["Dhoom", "🏍️💨💰👮", "Abhishek Bachchan and John Abraham, 2004"],
      ["Gadar: Ek Prem Katha", "🚚❤️🇵🇰💪🚰", "Sunny Deol and Ameesha Patel, 2001"],
      ["Border", "🇮🇳🪖🌵🌙💥", "Sunny Deol and Suniel Shetty, 1997"],
      ["Don", "😎🏃‍♂️👮👮👮🌍", "Amitabh Bachchan in 1978, Shah Rukh Khan in 2006"],
      ["Deewaar", "👬🧱👮🦹👩", "Amitabh Bachchan and Shashi Kapoor, 1975"],
      ["Coolie", "🧳🚉👨🔴", "Amitabh Bachchan, 1983"],
      ["Baazigar", "🎲😈🏢⬇️👩", "Shah Rukh Khan and Kajol, 1993"],
      ["Nagin", "🐍👩🎶😡", "Reena Roy, 1976"],
      ["Rangeela", "🌈💃🎬👕", "Urmila Matondkar and Aamir Khan, 1995"],
      ["Raja Hindustani", "👑🇮🇳🚕❤️", "Aamir Khan and Karisma Kapoor, 1996"],
    ),
  },
  {
    id: "hindi",
    label: "New Bollywood",
    tone: "pink",
    movies: list(
      ["3 Idiots", "3️⃣🤪🎓👍", "Aamir Khan, 2009"],
      ["Dangal", "👨👧👧🤼‍♀️🥇", "Aamir Khan, 2016"],
      ["PK", "👽📻🙏❓", "Aamir Khan and Anushka Sharma, 2014"],
      ["Queen", "👸🧳🗼🙋‍♀️", "Kangana Ranaut, 2014"],
      ["Jab We Met", "🚂👩💬💬💬👨❤️", "Shahid Kapoor and Kareena Kapoor, 2007"],
      ["Zindagi Na Milegi Dobara", "👬👨🚗🇪🇸🤿🪂🐂", "Hrithik Roshan, Farhan Akhtar and Abhay Deol, 2011"],
      ["Yeh Jawaani Hai Deewani", "🏔️🎒📸💃❤️", "Ranbir Kapoor and Deepika Padukone, 2013"],
      ["Chennai Express", "🚂🌴👰🏃‍♂️😂", "Shah Rukh Khan and Deepika Padukone, 2013"],
      ["Bajrangi Bhaijaan", "🐒🙏👧🤐🇵🇰", "Salman Khan, 2015"],
      ["Taare Zameen Par", "⭐🌍👦📚😵🎨", "Aamir Khan and Darsheel Safary, 2007"],
      ["Chak De! India", "🏑👩👩👩🇮🇳🏆", "Shah Rukh Khan, 2007"],
      ["Bhaag Milkha Bhaag", "🏃‍♂️💨🥛🏅", "Farhan Akhtar, 2013"],
      ["Om Shanti Om", "🎬🔥👻🔁❤️", "Shah Rukh Khan and Deepika Padukone, 2007"],
      ["Stree", "👻👩🧵👖🚶‍♂️❌", "Rajkummar Rao and Shraddha Kapoor, 2018"],
      ["Andhadhun", "🕶️🎹🔪🐇", "Ayushmann Khurrana and Tabu, 2018"],
      ["Gully Boy", "🏚️🎤👦🔥", "Ranveer Singh and Alia Bhatt, 2019"],
      ["English Vinglish", "🔤🗣️👩🍡🗽", "Sridevi, 2012"],
      ["Piku", "👨‍🦳💩🚗👩", "Deepika Padukone, Amitabh Bachchan and Irrfan Khan, 2015"],
      ["The Lunchbox", "🍱✉️👩👨", "Irrfan Khan and Nimrat Kaur, 2013"],
      ["Krrish", "🎭🦸‍♂️👽👦🇮🇳", "Hrithik Roshan and Priyanka Chopra, 2006"],
      ["Pad Man", "🩸👨🔧👩❤️", "Akshay Kumar, 2018"],
      ["Toilet: Ek Prem Katha", "🚽❤️👰🚶‍♀️", "Akshay Kumar and Bhumi Pednekar, 2017"],
      ["Mary Kom", "👩🥊🥇👶", "Priyanka Chopra, 2014"],
      ["Singham", "🦁👮💪", "Ajay Devgn, 2011"],
      ["Bhool Bhulaiyaa", "👻🏰💃🔔😱", "Akshay Kumar and Vidya Balan, 2007"],
      ["Lage Raho Munna Bhai", "😎👓🕊️📻🌹", "Sanjay Dutt and Arshad Warsi, 2006"],
      ["Rang De Basanti", "🎨🟡✈️🇮🇳✊", "Aamir Khan and Siddharth, 2006"],
      ["Badhaai Ho", "👵🤰😳🎉", "Ayushmann Khurrana and Neena Gupta, 2018"],
      ["Tumbbad", "🌧️🏚️🪙👹", "Sohum Shah, 2018"],
      ["12th Fail", "📖❌🔁👮‍♂️🎉", "Vikrant Massey, 2023"],
      ["Vicky Donor", "👨🥛🏥👶👶👶", "Ayushmann Khurrana and Yami Gautam, 2012"],
      ["Animal", "🐺👨👨‍👦🪓🩸", "Ranbir Kapoor, 2023"],
      ["Uri: The Surgical Strike", "🪖🌙🚁🎯🇮🇳", "Vicky Kaushal, 2019"],
      ["Delhi Belly", "🤢🚽💎🏙️", "Imran Khan and Vir Das, 2011"],
    ),
  },
  {
    id: "south",
    label: "South Indian hits",
    tone: "green",
    movies: list(
      ["Baahubali", "💪🌊👑🗡️🐘", "Prabhas and Rana Daggubati, 2015"],
      ["RRR", "🔥🌊🤝🐅🕺", "Ram Charan and Jr NTR, 2022"],
      ["Pushpa", "🌸🔥🪵🚚🧔", "Allu Arjun, 2021"],
      ["K.G.F", "⛏️🥇👩‍👦🔨", "Yash, 2018"],
      ["Kantara", "🌳🐃🎭🔥🙏", "Rishab Shetty, 2022"],
      ["Eega", "🪰😡❤️🔁", "Nani, Sudeep and Samantha, 2012"],
      ["Enthiran (Robot)", "🤖❤️👩🧪😈", "Rajinikanth and Aishwarya Rai, 2010"],
      ["Magadheera", "🏇⚔️❤️🔁🏍️", "Ram Charan and Kajal Aggarwal, 2009"],
      ["Jailer", "👮‍♂️👴🔒😎", "Rajinikanth, 2023"],
      ["Leo", "🦁☕🏔️🩸", "Vijay, 2023"],
      ["Manjummel Boys", "👬👬🕳️🪢😱", "A Malayalam survival film, 2024"],
      ["Premam", "❤️👩❤️👩❤️👩🦋", "Nivin Pauly and Sai Pallavi, 2015"],
      ["Bangalore Days", "🏙️👩👨👨🏍️📻", "Nazriya Nazim, Dulquer Salmaan and Nivin Pauly, 2014"],
      ["Arjun Reddy", "👨‍⚕️🍾💔😡🏍️", "Vijay Deverakonda, 2017"],
      ["Ponniyin Selvan", "👑🌊⚔️📖⛵", "Vikram, Aishwarya Rai and Karthi, 2022"],
      ["Hanu-Man", "🐒💪🏔️💎👦", "Teja Sajja, 2024"],
      ["Sita Ramam", "💌🪖❤️👸❄️", "Dulquer Salmaan and Mrunal Thakur, 2022"],
      ["Jersey", "👕🏏👨‍👦❤️", "Nani, 2019"],
      ["777 Charlie", "7️⃣7️⃣7️⃣🐶❄️👨", "Rakshit Shetty, 2022"],
      ["Minnal Murali", "⚡👨🧵🦸‍♂️", "Tovino Thomas, 2021"],
      ["Aparichit (Anniyan)", "👨‍⚖️🎭😇😈📖", "Vikram, 2005"],
      ["Roja", "🌹👩🏔️🪖🙏", "Arvind Swamy and Madhoo, 1992"],
      ["Bombay", "🏙️🌊👨❤️👩🔥", "Arvind Swamy and Manisha Koirala, 1995"],
      ["Kaithi", "⛓️🚚🌙👮🍛👧", "Karthi, 2019"],
      ["Jai Bhim", "⚖️👨‍⚖️👩✊", "Suriya, 2021"],
      ["Soorarai Pottru", "✈️👨💰🎟️🙏", "Suriya, 2020"],
      ["Ustad Hotel", "🏨👴👨‍🍳🍛❤️", "Dulquer Salmaan, 2012"],
      ["Drishyam", "👀👨‍👩‍👧‍👧🚌🎬👮", "Mohanlal in 2013, Ajay Devgn in 2015"],
    ),
  },
  {
    id: "hollywood",
    label: "Hollywood",
    tone: "blue",
    movies: list(
      ["Titanic", "🚢🧊❤️🚪", "Leonardo DiCaprio and Kate Winslet, 1997"],
      ["Jaws", "🏖️🦈🩸😱", "Steven Spielberg's thriller, 1975"],
      ["Jurassic Park", "🦖🏝️🧬🚙", "Steven Spielberg again, 1993"],
      ["Home Alone", "🏠👦🎄🪤", "Macaulay Culkin, 1990"],
      ["The Matrix", "💊🔴🔵🕶️💻", "Keanu Reeves, 1999"],
      ["Forrest Gump", "🏃‍♂️🍫🪑🦐", "Tom Hanks, 1994"],
      ["Cast Away", "✈️💥🏝️🏐", "Tom Hanks, 2000"],
      ["The Godfather", "👴🌹🐴🔫🍝", "Marlon Brando and Al Pacino, 1972"],
      ["Inception", "😴💭💭💭🌀", "Leonardo DiCaprio, 2010"],
      ["Interstellar", "👨‍🚀🕳️⏳🌽👧", "Matthew McConaughey, 2014"],
      ["Gravity", "👩‍🚀🛰️💥🌍", "Sandra Bullock, 2013"],
      ["The Silence of the Lambs", "🤫🐑🐑🍽️", "Jodie Foster and Anthony Hopkins, 1991"],
      ["Snakes on a Plane", "🐍🐍✈️😱", "Samuel L. Jackson, 2006"],
      ["E.T. the Extra-Terrestrial", "👽👦🚲🌕📞", "Steven Spielberg, 1982"],
      ["Ghostbusters", "👻🚫🚗👨👨👨", "Bill Murray, 1984"],
      ["King Kong", "🦍🏙️👱‍♀️✈️", "First made in 1933, and again in 2005"],
      ["Planet of the Apes", "🌍🐒🐒🐒👨‍🚀", "First made in 1968"],
      ["Jumanji", "🎲🦁🐘🌿🥁", "Robin Williams in 1995, Dwayne Johnson in 2017"],
      ["Night at the Museum", "🌙🏛️🦖🔦", "Ben Stiller, 2006"],
      ["Charlie and the Chocolate Factory", "👦🎟️🍫🏭🎩", "Johnny Depp, 2005"],
      ["The Martian", "👨‍🚀🔴🥔🌱", "Matt Damon, 2015"],
      ["Life of Pi", "👦🐅🚣🌊", "Suraj Sharma and Irrfan Khan, 2012"],
      ["Slumdog Millionaire", "🏚️👦📺❓💰", "Dev Patel, 2008"],
      ["The Devil Wears Prada", "😈👠👜📰☕", "Meryl Streep and Anne Hathaway, 2006"],
      ["La La Land", "🎹💃🌆💜🎬", "Ryan Gosling and Emma Stone, 2016"],
      ["Barbie", "👱‍♀️💖🏠👠🏖️", "Margot Robbie and Ryan Gosling, 2023"],
      ["Oppenheimer", "👨‍🔬🎩⚛️💥", "Cillian Murphy, 2023"],
      ["Back to the Future", "👦👨‍🔬🚗⚡⏰", "Michael J. Fox, 1985"],
      ["The Terminal", "🛫🧳👨🕰️🍔", "Tom Hanks, 2004"],
      ["Speed", "🚌💣💨👮‍♂️", "Keanu Reeves and Sandra Bullock, 1994"],
      ["Twilight", "🧛‍♂️❤️👩🐺🍎", "Kristen Stewart and Robert Pattinson, 2008"],
      ["The Hangover", "🎰🤕🐅👶🦷", "Bradley Cooper, 2009"],
      ["Catch Me If You Can", "🏃‍♂️👨‍✈️👨‍⚕️💵👮", "Leonardo DiCaprio and Tom Hanks, 2002"],
      ["Rocky", "🥊🏃‍♂️🥩🥚", "Sylvester Stallone, 1976"],
      ["Mean Girls", "👧👧👧💅📕🚌", "Lindsay Lohan and Rachel McAdams, 2004"],
    ),
  },
  {
    id: "animated",
    label: "Animated",
    tone: "yellow",
    movies: list(
      ["The Lion King", "🦁👑🌅🐗", "Disney, 1994"],
      ["Finding Nemo", "🔍🐠🌊🐢", "Pixar, 2003"],
      ["Ratatouille", "🐀👨‍🍳🍲🗼", "Pixar, 2007"],
      ["Up", "👴👦🎈🏠☁️", "Pixar, 2009"],
      ["Frozen", "❄️👸👭⛄", "Disney, 2013"],
      ["Cars", "🚗🚗🏁🏆", "Pixar, 2006"],
      ["Toy Story", "🧸🤠👨‍🚀📖", "Pixar, 1995"],
      ["Bee Movie", "🐝🎬🍯⚖️", "Jerry Seinfeld's voice, 2007"],
      ["Kung Fu Panda", "🥋🐼🍜", "Jack Black's voice, 2008"],
      ["Madagascar", "🦁🦓🦒🦛🏝️", "DreamWorks, 2005"],
      ["Shrek", "🟢👹👸🐴🧅", "Mike Myers's voice, 2001"],
      ["Moana", "👧🌊🛶💚🐓", "Disney, 2016"],
      ["Coco", "💀🎸👦👵🌼", "Pixar, 2017"],
      ["Monsters, Inc.", "👹👁️🚪👧😱", "Pixar, 2001"],
      ["Zootopia", "🐰👮‍♀️🦊🏙️", "Disney, 2016"],
      ["Inside Out", "🧠😀😢😡🤢😱", "Pixar, 2015"],
      ["The Jungle Book", "👦🐻🐆🌴📖", "Disney, 1967"],
      ["Cinderella", "👗👠🕛🎃", "Disney, 1950"],
      ["Snow White and the Seven Dwarfs", "👸🍎🪞7️⃣🧔", "Disney, 1937"],
      ["Beauty and the Beast", "👸🌹🐻🏰📚", "Disney, 1991"],
      ["The Little Mermaid", "🧜‍♀️🤴🦀🐚", "Disney, 1989"],
      ["Aladdin", "🧞‍♂️🪔🐒🕌👸", "Disney, 1992"],
      ["Pinocchio", "👃📏🪵👦🐋", "Disney, 1940"],
      ["Dumbo", "🐘👂👂🎪☁️", "Disney, 1941"],
      ["101 Dalmatians", "1️⃣0️⃣1️⃣🐕⚫⚪🧥", "Disney, 1961"],
      ["Despicable Me", "🦹‍♂️👧👧👧🌙🍌", "Steve Carell's voice, 2010"],
      ["Ice Age", "🧊🐿️🌰🦣🦥", "Ray Romano's voice, 2002"],
      ["Rio", "🦜💙🇧🇷🎉", "Anne Hathaway's voice, 2011"],
      ["Happy Feet", "🐧🕺❄️🎶", "Elijah Wood's voice, 2006"],
      ["How to Train Your Dragon", "👦🐉🎓🪓", "DreamWorks, 2010"],
      ["WALL-E", "🤖🗑️🌱🚀❤️", "Pixar, 2008"],
      ["Tangled", "👱‍♀️💇🏰🏮🦎", "Disney, 2010"],
      ["Turning Red", "👧🔴🐼😳", "Pixar, 2022"],
    ),
  },
  {
    id: "heroes",
    label: "Superheroes & sagas",
    tone: "purple",
    movies: list(
      ["Spider-Man", "🕷️👨🕸️🏙️", "Tobey Maguire, 2002"],
      ["The Dark Knight", "🦇🌃🃏🔥", "Christian Bale and Heath Ledger, 2008"],
      ["Superman", "🦸‍♂️👓🪐💚", "Christopher Reeve, 1978"],
      ["Iron Man", "🤖❤️👨🔧💥", "Robert Downey Jr., 2008"],
      ["Ant-Man", "🐜👨🔬🤏", "Paul Rudd, 2015"],
      ["Black Panther", "🐈‍⬛👑🌍💜", "Chadwick Boseman, 2018"],
      ["Thor", "⚡🔨👱‍♂️🌈", "Chris Hemsworth, 2011"],
      ["Captain America", "🇺🇸🛡️🧊💉", "Chris Evans, 2011"],
      ["Guardians of the Galaxy", "🌌🦝🌳🎧", "Chris Pratt, 2014"],
      ["Aquaman", "🔱🌊🐟👨💪", "Jason Momoa, 2018"],
      ["Wonder Woman", "👩⚔️🛡️🌟🏝️", "Gal Gadot, 2017"],
      ["Joker", "🤡💄🕺🚬", "Joaquin Phoenix, 2019"],
      ["The Incredible Hulk", "👨‍🔬😡🟢💪", "Edward Norton, 2008"],
      ["Star Wars", "⭐⚔️🌌🤖👨‍👦", "George Lucas, 1977"],
      ["Harry Potter", "👦⚡👓🦉🏰", "Daniel Radcliffe, from 2001"],
      ["The Lord of the Rings", "💍🌋🧙‍♂️👣", "Elijah Wood and Ian McKellen, from 2001"],
      ["Pirates of the Caribbean", "🏴‍☠️🌊🚢🧭💀", "Johnny Depp, from 2003"],
      ["The Hunger Games", "🏹🔥👧🍞🏟️", "Jennifer Lawrence, 2012"],
      ["Mission: Impossible", "🎭💣🧗‍♂️⏱️🎵", "Tom Cruise, from 1996"],
      ["Fast & Furious", "🚗💨😡👨‍👩‍👦🍻", "Vin Diesel and Paul Walker"],
      ["Goldfinger", "🥇☝️🍸🔫", "Sean Connery as James Bond, 1964"],
      ["Transformers", "🚚🔁🤖🚗💥", "Shia LaBeouf and Megan Fox, 2007"],
      ["Avatar", "🔵👽🌳🐉🌕", "James Cameron, 2009"],
      ["Men in Black", "🕴️🕴️🕶️👽🔦", "Will Smith and Tommy Lee Jones, 1997"],
      ["Dune", "🏜️🪱👁️🔵🌶️", "Timothée Chalamet and Zendaya, 2021"],
      ["Doctor Strange", "👨‍⚕️✋🌀🧙‍♂️🟢", "Benedict Cumberbatch, 2016"],
      ["Raiders of the Lost Ark", "🤠🐍🏺🪨🏃‍♂️", "Harrison Ford, 1981"],
      ["Deadpool", "🔴🤣⚔️⚔️🌮🦄", "Ryan Reynolds, 2016"],
    ),
  },
];

export const movieCount = moviePacks.reduce((n, p) => n + p.movies.length, 0);

/** Titles as prompts, so packs and dealing work like the other card games. */
export const movieBank: PromptBank = {
  packs: moviePacks.map(({ movies, ...pack }) => ({ ...pack, prompts: movies.map((m) => m.title) })),
  clean: () => "",
};

const byTitle = new Map(moviePacks.flatMap((p) => p.movies.map((m) => [m.title, m] as const)));
export const movieOf = (title: string) => byTitle.get(title);

/** "Enthiran (Robot)" is guessed as "Enthiran". */
const spoken = (title: string) => title.replace(/\s*\(.*\)$/, "");

export const wordsIn = (title: string) => spoken(title).split(/\s+/).length;

/** The first letter of each word, with a gap for every other one: "T__ L___ K___". */
export const firstLetters = (title: string) =>
  spoken(title)
    .split(/\s+/)
    .map((word) => word.slice(0, 1) + word.slice(1).replace(/[\p{L}\p{N}]/gu, "_"))
    .join(" ");
