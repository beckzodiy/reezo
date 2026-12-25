// Writing: first a sentence with mistakes to correct, then a sentence to finish, and then a short text of one's own.
// public/skills has a recording of each model answer. After a change, delete its old recording first:
// uv run scripts/record-course.py

import type { Topic } from "./types";

/** A short text of one's own */
export interface WritingTask {
  /** What the text should say, in Uzbek */
  points: string[];
  /** So many words at least */
  least: number;
  /** Shown afterwards, to compare */
  model: string;
}

export interface Writing extends Topic, WritingTask {
  /** The rule explains the mistakes, in Uzbek with English in “quotation marks” */
  fix: { wrong: string; right: string; rule: string };
  finish: { task: string; start: string; example: string };
  /** Useful words for the text */
  words: [en: string, uz: string][];
}

export const WRITING: Writing[] = [
  {
    title: "About Me",
    uz: "O'zim haqimda",
    emoji: "🙋",
    level: 1,
    fix: {
      wrong: "my name is ali",
      right: "My name is Ali.",
      rule: "Gap bosh harf bilan boshlanadi va nuqta bilan tugaydi. Ismlar ham bosh harf bilan yoziladi: “Ali”.",
    },
    finish: { task: "Ismingizni yozing", start: "My name is", example: "My name is Laylo." },
    points: ["Ismingiz nima?", "Necha yoshdasiz?", "Nimani yoqtirasiz?"],
    words: [["years old", "yoshda"], ["a student", "o'quvchi"], ["I like", "menga yoqadi"], ["books", "kitoblar"], ["music", "musiqa"], ["football", "futbol"]],
    least: 12,
    model: "My name is Laylo. I am eleven years old. I am a student. I like books and music. I love my family.",
  },
  {
    title: "My Family",
    uz: "Mening oilam",
    emoji: "👨‍👩‍👧‍👦",
    level: 1,
    fix: {
      wrong: "i have two sister.",
      right: "I have two sisters.",
      rule: "“I” (men) har doim katta harf bilan yoziladi. Bittadan ko'p bo'lsa, so'z oxiriga “s” qo'shiladi: “two sisters”.",
    },
    finish: { task: "Oilangizda kim borligini yozing", start: "I have", example: "I have one brother." },
    points: ["Oilangiz kattami?", "Ota-onangiz kim bo'lib ishlaydi?", "Aka-ukangiz yoki opa-singlingiz bormi?"],
    words: [["a big family", "katta oila"], ["a teacher", "o'qituvchi"], ["a doctor", "shifokor"], ["a driver", "haydovchi"], ["at home", "uyda"], ["I love them", "ularni yaxshi ko'raman"]],
    least: 15,
    model: "I have a big family. My mother is a teacher, and my father is a doctor. I have one brother and two sisters. I love them very much.",
  },
  {
    title: "My Favorite Animal",
    uz: "Sevimli hayvonim",
    emoji: "🐾",
    level: 1,
    fix: {
      wrong: "My cat like milk.",
      right: "My cat likes milk.",
      rule: "“He”, “she” va “it” bilan fe'l oxiriga “s” qo'shiladi: “I like”, lekin “my cat likes”.",
    },
    finish: { task: "Qaysi hayvonni yoqtirishingizni yozing", start: "I like", example: "I like dogs." },
    points: ["Bu qaysi hayvon?", "U qanaqa: kattami, kichkinami, qaysi rangda?", "U nima yeydi yoki nima qila oladi?"],
    words: [["my favorite animal", "sevimli hayvonim"], ["it is", "u ..."], ["small", "kichkina"], ["beautiful", "chiroyli"], ["it eats", "u yeydi"], ["it can run", "u yugura oladi"]],
    least: 15,
    model: "My favorite animal is the horse. It is big, strong and beautiful. It eats grass and apples. Horses can run very fast. My grandfather has a brown horse.",
  },
  {
    title: "My Day",
    uz: "Mening kunim",
    emoji: "⏰",
    level: 2,
    fix: {
      wrong: "I wake up in seven o'clock.",
      right: "I wake up at seven o'clock.",
      rule: "Aniq vaqt oldida “at” ishlatiladi: “at seven o'clock”. Kun qismi oldida esa “in”: “in the morning”.",
    },
    finish: { task: "Soat nechada uyg'onishingizni yozing", start: "I wake up at", example: "I wake up at seven o'clock." },
    points: ["Ertalab nima qilasiz?", "Maktabdan keyin nima qilasiz?", "Kechqurun nima qilasiz?"],
    words: [["in the morning", "ertalab"], ["have breakfast", "nonushta qilmoq"], ["go to school", "maktabga bormoq"], ["after school", "maktabdan keyin"], ["do my homework", "uy vazifamni qilmoq"], ["then", "keyin"]],
    least: 25,
    model: "I wake up at seven o'clock. Then I have breakfast with my family. I go to school at eight. After school, I play football with my friends. In the evening, I do my homework and read a book. I go to bed at ten.",
  },
  {
    title: "The Place Where I Live",
    uz: "Men yashaydigan joy",
    emoji: "🏘️",
    level: 2,
    fix: {
      wrong: "There is many trees on my street.",
      right: "There are many trees on my street.",
      rule: "Bitta narsa haqida “there is”, ko'p narsa haqida “there are” deyiladi: “There are many trees”.",
    },
    finish: { task: "Qayerda yashashingizni yozing", start: "I live in", example: "I live in Samarkand." },
    points: ["Qaysi shahar yoki qishloqda yashaysiz?", "U yerda nimalar bor?", "U sizga nega yoqadi?"],
    words: [["a city", "shahar"], ["a village", "qishloq"], ["there is", "bor (bitta)"], ["there are", "bor (ko'p)"], ["a river", "daryo"], ["because", "chunki"]],
    least: 25,
    model: "I live in Samarkand. It is a very old and beautiful city. There are many big buildings and green parks here. In summer a lot of tourists visit us. I love my city because the people are kind.",
  },
  {
    title: "A Letter to a New Friend",
    uz: "Yangi do'stga xat",
    emoji: "✉️",
    level: 2,
    fix: {
      wrong: "Where are you from.",
      right: "Where are you from?",
      rule: "Savol oxiriga nuqta emas, so'roq belgisi qo'yiladi: “Where are you from?”",
    },
    finish: { task: "Do'stingizdan biror narsa so'rang", start: "Do you", example: "Do you like football?" },
    points: ["Salomlashing va o'zingizni tanishtiring.", "Nimaga qiziqishingizni yozing.", "Do'stingizga ikkita savol bering."],
    words: [["Dear", "Aziz, qadrli"], ["I am from Uzbekistan.", "Men O'zbekistondanman."], ["my hobby", "sevimli mashg'ulotim"], ["Do you like …?", "Sizga … yoqadimi?"], ["What is your …?", "Sizning … nima?"], ["Write to me soon!", "Menga tezroq yozing!"]],
    least: 30,
    model: "Dear Tom, my name is Aziza. I am from Uzbekistan, and I am twelve years old. My hobby is chess. I play it with my brother every evening. Do you like chess? What is your favorite sport? Please write to me soon! Your friend, Aziza.",
  },
  {
    title: "A Wonderful Day",
    uz: "Ajoyib kun",
    emoji: "🌄",
    level: 3,
    fix: {
      wrong: "Yesterday we go to the park.",
      right: "Yesterday we went to the park.",
      rule: "O'tgan voqea haqida fe'lning o'tgan zamon shakli kerak: “go” — “went”.",
    },
    finish: { task: "O'tgan hafta qayerga borganingizni yozing", start: "Last week I went to", example: "Last week I went to the zoo." },
    points: ["Bu qachon va qayerda bo'ldi?", "Siz bilan kim bor edi?", "Nima qildingiz va sizga nima yoqdi?"],
    words: [["last Sunday", "o'tgan yakshanba"], ["we went", "biz bordik"], ["it was", "u ... edi"], ["we played", "biz o'ynadik"], ["I saw", "men ko'rdim"], ["we ate", "biz yedik"]],
    least: 30,
    model: "Last Sunday was a wonderful day. My family and I went to the mountains. The weather was sunny and warm. We played games and ate hot soup. My brother saw an eagle in the sky. We came home late. I was tired but very happy.",
  },
  {
    title: "My Dream",
    uz: "Mening orzuyim",
    emoji: "🚀",
    level: 3,
    fix: {
      wrong: "I want be a pilot.",
      right: "I want to be a pilot.",
      rule: "“Want”dan keyin keladigan fe'l oldida “to” turadi: “I want to be”.",
    },
    finish: { task: "Kim bo'lmoqchi ekaningizni yozing", start: "I want to be", example: "I want to be a doctor." },
    points: ["Kelajakda kim bo'lmoqchisiz?", "Nega aynan shu kasb?", "Buning uchun hozir nima qilyapsiz?"],
    words: [["when I grow up", "katta bo'lganimda"], ["a job", "ish, kasb"], ["important", "muhim"], ["help people", "odamlarga yordam bermoq"], ["study hard", "astoydil o'qimoq"], ["one day", "bir kuni"]],
    least: 35,
    model: "When I grow up, I want to be a doctor. Doctors help people, and I think it is a very important job. It is not easy, so I must study hard. I read books about the human body, and biology is my favorite lesson. One day I will work in a big hospital and help sick children.",
  },
  {
    title: "My Room",
    uz: "Mening xonam",
    emoji: "🛏️",
    level: 1,
    fix: {
      wrong: "This is a apple.",
      right: "This is an apple.",
      rule: "Unli tovush bilan boshlangan so'z oldidan “a” emas, “an” keladi: “an apple”, “an old table”.",
    },
    finish: { task: "Xonangizda nima borligini yozing", start: "In my room there is", example: "In my room there is a big window." },
    points: ["Xonangiz katta yoki kichkinami?", "Unda nimalar bor?", "Xonangizda nima qilishni yoqtirasiz?"],
    words: [["a bed", "karavot"], ["a table", "stol"], ["a window", "deraza"], ["on the wall", "devorda"], ["there is", "bor"], ["my favorite place", "sevimli joyim"]],
    least: 15,
    model: "My room is small but warm. There is a bed, a table and a big window. My books are on the table. There is a map of the world on the wall. I read and draw in my room. It is my favorite place.",
  },
  {
    title: "My Best Friend",
    uz: "Eng yaxshi do'stim",
    emoji: "🧑‍🤝‍🧑",
    level: 2,
    fix: {
      wrong: "My friend is more tall than me.",
      right: "My friend is taller than me.",
      rule: "Qisqa sifatlarni “-er” bilan taqqoslaymiz: “tall” — “taller”. “More” esa uzun so'zlar bilan keladi: “more interesting”.",
    },
    finish: { task: "Do'stingiz bilan nima qilishingizni yozing", start: "We often", example: "We often play chess together." },
    points: ["Do'stingizning ismi nima va u necha yoshda?", "U qanday odam?", "Birga nima qilasizlar?"],
    words: [["kind", "mehribon"], ["funny", "quvnoq"], ["He / She likes …", "U …ni yoqtiradi"], ["together", "birga"], ["helps me", "menga yordam beradi"], ["since", "…dan beri"]],
    least: 25,
    model: "My best friend is Timur. He is thirteen years old, and he is taller than me. He is kind and very funny. We often play football together after school. Timur is good at math, and he helps me with my homework. We have been friends since kindergarten.",
  },
  {
    title: "An Invitation",
    uz: "Taklifnoma",
    emoji: "💌",
    level: 2,
    fix: {
      wrong: "The party is in Saturday at five o'clock.",
      right: "The party is on Saturday at five o'clock.",
      rule: "Hafta kuni oldida “on” turadi: “on Saturday”. Oy oldida “in”, aniq vaqt oldida “at”: “in May”, “at five o'clock”.",
    },
    finish: { task: "Do'stingizni biror joyga taklif qiling", start: "Would you like to", example: "Would you like to come to my party?" },
    points: ["Nimaga taklif qilyapsiz?", "U qachon va qayerda bo'ladi?", "U yerda nima qilasizlar?"],
    words: [["Dear", "Aziz, qadrli"], ["my birthday party", "tug'ilgan kunim bazmi"], ["It starts at …", "Soat …da boshlanadi"], ["my address", "manzilim"], ["Please bring …", "Iltimos, … olib keling"], ["I hope you can come!", "Kela olasiz degan umiddaman!"]],
    least: 30,
    model: "Dear Laylo, would you like to come to my birthday party? It is on Saturday at five o'clock at my house. We will play games, sing songs and eat a big cake. My cousins will be there, too. Please bring your guitar! I hope you can come. Your friend, Madina.",
  },
  {
    title: "If I Had Wings",
    uz: "Qanotlarim bo'lganida",
    emoji: "🪶",
    level: 3,
    fix: {
      wrong: "If I will have wings, I would fly.",
      right: "If I had wings, I would fly.",
      rule: "Xayoliy narsani tasavvur qilganda “if”dan keyin o'tgan zamon shakli, ikkinchi qismda “would” keladi: “If I had … , I would …”.",
    },
    finish: { task: "Bir million so'mingiz bo'lganida nima qilishingizni yozing", start: "If I had a million soums, I would", example: "If I had a million soums, I would buy a bike." },
    points: ["Qanday mo'jizaviy kuchga ega bo'lishni istardingiz?", "U bilan avval nima qilardingiz?", "Kimga va qanday yordam berardingiz?"],
    words: [["If I had …", "Menda … bo'lganida"], ["I would fly to …", "Men …ga uchardim"], ["above the clouds", "bulutlar ustida"], ["first", "avval"], ["then", "keyin"], ["help people", "odamlarga yordam bermoq"]],
    least: 35,
    model: "If I had wings, I would fly every morning before school. First I would fly above my city and look at the small houses. Then I would visit my grandmother in her village. I would bring medicine to people in the mountains, because there are no good roads there. In the evening I would sit on a cloud and watch the sunset.",
  },
];
