// The symbols that students with Premium put next to their name.
// Shared by the server, which accepts only these, and the Mini App. The badges are drawn in components/tg/profile/symbols.svg.

/** Id of a badge or the emoji itself, its name, and English words for the search */
export type Sign = readonly [id: string, name: string, english: string];

export interface SignGroup {
  name: string;
  /** Drawing in symbols.svg */
  icon: string;
  signs: readonly Sign[];
}

const group = (name: string, icon: string, ...signs: Sign[]): SignGroup => ({ name, icon, signs });

export const BADGE_GROUPS: readonly SignGroup[] = [
  group(
    "Mashhur",
    "line-star",
    ["seal-check", "Tasdiq belgisi", "check mark verified"],
    ["crown", "Toj", "crown king"],
    ["star", "Yulduz", "star"],
    ["sun", "Quyosh", "sun day"],
    ["moon", "Oy", "moon night"],
    ["tree-palm", "Palma", "palm tree beach"],
    ["leaf", "Barg", "leaf plant"]
  ),
  group(
    "Osmon",
    "line-cloud",
    ["cloud", "Bulut", "cloud weather"],
    ["lightning", "Chaqmoq", "lightning energy"],
    ["snowflake", "Qor parchasi", "snowflake winter"],
    ["rainbow", "Kamalak", "rainbow"],
    ["planet", "Sayyora", "planet space"],
    ["shooting-star", "Uchar yulduz", "shooting star"],
    ["drop", "Tomchi", "drop water rain"]
  ),
  group(
    "Tabiat",
    "line-leaf",
    ["tree", "Daraxt", "tree"],
    ["tree-evergreen", "Archa", "pine tree"],
    ["flower", "Gul", "flower"],
    ["flower-tulip", "Lola", "tulip flower"],
    ["clover", "Sebarga, omad", "clover luck"],
    ["mountains", "Tog'lar", "mountains"],
    ["flame", "Olov", "flame fire"]
  ),
  group(
    "O'qish",
    "line-graduation-cap",
    ["book-open", "Kitob", "book reading"],
    ["graduation-cap", "Bitiruvchi qalpog'i", "graduation cap"],
    ["pencil", "Qalam", "pencil writing"],
    ["lightbulb", "Lampochka, g'oya", "light bulb idea"],
    ["atom", "Atom", "atom science"],
    ["globe", "Globus", "globe world"],
    ["flask", "Kolba", "flask chemistry"]
  ),
  group(
    "Mukofotlar",
    "line-trophy",
    ["trophy", "Kubok", "trophy cup"],
    ["medal", "Medal", "medal"],
    ["diamond", "Olmos", "diamond"],
    ["shield-check", "Qalqon", "shield"],
    ["target", "Nishon, maqsad", "target goal"],
    ["flag", "Bayroq", "flag"],
    ["rocket", "Raketa", "rocket"]
  ),
  group(
    "Sayohat",
    "line-airplane",
    ["airplane", "Samolyot", "airplane"],
    ["sailboat", "Yelkanli qayiq", "sailboat"],
    ["compass", "Kompas", "compass"],
    ["map-pin", "Xarita belgisi", "map pin"],
    ["tent", "Chodir", "tent"],
    ["anchor", "Langar", "anchor"],
    ["campfire", "Gulxan", "campfire"]
  ),
  group(
    "Sport",
    "line-football",
    ["football", "Futbol to'pi", "football"],
    ["basketball", "Basketbol to'pi", "basketball"],
    ["volleyball", "Voleybol to'pi", "volleyball"],
    ["tennis", "Tennis to'pi", "tennis ball"],
    ["bicycle", "Velosiped", "bicycle"],
    ["barbell", "Shtanga", "barbell gym"],
    ["sneaker", "Krossovka", "running shoe sneaker"]
  ),
  group(
    "Hayvonlar",
    "line-paw",
    ["cat", "Mushuk", "cat"],
    ["dog", "It", "dog"],
    ["rabbit", "Quyon", "rabbit"],
    ["bird", "Qush", "bird"],
    ["butterfly", "Kapalak", "butterfly"],
    ["fish", "Baliq", "fish"],
    ["paw", "Panja izi", "paw"]
  ),
  group(
    "Belgilar",
    "line-heart",
    ["heart", "Yurak", "heart love"],
    ["infinity", "Cheksizlik", "infinity"],
    ["music-note", "Nota, musiqa", "music note"],
    ["key", "Kalit", "key"],
    ["peace", "Tinchlik", "peace"],
    ["smiley", "Tabassum", "smile"],
    ["puzzle", "Pazl", "puzzle"]
  ),
];

export const EMOJI_GROUPS: readonly SignGroup[] = [
  group(
    "Tanlangan",
    "line-star",
    ["📚", "Kitoblar, o'qish", "books study"],
    ["🎯", "Nishon, maqsad", "target goal"],
    ["💪", "Kuch", "strong power"],
    ["🔥", "Olov", "fire streak"],
    ["☕", "Kofe, tanaffus", "coffee break"],
    ["🎧", "Quloqchin, tinglash", "headphones listening"],
    ["😴", "Uyqu, charchoq", "sleeping tired"]
  ),
  group(
    "Yuzlar",
    "line-smiley",
    ["🙂", "Jilmayish", "smile"],
    ["😀", "Xursandlik", "happy"],
    ["😎", "Zo'r, qora ko'zoynak", "cool sunglasses"],
    ["🤓", "Bilimdon", "smart nerd"],
    ["🥳", "Bayram, tug'ilgan kun", "party birthday"],
    ["🤔", "O'ylanish", "thinking"],
    ["😇", "Farishta, xotirjamlik", "angel calm"],
    ["😍", "Sevgi", "love"],
    ["😅", "Yengillik, ter", "relief sweat"],
    ["😂", "Kulgi", "laugh"],
    ["🤯", "Hayrat, miya portladi", "wow mind blown"],
    ["🥱", "Zerikish, esnash", "bored yawn"],
    ["🤒", "Kasallik, isitma", "sick ill"],
    ["😭", "Yig'i, xafalik", "sad cry"]
  ),
  group(
    "Qo'llar",
    "line-hand",
    ["👋", "Salom", "hello wave"],
    ["👍", "Yaxshi, zo'r", "good like"],
    ["👏", "Qarsak, barakalla", "clap bravo"],
    ["🙌", "Ura", "hooray"],
    ["🙏", "Rahmat, iltimos", "thanks please"],
    ["🤞", "Omad", "luck fingers"],
    ["🤝", "Kelishuv, qo'l siqish", "deal handshake"]
  ),
  group(
    "O'qish",
    "line-book-open",
    ["📖", "Kitob o'qish", "reading book"],
    ["📝", "Yozish, imtihon", "writing exam"],
    ["🎓", "Bitiruv, sertifikat", "graduation certificate"],
    ["💡", "G'oya", "idea"],
    ["🧠", "Miya, xotira", "brain memory"],
    ["💻", "Kompyuter, onlayn", "computer online"],
    ["🔬", "Fan, mikroskop", "science"],
    ["📐", "Matematika, geometriya", "maths geometry"],
    ["🌍", "Dunyo, ingliz tili", "world english"],
    ["🏫", "Maktab", "school"],
    ["🎤", "Gapirish, mikrofon", "speaking"],
    ["📅", "Kalendar, reja", "calendar plan"],
    ["⏰", "Budilnik, erta", "alarm early"],
    ["🤫", "Jim, bandman", "quiet busy"]
  ),
  group(
    "Hayvonlar",
    "line-cat",
    ["🐱", "Mushuk", "cat"],
    ["🐶", "It", "dog"],
    ["🐼", "Panda", "panda"],
    ["🦁", "Sher", "lion"],
    ["🦉", "Boyo'g'li", "owl"],
    ["🐢", "Toshbaqa", "turtle slow"],
    ["🦋", "Kapalak", "butterfly"]
  ),
  group(
    "Taomlar",
    "line-hamburger",
    ["🍵", "Choy", "tea"],
    ["🍎", "Olma", "apple"],
    ["🍉", "Tarvuz", "watermelon"],
    ["🍕", "Pitsa", "pizza"],
    ["🍫", "Shokolad", "chocolate"],
    ["🍦", "Muzqaymoq", "ice cream"],
    ["🎂", "Tort, tug'ilgan kun", "cake birthday"]
  ),
  group(
    "Sport",
    "line-football",
    ["⚽", "Futbol", "football"],
    ["🏀", "Basketbol", "basketball"],
    ["🎾", "Tennis", "tennis"],
    ["🏐", "Voleybol", "volleyball"],
    ["🚴", "Velosiped", "bicycle"],
    ["🏊", "Suzish", "swimming"],
    ["🧘", "Yoga, dam olish", "yoga rest"]
  ),
  group(
    "Sayohat",
    "line-car",
    ["✈️", "Samolyot, safar", "airplane trip"],
    ["🚗", "Mashina, yo'l", "car road"],
    ["🚆", "Poyezd", "train"],
    ["🏖️", "Dengiz, ta'til", "beach holiday"],
    ["⛰️", "Tog'lar", "mountains"],
    ["🏕️", "Lager, chodir", "camping"],
    ["🏠", "Uy", "home"]
  ),
  group(
    "Belgilar",
    "line-heart",
    ["❤️", "Yurak, sevgi", "heart love"],
    ["⭐", "Yulduz", "star"],
    ["⚡", "Chaqmoq, energiya", "lightning energy"],
    ["✅", "Bajarildi", "done check"],
    ["🎵", "Musiqa", "music"],
    ["💯", "Yuz ball, a'lo", "hundred perfect"],
    ["🌙", "Oy, tun", "moon night"]
  ),
];
