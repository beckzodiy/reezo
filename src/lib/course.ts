// The English course of the Mini App. This file is only the content: exercises.ts turns the words
// and sentences of a lesson into exercises, and public/course has one recording for each of them.
// After adding some, make the new recordings: uv run scripts/record-course.py

export interface Word {
  en: string;
  uz: string;
  /** For exercises where the student picks the right picture */
  emoji?: string;
}

export interface Sentence {
  en: string;
  uz: string;
  /** Word to leave out in a gap exercise: the right one first, then wrong ones */
  gap?: string[];
  /** The same words in another order that is right too, in either language */
  also?: string[];
}

export interface CourseLesson {
  /** Marks the lesson as finished in the database, so it must never change */
  id: string;
  title: string;
  /** What Soniya explains before the exercises. English stands in “quotation marks” */
  tip: string;
  words: Word[];
  sentences: Sentence[];
  /** The test at the end of a unit, made from its other lessons */
  isReview?: boolean;
}

export interface Unit {
  emoji: string;
  title: string;
  goal: string;
  lessons: CourseLesson[];
}

const w = (en: string, uz: string, emoji?: string): Word => ({ en, uz, emoji });
const s = (en: string, uz: string, ...gap: string[]): Sentence => ({
  en,
  uz,
  gap: gap.length ? gap : undefined,
});
const or = (sentence: Sentence, ...also: string[]): Sentence => ({ ...sentence, also });

// Ids come from the order, so new lessons go to the end of a unit, and new units to the end
const unit = (
  number: number,
  emoji: string,
  title: string,
  goal: string,
  lessons: Omit<CourseLesson, "id">[]
): Unit => ({
  emoji,
  title,
  goal,
  lessons: [
    ...lessons.map((lesson, i) => ({ id: `u${number}l${i + 1}`, ...lesson })),
    {
      id: `u${number}r`,
      title: "Bo'lim sinovi",
      tip: `Zo'r, “${title}” bo'limining oxiriga yetdingiz! Endi hamma so'z va gaplarni birga takrorlaymiz.`,
      words: lessons.flatMap((lesson) => lesson.words),
      sentences: lessons.flatMap((lesson) => lesson.sentences),
      isReview: true,
    },
  ],
});

export const COURSE: Unit[] = [
  unit(1, "👋", "Salom!", "Salomlashish va tanishish", [
    {
      title: "Birinchi so'zlar",
      tip: "“Hello” — salom. Do'stlarga qisqaroq “Hi” deysiz. Ha yoki yo'q deganda oxiriga “thank you” qo'shsangiz, xushmuomala chiqadi.",
      words: [
        w("hello", "salom", "👋"),
        w("yes", "ha", "✅"),
        w("no", "yo'q", "❌"),
        w("thank you", "rahmat", "🙏"),
        w("goodbye", "xayr"),
      ],
      sentences: [
        s("Hello, Ali!", "Salom, Ali!"),
        s("Yes, thank you.", "Ha, rahmat.", "Yes", "No", "Hello"),
        s("No, thank you.", "Yo'q, rahmat."),
        s("Goodbye, Laylo!", "Xayr, Laylo!", "Goodbye", "Hello", "Yes"),
      ],
    },
    {
      title: "Xayrli tong",
      tip: "Ertalab “Good morning”, kechqurun “Good evening” deymiz. “Good night” esa faqat uxlashdan oldin aytiladi.",
      words: [
        w("good morning", "xayrli tong", "🌅"),
        w("good evening", "xayrli kech", "🌆"),
        w("good night", "xayrli tun", "🌙"),
        w("please", "iltimos"),
        w("sorry", "kechirasiz"),
      ],
      sentences: [
        s("Good morning, Ali!", "Xayrli tong, Ali!", "morning", "night", "evening"),
        s("Good night, Laylo!", "Xayrli tun, Laylo!", "night", "morning", "evening"),
        s("Yes, please.", "Ha, iltimos."),
        s("Sorry, Laylo!", "Kechirasiz, Laylo!"),
      ],
    },
    {
      title: "Mening ismim",
      tip: "Ismingizni ikki xil aytish mumkin: “My name is Ali” — Mening ismim Ali, yoki “I am Ali” — Men Aliman.",
      words: [
        w("name", "ism"),
        w("my", "mening"),
        w("your", "sizning"),
        w("what", "nima"),
        w("I", "men"),
      ],
      sentences: [
        s("My name is Ali.", "Mening ismim Ali.", "is", "am", "are"),
        s("I am Laylo.", "Men Layloman.", "am", "is", "are"),
        s("What is your name?", "Sizning ismingiz nima?", "your", "my", "I"),
        s("Hello, my name is Laylo.", "Salom, mening ismim Laylo."),
      ],
    },
    {
      title: "Men o'quvchiman",
      tip: "Bitta odam yoki narsa oldiga “a” qo'yamiz: “a student”, “a boy”. Men, siz va u haqida turlicha aytamiz: “I am”, “you are”, “he is”, “she is”.",
      words: [
        w("student", "o'quvchi", "👩‍🎓"),
        w("teacher", "o'qituvchi", "👩‍🏫"),
        w("boy", "o'g'il bola", "👦"),
        w("girl", "qiz bola", "👧"),
        w("friend", "do'st"),
      ],
      sentences: [
        s("I am a student.", "Men o'quvchiman.", "am", "is", "are"),
        s("You are a teacher.", "Siz o'qituvchisiz.", "are", "am", "is"),
        s("He is a boy.", "U o'g'il bola.", "is", "are", "am"),
        s("She is my friend.", "U mening do'stim."),
      ],
    },
  ]),

  unit(2, "🏡", "Mening oilam", "Oila haqida gapirish", [
    {
      title: "Ona va ota",
      tip: "Kimnidir tanishtirganda “This is …” deymiz: “This is my mother” — Bu mening onam.",
      words: [
        w("mother", "ona", "👩"),
        w("father", "ota", "👨"),
        w("family", "oila", "👨‍👩‍👧"),
        w("love", "sevmoq", "❤️"),
        w("this", "bu"),
      ],
      sentences: [
        s("This is my mother.", "Bu mening onam.", "my", "I", "am"),
        s("This is my father.", "Bu mening otam.", "is", "am", "are"),
        s("I love my family.", "Men oilamni sevaman."),
        s("This is my family.", "Bu mening oilam."),
      ],
    },
    {
      title: "Aka va opa",
      tip: "Ingliz tilida aka ham, uka ham “brother”. Opa ham, singil ham “sister”. “I have a brother” — Mening akam bor.",
      words: [
        w("brother", "aka yoki uka", "👦"),
        w("sister", "opa yoki singil", "👧"),
        w("baby", "chaqaloq", "👶"),
        w("happy", "xursand", "😊"),
        w("have", "bor (menda bor)"),
      ],
      sentences: [
        s("I have a brother.", "Mening akam bor.", "have", "am", "is"),
        s("I have a sister.", "Mening opam bor.", "a", "am", "is"),
        s("He is my brother.", "U mening akam.", "is", "am", "are"),
        s("The baby is happy.", "Chaqaloq xursand."),
      ],
    },
    {
      title: "Buvi va bobo",
      tip: "Kimnidir ta'riflaganda sifat “is”dan keyin keladi: “My grandmother is kind” — Mening buvim mehribon.",
      words: [
        w("grandmother", "buvi", "👵"),
        w("grandfather", "bobo", "👴"),
        w("kind", "mehribon"),
        w("old", "keksa"),
        w("young", "yosh"),
      ],
      sentences: [
        s("My grandmother is kind.", "Mening buvim mehribon.", "is", "are", "am"),
        s("My grandfather is old.", "Mening bobom keksa.", "old", "young", "happy"),
        s("This is my grandfather.", "Bu mening bobom."),
        s("My sister is young.", "Mening singlim yosh.", "sister", "brother", "father"),
      ],
    },
    {
      title: "U kim?",
      tip: "O'zbekchada bitta «u» bor, inglizchada esa ikkita: o'g'il bola yoki erkak haqida “he”, qiz bola yoki ayol haqida “she” deymiz.",
      words: [
        w("man", "erkak", "👨"),
        w("woman", "ayol", "👩"),
        w("he", "u (o'g'il bola yoki erkak)"),
        w("she", "u (qiz bola yoki ayol)"),
        w("who", "kim"),
      ],
      sentences: [
        or(s("Who is he?", "U kim?", "Who", "What", "This"), "Kim u?"),
        s("He is my father.", "U mening otam.", "He", "She", "I"),
        or(s("Who is this woman?", "Bu ayol kim?"), "Kim bu ayol?"),
        s("She is my teacher.", "U mening o'qituvchim.", "is", "are", "am"),
      ],
    },
  ]),

  unit(3, "🦁", "Hayvonlar", "Hayvonlar, ranglar va joylar", [
    {
      title: "Uy hayvonlari",
      tip: "“A cat” — qandaydir bitta mushuk. “The cat” — ikkalamiz ham biladigan, aniq mushuk.",
      words: [
        w("cat", "mushuk", "🐱"),
        w("dog", "it", "🐶"),
        w("bird", "qush", "🐦"),
        w("fish", "baliq", "🐟"),
        w("small", "kichkina"),
      ],
      sentences: [
        s("This is my dog.", "Bu mening itim."),
        s("My cat is small.", "Mening mushugim kichkina.", "is", "am", "are"),
        s("I have a bird.", "Mening qushim bor.", "have", "am", "is"),
        s("The fish is small.", "Baliq kichkina.", "small", "young", "old"),
      ],
    },
    {
      title: "Katta hayvonlar",
      tip: "Unli tovushdan oldin “a” emas, “an” qo'yamiz: “an elephant”. Inkor uchun “not” qo'shamiz: “is not” — emas.",
      words: [
        w("horse", "ot", "🐴"),
        w("cow", "sigir", "🐮"),
        w("lion", "sher", "🦁"),
        w("elephant", "fil", "🐘"),
        w("big", "katta"),
      ],
      sentences: [
        s("The elephant is big.", "Fil katta.", "big", "small", "young"),
        s("This is an elephant.", "Bu fil.", "an", "a", "am"),
        s("The horse is not small.", "Ot kichkina emas.", "not", "no", "am"),
        s("Is this a lion?", "Bu shermi?"),
      ],
    },
    {
      title: "Ranglar",
      tip: "Savol berish uchun “is”ni oldinga olamiz: “The fish is red” — Baliq qizil, “Is the fish red?” — Baliq qizilmi?",
      words: [
        w("red", "qizil", "❤️"),
        w("blue", "ko'k", "💙"),
        w("green", "yashil", "💚"),
        w("black", "qora", "🖤"),
        w("white", "oq", "⚪"),
      ],
      sentences: [
        s("The cat is black.", "Mushuk qora.", "black", "white", "green"),
        s("My bird is blue.", "Mening qushim ko'k.", "blue", "red", "black"),
        s("The horse is white.", "Ot oq."),
        s("Is the fish red?", "Baliq qizilmi?", "Is", "Am", "Are"),
      ],
    },
    {
      title: "Qayerda?",
      tip: "“In” — ichida, “on” — ustida, “under” — tagida. Bu so'zlar inglizchada narsadan oldin keladi: “under the tree” — daraxtning tagida.",
      words: [
        w("house", "uy", "🏠"),
        w("tree", "daraxt", "🌳"),
        w("where", "qayerda"),
        w("in", "ichida"),
        w("on", "ustida"),
        w("under", "tagida"),
      ],
      sentences: [
        or(s("Where is the cat?", "Mushuk qayerda?", "Where", "What", "Who"), "Qayerda mushuk?"),
        s("The cat is in the house.", "Mushuk uyning ichida.", "in", "on", "under"),
        s("The bird is on the house.", "Qush uyning ustida.", "on", "in", "under"),
        s("The dog is under the tree.", "It daraxtning tagida.", "under", "on", "in"),
      ],
    },
  ]),

  unit(4, "🍎", "Ovqat", "Ovqat, ichimlik va buyurtma", [
    {
      title: "Nonushta",
      tip: "Inglizchada fe'l gapning o'rtasida turadi: “I eat bread”. O'zbekchada esa oxirida: Men non yeyman.",
      words: [
        w("bread", "non", "🍞"),
        w("milk", "sut", "🥛"),
        w("egg", "tuxum", "🥚"),
        w("eat", "yemoq", "🍽️"),
        w("drink", "ichmoq"),
      ],
      sentences: [
        s("I eat bread.", "Men non yeyman.", "eat", "drink", "am"),
        s("I drink milk.", "Men sut ichaman.", "drink", "eat", "is"),
        s("I eat an egg.", "Men tuxum yeyman.", "an", "a", "am"),
        s("You drink milk.", "Siz sut ichasiz."),
      ],
    },
    {
      title: "Men yoqtiraman",
      tip: "“I like …” — Men …ni yoqtiraman. “We” — biz. Ko'plik uchun so'z oxiriga “s” qo'shamiz: “apple” — olma, “apples” — olmalar.",
      words: [
        w("apple", "olma", "🍎"),
        w("banana", "banan", "🍌"),
        w("tea", "choy", "🍵"),
        w("water", "suv", "💧"),
        w("like", "yoqtirmoq"),
      ],
      sentences: [
        s("I like tea.", "Men choyni yoqtiraman.", "like", "am", "is"),
        s("I drink water.", "Men suv ichaman.", "drink", "eat", "am"),
        s("I like apples.", "Men olmalarni yoqtiraman.", "apples", "an", "a"),
        s("We like bananas.", "Biz bananlarni yoqtiramiz."),
      ],
    },
    {
      title: "Yoqtirasizmi?",
      tip: "Savol “Do” bilan boshlanadi: “Do you like juice?” Inkor uchun “don't” qo'shamiz: “I don't like meat” — Men go'shtni yoqtirmayman.",
      words: [
        w("juice", "sharbat", "🥤"),
        w("rice", "guruch", "🍚"),
        w("meat", "go'sht", "🍖"),
        w("soup", "sho'rva", "🍲"),
        w("fruit", "meva", "🍇"),
      ],
      sentences: [
        s("Do you like juice?", "Siz sharbatni yoqtirasizmi?", "Do", "Are", "Is"),
        s("Yes, I like fruit.", "Ha, men mevani yoqtiraman."),
        s("I don't like meat.", "Men go'shtni yoqtirmayman.", "don't", "not", "no"),
        s("I don't eat rice.", "Men guruch yemayman.", "eat", "drink", "am"),
      ],
    },
    {
      title: "Kafeda",
      tip: "“I want …” — Men … xohlayman. Buyurtma berganda oxiriga “please” qo'shing: “Tea and cake, please”.",
      words: [
        w("cake", "tort", "🍰"),
        w("ice cream", "muzqaymoq", "🍦"),
        w("hot", "issiq", "🔥"),
        w("want", "xohlamoq"),
        w("and", "va"),
      ],
      sentences: [
        s("I want ice cream.", "Men muzqaymoq xohlayman.", "want", "am", "is"),
        or(s("Tea and cake, please.", "Choy va tort, iltimos.", "and", "in", "on"), "Iltimos, choy va tort."),
        s("Do you want water?", "Siz suv xohlaysizmi?", "Do", "Is", "Are"),
        s("The soup is hot.", "Sho'rva issiq."),
      ],
    },
  ]),

  unit(5, "🎒", "Maktab", "Narsalar, sonlar va yosh", [
    {
      title: "Sinfxonada",
      tip: "“My” har doim narsadan oldin keladi va o'zgarmaydi: “my book” — kitobim, “my bag” — sumkam, “my school” — maktabim.",
      words: [
        w("book", "kitob", "📖"),
        w("pen", "ruchka", "🖊️"),
        w("pencil", "qalam", "✏️"),
        w("bag", "sumka", "🎒"),
        w("school", "maktab", "🏫"),
      ],
      sentences: [
        s("This is my book.", "Bu mening kitobim."),
        s("My bag is red.", "Mening sumkam qizil.", "bag", "book", "pen"),
        s("The pen is in the bag.", "Ruchka sumkaning ichida.", "in", "on", "under"),
        s("I like my school.", "Men maktabimni yoqtiraman.", "like", "am", "is"),
      ],
    },
    {
      title: "Birdan beshgacha",
      tip: "Narsa bittadan ko'p bo'lsa, oxiriga “s” qo'shiladi: “one book”, “two books”. O'zbekchada esa qo'shilmaydi: ikkita kitob.",
      words: [
        w("one", "bir", "1️⃣"),
        w("two", "ikki", "2️⃣"),
        w("three", "uch", "3️⃣"),
        w("four", "to'rt", "4️⃣"),
        w("five", "besh", "5️⃣"),
      ],
      sentences: [
        s("I have one brother.", "Mening bitta akam bor.", "one", "two", "three"),
        s("I have two books.", "Mening ikkita kitobim bor.", "books", "book", "a"),
        or(s("Four pencils, please.", "To'rtta qalam, iltimos.", "Four", "Five", "Three"), "Iltimos, to'rtta qalam."),
        s("I have three pens.", "Mening uchta ruchkam bor."),
      ],
    },
    {
      title: "Oltidan o'ngacha",
      tip: "“I”, “you” va “we” bilan “have”, “he” va “she” bilan “has” aytamiz: “I have a cat”, lekin “she has a cat”.",
      words: [
        w("six", "olti", "6️⃣"),
        w("seven", "yetti", "7️⃣"),
        w("eight", "sakkiz", "8️⃣"),
        w("nine", "to'qqiz", "9️⃣"),
        w("ten", "o'n", "🔟"),
      ],
      sentences: [
        s("She has ten pencils.", "Uning o'nta qalami bor.", "has", "have", "is"),
        s("He has a red bag.", "Uning qizil sumkasi bor.", "has", "have", "am"),
        s("Ali has six books.", "Alining oltita kitobi bor.", "six", "seven", "nine"),
        s("My sister has a cat.", "Opamning mushugi bor."),
      ],
    },
    {
      title: "Necha yoshdasiz?",
      tip: "Yoshimizni “have” bilan emas, “am” bilan aytamiz: “I am ten” — Men o'n yoshdaman.",
      words: [
        w("read", "o'qimoq"),
        w("write", "yozmoq", "✍️"),
        w("English", "ingliz tili"),
        w("with", "bilan"),
        w("how old", "necha yosh"),
      ],
      sentences: [
        s("How old are you?", "Siz necha yoshdasiz?", "are", "is", "am"),
        s("I am ten.", "Men o'n yoshdaman.", "am", "have", "is"),
        s("I read an English book.", "Men inglizcha kitob o'qiyman.", "read", "drink", "am"),
        s("I write with a pen.", "Men ruchka bilan yozaman.", "with", "in", "under"),
      ],
    },
  ]),

  unit(6, "⏰", "Mening kunim", "Kun tartibi va rejalar", [
    {
      title: "Ertalab",
      tip: "Soatni “at” bilan aytamiz: “at seven” — soat yettida. Qayergadir borganda “to” qo'shamiz: “go to school” — maktabga bormoq.",
      words: [
        w("wake up", "uyg'onmoq", "⏰"),
        w("breakfast", "nonushta", "🍳"),
        w("in the morning", "ertalab", "🌅"),
        w("go", "bormoq"),
        w("every day", "har kuni"),
      ],
      sentences: [
        or(s("I wake up at seven.", "Men soat yettida uyg'onaman.", "at", "in", "on"), "At seven I wake up."),
        s("I go to school.", "Men maktabga boraman.", "to", "at", "under"),
        or(s("I eat breakfast every day.", "Men har kuni nonushta qilaman."), "Every day I eat breakfast."),
        or(s("I drink tea in the morning.", "Men ertalab choy ichaman.", "in", "on", "under"), "In the morning I drink tea."),
      ],
    },
    {
      title: "Maktabdan keyin",
      tip: "“We” — biz. “I”, “you” va “we” bilan fe'l o'zgarmaydi: “I play”, “you play”, “we play”.",
      words: [
        w("football", "futbol", "⚽"),
        w("music", "musiqa", "🎵"),
        w("play", "o'ynamoq"),
        w("listen", "tinglamoq", "🎧"),
        w("after", "keyin"),
      ],
      sentences: [
        s("I play football.", "Men futbol o'ynayman.", "play", "listen", "am"),
        s("I listen to music.", "Men musiqa tinglayman.", "to", "at", "on"),
        or(s("We play after school.", "Biz maktabdan keyin o'ynaymiz.", "after", "under", "on"), "After school we play."),
        s("I play with my friends.", "Men do'stlarim bilan o'ynayman."),
      ],
    },
    {
      title: "U nima qiladi?",
      tip: "“He” va “she” bilan fe'l oxiriga “s” qo'shamiz: “I play” — “he plays”, “I work” — “she works”. “Watch” esa “watches” bo'ladi.",
      words: [
        w("work", "ishlamoq", "💼"),
        w("sleep", "uxlamoq", "😴"),
        w("TV", "televizor", "📺"),
        w("watch", "tomosha qilmoq"),
        w("in the evening", "kechqurun", "🌆"),
      ],
      sentences: [
        s("He plays football.", "U futbol o'ynaydi.", "plays", "play", "am"),
        or(s("My mother works every day.", "Onam har kuni ishlaydi.", "works", "work", "am"), "Every day my mother works."),
        or(
          s("She watches TV in the evening.", "U kechqurun televizor tomosha qiladi."),
          "In the evening she watches TV.",
          "Kechqurun u televizor tomosha qiladi."
        ),
        s("The baby sleeps.", "Chaqaloq uxlaydi.", "sleeps", "sleep", "is"),
      ],
    },
    {
      title: "Dam olish kuni",
      tip: "“I can …” — … olaman: “I can swim” — Men suza olaman. “Sunday” — yakshanba. Xayrlashganda “See you tomorrow!” deyish mumkin.",
      words: [
        w("park", "park", "🏞️"),
        w("swim", "suzmoq", "🏊"),
        w("today", "bugun"),
        w("tomorrow", "ertaga"),
        w("can", "qila olmoq"),
      ],
      sentences: [
        s("I can swim.", "Men suza olaman.", "can", "am", "is"),
        s("We go to the park.", "Biz parkka boramiz.", "to", "at", "on"),
        s("Today is Sunday.", "Bugun yakshanba.", "Today", "Tomorrow", "Morning"),
        s("See you tomorrow!", "Ertaga ko'rishamiz!"),
      ],
    },
  ]),

  unit(7, "🏙️", "Shaharda", "Joylar, transport va yo'l so'rash", [
    {
      title: "Shaharda nima bor?",
      tip: "“There is …” — … bor. Bitta narsa haqida shunday deymiz: “There is a shop on my street” — Mening ko'chamda do'kon bor.",
      words: [
        w("city", "shahar", "🏙️"),
        w("shop", "do'kon", "🏪"),
        w("hospital", "shifoxona", "🏥"),
        w("street", "ko'cha", "🛣️"),
        w("live", "yashamoq"),
      ],
      sentences: [
        s("I live in a big city.", "Men katta shaharda yashayman.", "in", "on", "under"),
        s("There is a park in my city.", "Mening shahrimda park bor.", "is", "are", "am"),
        s("There is a shop on my street.", "Mening ko'chamda do'kon bor."),
        s("She works in a hospital.", "U shifoxonada ishlaydi.", "works", "work", "am"),
      ],
    },
    {
      title: "Qayerda joylashgan?",
      tip: "Joyni uch xil aytishni o'rganamiz: “next to” — yonida, “behind” — orqasida, “near” — yaqinida. “The bank is next to the shop” — Bank do'konning yonida.",
      words: [
        w("bank", "bank", "🏦"),
        w("museum", "muzey", "🏛️"),
        w("library", "kutubxona", "📚"),
        w("near", "yaqinida"),
        w("behind", "orqasida"),
        w("next to", "yonida"),
      ],
      sentences: [
        s("The bank is next to the shop.", "Bank do'konning yonida.", "next", "behind", "under"),
        s("Where is the library?", "Kutubxona qayerda?", "Where", "What", "Who"),
        s("The library is behind the school.", "Kutubxona maktabning orqasida."),
        s("The museum is near the park.", "Muzey parkning yaqinida.", "near", "behind", "and"),
      ],
    },
    {
      title: "Transport",
      tip: "Nimada borishimizni “by” bilan aytamiz: “by bus” — avtobusda, “by train” — poyezdda. Piyoda yursak: “I walk” — Men piyoda yuraman.",
      words: [
        w("bus", "avtobus", "🚌"),
        w("car", "mashina", "🚗"),
        w("train", "poyezd", "🚆"),
        w("plane", "samolyot", "✈️"),
        w("walk", "piyoda yurmoq", "🚶"),
      ],
      sentences: [
        s("I go to school by bus.", "Men maktabga avtobusda boraman.", "by", "in", "on"),
        s("My father has a car.", "Otamning mashinasi bor.", "has", "have", "is"),
        s("We go to Samarkand by train.", "Biz Samarqandga poyezdda boramiz."),
        s("I walk to the park.", "Men parkka piyoda boraman.", "walk", "swim", "sleep"),
      ],
    },
    {
      title: "Yo'l so'raymiz",
      tip: "Notanish odamga “Excuse me” deb murojaat qilamiz. “Turn left” — chapga buriling, “turn right” — o'ngga buriling, “on the left” — chap tomonda.",
      words: [
        w("left", "chapga", "⬅️"),
        w("right", "o'ngga", "➡️"),
        w("go straight", "to'g'ri yurmoq", "⬆️"),
        w("turn", "burilmoq"),
        w("excuse me", "uzr"),
      ],
      sentences: [
        s("Excuse me, where is the bank?", "Uzr, bank qayerda?", "where", "what", "who"),
        or(s("Turn left, please.", "Chapga buriling, iltimos."), "Please turn left.", "Iltimos, chapga buriling."),
        s("Go straight and turn right.", "To'g'ri yuring va o'ngga buriling.", "right", "left", "behind"),
        s("The museum is on the left.", "Muzey chap tomonda.", "on", "by", "under"),
      ],
    },
  ]),

  unit(8, "🧥", "Kiyim va ob-havo", "Fasllar, ob-havo va kiyimlar", [
    {
      title: "Bugun havo qanday?",
      tip: "Ob-havo haqidagi gapni “it” bilan boshlaymiz: “It is sunny” — Havo quyoshli, “It is cold” — Havo sovuq.",
      words: [
        w("sunny", "quyoshli", "☀️"),
        w("rainy", "yomg'irli", "🌧️"),
        w("cold", "sovuq", "🥶"),
        w("windy", "shamolli", "💨"),
        w("warm", "iliq"),
      ],
      sentences: [
        or(s("It is sunny today.", "Bugun havo quyoshli.", "is", "are", "am"), "Today it is sunny.", "Havo bugun quyoshli."),
        s("Is it cold?", "Havo sovuqmi?", "Is", "Are", "Do"),
        or(s("It is rainy and windy.", "Havo yomg'irli va shamolli.", "and", "in", "with"), "It is windy and rainy.", "Havo shamolli va yomg'irli."),
        s("I like warm days.", "Men iliq kunlarni yoqtiraman."),
      ],
    },
    {
      title: "To'rt fasl",
      tip: "Fasl oldida “in” turadi: “in summer” — yozda, “in winter” — qishda.",
      words: [
        w("spring", "bahor", "🌷"),
        w("summer", "yoz", "🏖️"),
        w("autumn", "kuz", "🍂"),
        w("winter", "qish", "⛄"),
        w("snow", "qor"),
      ],
      sentences: [
        or(s("It is cold in winter.", "Qishda havo sovuq bo'ladi.", "in", "at", "on"), "In winter it is cold.", "Havo qishda sovuq bo'ladi."),
        s("I like spring.", "Men bahorni yoqtiraman."),
        or(s("We swim in summer.", "Biz yozda suzamiz.", "summer", "winter", "autumn"), "In summer we swim.", "Yozda biz suzamiz."),
        s("There is snow in the park.", "Parkda qor bor.", "is", "are", "am"),
      ],
    },
    {
      title: "Kiyimlar",
      tip: "Bitta narsaga “this is”, ko'p narsaga “these are” deymiz: “This is my hat”, “These are my shoes”. “Shoes” va “jeans” — ko'plikdagi so'zlar.",
      words: [
        w("dress", "ko'ylak", "👗"),
        w("shoes", "poyabzal", "👟"),
        w("hat", "shlyapa", "👒"),
        w("coat", "palto", "🧥"),
        w("jeans", "jinsi shim", "👖"),
        w("these", "bular"),
      ],
      sentences: [
        s("This is my coat.", "Bu mening paltom.", "is", "are", "am"),
        s("These are my shoes.", "Bular mening poyabzallarim.", "These", "This", "There"),
        s("My shoes are black.", "Mening poyabzalim qora."),
        s("I want a red hat.", "Men qizil shlyapa xohlayman.", "want", "wants", "am"),
      ],
    },
    {
      title: "Nima kiyamiz?",
      tip: "“Wear” — kiymoq: “I wear a coat” — Men palto kiyaman. Kiyib olishni so'rasak, “put on” deymiz: “Put on your coat!” — Paltongizni kiying!",
      words: [
        w("umbrella", "soyabon", "☂️"),
        w("socks", "paypoq", "🧦"),
        w("scarf", "sharf", "🧣"),
        w("gloves", "qo'lqop", "🧤"),
        w("wear", "kiymoq"),
        w("put on", "kiyib olmoq"),
      ],
      sentences: [
        or(s("I wear a coat in winter.", "Men qishda palto kiyaman.", "wear", "wears", "am"), "In winter I wear a coat.", "Qishda men palto kiyaman."),
        s("She wears red socks.", "U qizil paypoq kiyadi.", "wears", "wear", "is"),
        s("Put on your coat!", "Paltongizni kiying!", "on", "in", "at"),
        s("Where is my umbrella?", "Mening soyabonim qayerda?"),
      ],
    },
  ]),

  unit(9, "💪", "Tana va kayfiyat", "Tana a'zolari, his-tuyg'ular va sog'liq", [
    {
      title: "Boshdan oyoqqacha",
      tip: "Ikkita yoki undan ko'p bo'lsa, oxiriga “s” qo'shamiz: “one hand” — bitta qo'l, “two hands” — ikkita qo'l.",
      words: [
        w("eye", "ko'z", "👁️"),
        w("ear", "quloq", "👂"),
        w("hand", "qo'l", "✋"),
        w("nose", "burun", "👃"),
        w("leg", "oyoq", "🦵"),
        w("head", "bosh"),
      ],
      sentences: [
        s("I have two hands.", "Mening ikkita qo'lim bor.", "hands", "hand", "head"),
        s("She has blue eyes.", "Uning ko'zlari ko'k.", "has", "have", "is"),
        s("A cat has four legs.", "Mushukning to'rtta oyog'i bor.", "four", "two", "ten"),
        s("This is my nose.", "Bu mening burnim."),
      ],
    },
    {
      title: "Shifokorda",
      tip: "Og'riqni “hurts” bilan aytamiz: “My head hurts” — Boshim og'riyapti. Dori ichish esa inglizchada “take”: “Take your medicine” — Doringizni iching.",
      words: [
        w("doctor", "shifokor", "🧑‍⚕️"),
        w("medicine", "dori", "💊"),
        w("tooth", "tish", "🦷"),
        w("sick", "kasal", "🤒"),
        w("hurt", "og'rimoq"),
      ],
      sentences: [
        s("My head hurts.", "Boshim og'riyapti.", "hurts", "hurt", "is"),
        or(s("He is sick today.", "U bugun kasal.", "is", "has", "am"), "Today he is sick.", "Bugun u kasal."),
        s("Go to the doctor!", "Shifokorga boring!", "to", "at", "on"),
        or(s("Take your medicine, please.", "Doringizni iching, iltimos."), "Please take your medicine.", "Iltimos, doringizni iching."),
      ],
    },
    {
      title: "Kayfiyatingiz qanday?",
      tip: "His-tuyg'ularni “am”, “is”, “are” bilan aytamiz: “I am tired” — Men charchadim, “She is sad” — U xafa.",
      words: [
        w("sad", "xafa", "😢"),
        w("angry", "jahli chiqqan", "😠"),
        w("tired", "charchagan", "🥱"),
        w("hungry", "qorni och"),
        w("thirsty", "chanqagan"),
      ],
      sentences: [
        s("Are you tired?", "Siz charchadingizmi?", "Are", "Is", "Do"),
        s("I am hungry.", "Mening qornim och.", "am", "have", "is"),
        or(s("My friend is sad today.", "Do'stim bugun xafa.", "sad", "red", "ten"), "Today my friend is sad.", "Bugun do'stim xafa."),
        s("The dog is thirsty.", "It chanqagan."),
      ],
    },
    {
      title: "Sog'lom bo'lamiz",
      tip: "“Must” — kerak: “You must sleep” — Siz uxlashingiz kerak. “Must”dan keyin fe'l o'zgarmaydi: “I must run”, “he must run”.",
      words: [
        w("run", "yugurmoq", "🏃"),
        w("jump", "sakramoq", "🤸"),
        w("wash", "yuvmoq", "🧼"),
        w("strong", "kuchli", "💪"),
        w("must", "kerak"),
      ],
      sentences: [
        s("I can run and jump.", "Men yugura va sakray olaman.", "can", "am", "is"),
        s("Wash your hands!", "Qo'lingizni yuving!", "Wash", "Watch", "Read"),
        or(s("You must sleep at nine.", "Siz soat to'qqizda uxlashingiz kerak.", "must", "are", "is"), "At nine you must sleep."),
        s("My father is strong.", "Otam kuchli."),
      ],
    },
  ]),

  unit(10, "📅", "Kecha nima bo'ldi?", "O'tgan zamonda gapirish", [
    {
      title: "Kecha qayerda edingiz?",
      tip: "“Am” va “is”ning o'tgan zamoni — “was”, “are”niki esa “were”: “I was at home” — Men uyda edim, “We were at school” — Biz maktabda edik.",
      words: [
        w("at home", "uyda", "🏠"),
        w("party", "bazm", "🎉"),
        w("zoo", "hayvonot bog'i", "🦓"),
        w("yesterday", "kecha"),
        w("was", "edi"),
      ],
      sentences: [
        or(s("I was at home yesterday.", "Men kecha uyda edim.", "was", "is", "were"), "Yesterday I was at home.", "Kecha men uyda edim."),
        s("We were at the zoo.", "Biz hayvonot bog'ida edik.", "were", "was", "are"),
        s("Were you at the party?", "Siz bazmda edingizmi?", "Were", "Was", "Are"),
        s("Yesterday was Sunday.", "Kecha yakshanba edi."),
      ],
    },
    {
      title: "O'ynadik, tomosha qildik",
      tip: "O'tgan zamonda fe'l oxiriga “ed” qo'shamiz: “play” — “played”, “watch” — “watched”. Bu hamma uchun bir xil: “I played”, “she played”.",
      words: [
        w("cook", "pishirmoq", "👩‍🍳"),
        w("film", "film", "🎬"),
        w("game", "o'yin", "🎮"),
        w("help", "yordam bermoq", "🤝"),
        w("visit", "mehmonga bormoq"),
      ],
      sentences: [
        s("We played a game.", "Biz o'yin o'ynadik.", "played", "play", "plays"),
        or(s("She watched a film yesterday.", "U kecha film tomosha qildi.", "watched", "watch", "watches"), "Yesterday she watched a film.", "Kecha u film tomosha qildi."),
        s("My mother cooked soup.", "Onam sho'rva pishirdi.", "cooked", "cook", "is"),
        s("I helped my grandmother.", "Men buvimga yordam berdim."),
      ],
    },
    {
      title: "Bordik, ko'rdik, yedik",
      tip: "Ba'zi fe'llar o'tgan zamonda butunlay o'zgaradi: “go” — “went”, “see” — “saw”, “eat” — “ate”, “buy” — “bought”. Ularni yodlab olamiz.",
      words: [
        w("mountain", "tog'", "⛰️"),
        w("sea", "dengiz", "🌊"),
        w("gift", "sovg'a", "🎁"),
        w("went", "bordi"),
        w("saw", "ko'rdi"),
        w("bought", "sotib oldi"),
      ],
      sentences: [
        s("We went to the sea.", "Biz dengizga bordik.", "went", "go", "goes"),
        s("I saw a big horse.", "Men katta ot ko'rdim.", "saw", "see", "sees"),
        s("She bought a gift.", "U sovg'a sotib oldi.", "bought", "buy", "buys"),
        or(s("Yesterday we ate ice cream.", "Kecha biz muzqaymoq yedik."), "We ate ice cream yesterday.", "Biz kecha muzqaymoq yedik."),
      ],
    },
    {
      title: "Bordingizmi? Bormadim",
      tip: "Savolda “did”, inkorda “didn't” ishlatamiz. Ulardan keyin fe'l o'zgarmaydi: “Did you go?” — Bordingizmi?, “I didn't go” — Bormadim.",
      words: [
        w("homework", "uy vazifasi", "📝"),
        w("photo", "surat", "📷"),
        w("letter", "xat", "✉️"),
        w("call", "qo'ng'iroq qilmoq", "📞"),
        w("last week", "o'tgan hafta"),
      ],
      sentences: [
        s("Did you see the photo?", "Siz suratni ko'rdingizmi?", "Did", "Do", "Are"),
        s("I didn't watch TV.", "Men televizor tomosha qilmadim.", "didn't", "don't", "not"),
        or(s("He didn't go to school last week.", "U o'tgan hafta maktabga bormadi.", "go", "went", "goes"), "Last week he didn't go to school.", "O'tgan hafta u maktabga bormadi."),
        s("Did you do your homework?", "Siz uy vazifangizni qildingizmi?"),
      ],
    },
  ]),
];

/** All lessons in the order in which they open */
export const COURSE_LESSONS = COURSE.flatMap((u) => u.lessons);
