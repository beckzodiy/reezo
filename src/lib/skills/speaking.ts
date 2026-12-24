// Sentences to say aloud, five in each exercise. Their recordings are in public/course, like those of the lessons.
// After a change: uv run scripts/record-course.py

import type { Topic } from "./types";

export interface Speaking extends Topic {
  /** How to say it. English stands in “quotation marks” */
  tip: string;
  sentences: [en: string, uz: string][];
}

export const SPEAKING: Speaking[] = [
  {
    title: "Hello!",
    uz: "Salomlashish",
    emoji: "👋",
    level: 1,
    tip: "“How are you?” deyilganda ovoz oxirida pasayadi. Shoshilmang va jilmayib gapiring: jilmaygan ovoz iliqroq eshitiladi.",
    sentences: [
      ["Hello! How are you?", "Salom! Qalaysiz?"],
      ["I am fine, thank you.", "Yaxshiman, rahmat."],
      ["Nice to meet you!", "Tanishganimdan xursandman!"],
      ["Have a nice day!", "Kuningiz yaxshi o'tsin!"],
      ["See you tomorrow!", "Ertaga ko'rishamiz!"],
    ],
  },
  {
    title: "The sound “th”",
    uz: "“th” tovushi",
    emoji: "👅",
    level: 1,
    tip: "Bu tovush o'zbekchada yo'q. Tilingiz uchini tishlaringiz orasiga qo'ying va havo chiqaring: “thank you”. “This” so'zida esa ovoz ham qo'shiladi.",
    sentences: [
      ["Thank you very much.", "Katta rahmat."],
      ["This is my mother.", "Bu mening onam."],
      ["I have three brothers.", "Mening uchta akam bor."],
      ["Is that your father?", "U sizning otangizmi?"],
      ["The weather is nice today.", "Bugun havo yaxshi."],
    ],
  },
  {
    title: "The sounds “w” and “v”",
    uz: "“w” va “v” tovushlari",
    emoji: "💨",
    level: 1,
    tip: "“W” aytganda lablarni dumaloq qiling, xuddi «u» demoqchi bo'lgandek: “water”. “V” aytganda yuqori tishlar pastki labga tegadi: “very”.",
    sentences: [
      ["We want some water.", "Biz suv xohlaymiz."],
      ["Where do you live?", "Siz qayerda yashaysiz?"],
      ["My village is very beautiful.", "Mening qishlog'im juda chiroyli."],
      ["What is the weather like?", "Havo qanday?"],
      ["We visit our grandmother every week.", "Biz har hafta buvimiznikiga boramiz."],
    ],
  },
  {
    title: "Short and long “i”",
    uz: "Qisqa va cho'ziq “i”",
    emoji: "🐑",
    level: 2,
    tip: "Tovush uzunligi so'zning ma'nosini o'zgartiradi: “ship” — kema (qisqa), “sheep” — qo'y (cho'ziq). Cho'ziq tovushda jilmaygandek lablarni yoying.",
    sentences: [
      ["This ship is very big.", "Bu kema juda katta."],
      ["The sheep is asleep.", "Qo'y uxlab yotibdi."],
      ["Please sit on this seat.", "Iltimos, bu o'rindiqqa o'tiring."],
      ["He eats fish and meat.", "U baliq va go'sht yeydi."],
      ["These shoes are cheap.", "Bu poyabzal arzon."],
    ],
  },
  {
    title: "In a Shop",
    uz: "Do'konda",
    emoji: "🛍️",
    level: 2,
    tip: "Xushmuomala bo'lish uchun so'rovni “Can I …?” bilan boshlang. Bunday savolning oxirida ovoz ko'tariladi.",
    sentences: [
      ["How much is this T-shirt?", "Bu futbolka qancha turadi?"],
      ["Can I try it on?", "Kiyib ko'rsam bo'ladimi?"],
      ["Do you have a bigger size?", "Kattaroq o'lchami bormi?"],
      ["It is too expensive.", "Bu juda qimmat."],
      ["I will take it. Thank you!", "Olaman. Rahmat!"],
    ],
  },
  {
    title: "On the Street",
    uz: "Ko'chada",
    emoji: "🧭",
    level: 2,
    tip: "Notanish odamga avval “Excuse me” deb murojaat qiling. Bu «kechirasiz» degani, lekin uzr so'rash emas, e'tiborni jalb qilish uchun.",
    sentences: [
      ["Excuse me, where is the bank?", "Kechirasiz, bank qayerda?"],
      ["Go straight and turn left.", "To'g'ri boring va chapga buriling."],
      ["Is it far from here?", "Bu yerdan uzoqmi?"],
      ["You can take a bus.", "Avtobusda borsangiz bo'ladi."],
      ["Thank you for your help.", "Yordamingiz uchun rahmat."],
    ],
  },
  {
    title: "My Plans",
    uz: "Mening rejalarim",
    emoji: "🗓️",
    level: 3,
    tip: "“I am going to …” — reja haqida gapirish usuli. Tez nutqda “going to” birga aytiladi. Muhim so'zni balandroq ayting.",
    sentences: [
      ["I want to speak English well.", "Men inglizcha yaxshi gapirishni xohlayman."],
      ["I am going to read a new book.", "Men yangi kitob o'qimoqchiman."],
      ["On Saturday I will visit my friend.", "Shanba kuni do'stimnikiga boraman."],
      ["We are going to play football after school.", "Biz maktabdan keyin futbol o'ynamoqchimiz."],
      ["What are you going to do this summer?", "Bu yozda nima qilmoqchisiz?"],
    ],
  },
  {
    title: "Tongue Twisters",
    uz: "Tez aytishlar",
    emoji: "😜",
    level: 3,
    tip: "Tez aytishlar til va lablarni chiniqtiradi. Avval sekin ayting, keyin har safar biroz tezroq. Adashsangiz, kulib qayta boshlang!",
    sentences: [
      ["I scream, you scream, we all scream for ice cream.", "Men qichqiraman, siz qichqirasiz, hammamiz muzqaymoq deb qichqiramiz."],
      ["She sells seashells by the seashore.", "U dengiz bo'yida chig'anoq sotadi."],
      ["A big black bear sat on a big black rug.", "Katta qora ayiq katta qora gilamga o'tirdi."],
      ["Three free throws.", "Uchta jarima to'pi."],
      ["Red lorry, yellow lorry.", "Qizil yuk mashinasi, sariq yuk mashinasi."],
    ],
  },
];
